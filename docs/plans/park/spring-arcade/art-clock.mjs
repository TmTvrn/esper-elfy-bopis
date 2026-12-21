// Art Room (#45) seat: art-clock. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Decisions carried here (coordination/art-room/applied/clock.md): seat D of the Opus walkthrough, "One-Note Marble Run".
//   L3 Clock Garden (level 1, x -35.5..-26, z 39..52, ceiling 4.7 m): a brass chime post at the doorway strikes one note; a marble
//   corkscrews up the post, crosses overhead to the west wall, passes through four ORIGINAL wind-up toy stations (Tick-Top, Cog Strider,
//   Pendulum Moon, Gear Bloom), crosses the north opening on a hung bridge and drops down a glass chute into a child-height catch bowl.
//   Loopworks gearing (schedule row set-loop, "gearing into marble wall") fills the east gallery panel above the L3/W run.
// Groups: 'clock1' by day, 'night1' for lights shown with the Night button (the level cut keeps both).
import * as T from 'three'
// Approved transparent marks from the shelf-atlas print masters.
import windwonder from '../../../../art-source/shelf-atlas/display-lab/prints/logos/windwonder.webp?inline'
import falls from '../../../../art-source/shelf-atlas/display-lab/prints/logos/marble-falls.webp?inline'
import {V,ctx,cos,sin} from './model.mjs'

const FL=6.08                                   // level-1 floor finish
const PI=Math.PI
const BR='#e6b64a', BR2='#b98524', TIM='#8a5530', TIM2='#c48a52', PLUM='#2b1636', PLUM2='#55306a'
const TEAL='#4cd6c5', CORAL='#ff7583', CREAM='#fff1c4', AMB='#ffb845', GLASS='#8fe9dc'
const Y=h=>FL+h
const add=(name,m)=>ctx.groups[name].add(m)
const vec=a=>new T.Vector3(a[0],a[1],a[2])

// Orientation from two plan-space axis directions (local X, local Y); local Z follows the right-hand rule in scene space.
function qOrient(X,Y){
 const x=V(...X).normalize(),y=V(...Y).normalize(),z=new T.Vector3().crossVectors(x,y).normalize()
 y.crossVectors(z,x)
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
// A flat disc of radius r and thickness t whose face looks along the plan-space normal n.
function disc(x,y,z,r,t,n,c,lit=false,kind='post'){
 const N=vec(n).normalize(),p=new T.Vector3().crossVectors(N,new T.Vector3(0,1,0))
 if(p.lengthSq()<1e-4)p.set(1,0,0)
 ctx.put(kind,x,y,z,r,t,r,c,qOrient(p.toArray(),N.toArray()),0,0,lit)
}
// A single baked mesh for the foundry, with height in metres above the finish.
// All curves are strips with counted sides, including little clock keys and coils.
const TAU=2*PI, ink='#251831',gold='#ffa53c',hot='#ffe08c',ivory='#fff7cf',wine='#8b2647',jade='#0d7879'
const plus=([x,y,z],[i,j,k])=>[x+i,y+j,z+k]
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const polar=(a,r)=>[r*cos(a),r*sin(a)]
const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
function foundry(){
 const xyz=[],rgb=[],col=new T.Color()
 function point([x,h,z],c,l){xyz.push(x,Y(h),-z);col.set(c).multiplyScalar(l).toArray(rgb,rgb.length)}
 function tri(a,b,c,t,i=1,j=i,k=i){point(a,t,i);point(b,t,j);point(c,t,k)}
 function quad(a,b,c,d,t,i=1,j=i,k=j,l=k){tri(a,b,c,t,i,j,k);tri(a,c,d,t,i,k,l)}
 function finish(group='clock1'){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  m.name='Clock Garden · '+group;ctx.group(group).add(m)
 }
 // profile is a set of [height, radius, enamel, brightness] knots
 function lathe(p,profile,n=10,map=(u,y,v)=>plus(p,[u,y,v])){
  let prev,prevR
  for(const [h,r,t,k=1] of profile){
   const a=sample(n,s=>map(r*cos(s*TAU),h,r*sin(s*TAU)))
   if(prev)for(let i=0;i<n;i++){
    const f=.48+.45*Math.max(0,cos((i+.5)*TAU/n+.7))+.35*(i===n-2||i===n/2)
    if(r===0)tri(prev[i],prev[i+1],a[i],t,f*.65,f*.65,f*k)
    else if(!prevR)tri(prev[i],a[i+1],a[i],t,f*.65,f*k,f*k)
    else quad(prev[i],prev[i+1],a[i+1],a[i],t,f*.62,f*.62,f*k,f*k)
   }
   prev=a;prevR=r
  }
 }
 function line(pts,r,t,n=4){
  let prev,normal
  pts.forEach((p,i)=>{
   const axis=vec(pts[Math.min(i+1,pts.length-1)]).sub(vec(pts[Math.max(0,i-1)])).normalize()
   normal??=Math.abs(axis.y)>.96?new T.Vector3(1,0,0):new T.Vector3(0,1,0)
   const side=new T.Vector3().crossVectors(axis,normal).normalize()
   normal.crossVectors(side,axis).normalize()
   const ring=sample(n,s=>vec(p).addScaledVector(normal,r*cos(TAU*s)).addScaledVector(side,r*sin(TAU*s)).toArray())
   if(prev)for(let j=0;j<n;j++){
    const light=.7+.46*cos(TAU*j/n)
    quad(prev[j],prev[j+1],ring[j+1],ring[j],t,light,light*.87,light*.87,light)
   }
   prev=ring
  })
 }
 // Two sides of each blade fold around a raised central rib.
 function blade(p,q,w,t,normal=[1,0,0],curl=.15){
  const d=vec(q).sub(vec(p)).normalize(),s=vec(normal).cross(d).normalize(),f=d.cross(s)
  const at=(u,v,h)=>vec(mix(p,q,u)).addScaledVector(s,v*w).addScaledVector(f,h*w).toArray()
  for(const dir of [-1,1]){
   let a=at(.38,dir,.05),b=at(.71,.76*dir,curl),m=at(.54,0,.64)
   const k=dir>0?.75:1.26
   tri(p,a,m,t,.18,.59*k,k);tri(a,b,m,t,.59*k,k,k*1.18);tri(b,q,m,t,k,1.52,k)
  }
 }
 function gem(p,w,h,d,c,lit=true){ctx.put('stone',p[0],Y(p[1]),p[2],w,h,d,c,0,0,0,lit)}
 const rod=(p,q,r,c=gold,n)=>line([p,q],r,c,n)
 const block=(x,h,z,w,k,d,c,lit=true)=>ctx.box(x,Y(h),z,w,k,d,c,0,0,0,lit)
 const foot=(p,r,c=ink,stretch=1)=>{const [x,h,z]=p
  for(let i=0;i<12;i++){
   const a=j=>[x+cos(j*PI/6)*r,h,z+sin(j*PI/6)*r*stretch]
   tri(p,a(i),a(i+1),c,.34,1,1)
  }
 }
 function hoop(f,r,w,t,n=16,from=0,to=TAU){
  const a=(i,u)=>f(...polar(from+(to-from)*i/n,u))
  for(let i=0;i<n;i++){
   const k=.75+.19*sin(3*i*TAU/n)+.22*cos(i*TAU/n)
   quad(a(i,r-w),a(i+1,r-w),a(i+1,r),a(i,r),t,.53*k,.72*k,k*1.38,k*1.35)
  }
 }
 const face=([x,h,z])=>(u,v,f=0)=>[x+f,h+v,z+u]
 const dial=([x,h,z])=>(u,v,f=0)=>[x+u,h+v,z-f]
 function key(f,s){
  for(const j of [-1,1])hoop((u,v)=>f(u+j*s,v+j*s*.32),s*1.1,s*.48,hot,8)
  rod(f(0,0),f(s*.35,-s*1.6),s*.27,gold)
 }
 function marble(p,r,c,s=hot){
  const [x,h,z]=p
  // Spiral enamel trapped under a cut-glass skin, two opposing glints.
  function at(i,j){
   const a=i*PI/7-PI/2,b=j*TAU/12+a*1.1
   return [x+r*cos(a)*cos(b),h+r*sin(a),z+r*cos(a)*sin(b)]
  }
  for(let i=0;i<7;i++)for(let j=0;j<12;j++){
   const k=.36+.56*sin(i*PI/7)+.2*cos(j*.65),t=j%6<2?s:j%6===5?'#76e6fd':c
   if(i>0)tri(at(i,j),at(i,j+1),at(i+1,j+1),t,k*.88,k,k+.26)
   if(i<6)tri(at(i,j),at(i+1,j+1),at(i+1,j),t,k*.88,k+.26,k+.18)
  }
  for(const a of [-.66,2.48]){
   gem([x+.74*r*cos(a),h+.62*r,z+.74*r*sin(a)],.23*r,.19*r,.22*r,'#ffffff')
   gem([x+.93*r*cos(a+.42),h+.36*r,z+.93*r*sin(a+.42)],.096*r,.1*r,.1*r,ivory)
  }
 }
 function bloom(p,r,n=7){
  lathe(p,[[-.68*r,.14*r],[0,.44*r,gold],[.1*r,.47*r,hot]],8)
  for(let j=0;j<n;j++){
   const a=j*TAU/n
   blade(plus(p,[0,-.35*r,0]),plus(p,[r*cos(a),r*.58,r*sin(a)]),r*.35,j%2?'#ff7152':'#ff9f60',[0,1,0])
  }
 }
 function wheel(f,r,n=14,phase=0){
  const at=(a,b,d=0)=>f(...polar(a,b*r),d)
  hoop((u,v)=>f(u,v,-.04),r,r*.14,'#963d26',n*2)
  hoop(f,r,.12*r,BR,n*2);hoop(f,r*.918,.025*r,hot,n*2)
  for(let i=0;i<n;i++){
   const a=phase+i*TAU/n,b=1.4/n
   quad(at(a-b,.98),at(a+b,.98),at(a+b*.81,1.13),at(a-b*.81,1.13),gold,.65,.46,.94,1.35)
   if(i%2===0){
    rod(at(a,.09),at(a,.91),r*.05,BR)
    gem(at(a,.942,.02),r*.041,r*.041,r*.041,hot)
   }
  }
  hoop((a,b)=>f(a,b,.038),r*.19,r*.162,hot,10)
  gem(f(0,0,.06),r*.104,r*.104,r*.104,'#fd4c62')
 }
 return {tri,quad,finish,lathe,line,rod,blade,gem,block,foot,hoop,face,dial,key,marble,bloom,wheel}
}
// Soft gear-shaped light, additive: the "gear shadow" thrown by the Loopworks wheels at night.
let gearMat
function gearLight(){
 if(gearMat)return gearMat
 const cv=document.createElement('canvas');cv.width=cv.height=256
 const a=cv.getContext('2d');a.translate(128,128);a.fillStyle='rgba(255,196,110,.62)'
 const N=14;a.beginPath()
 for(let i=0;i<N*4;i++){const ang=i/(N*4)*PI*2,r=(i%4<2)?122:98;i?a.lineTo(r*cos(ang),r*sin(ang)):a.moveTo(r*cos(ang),r*sin(ang))}
 a.closePath();a.fill()
 a.globalCompositeOperation='destination-out'
 for(let i=0;i<5;i++){const a0=i/5*PI*2+.2,a1=a0+PI*2/5-.42;a.beginPath();a.arc(0,0,82,a0,a1);a.arc(0,0,34,a1,a0,true);a.closePath();a.fill()}
 a.beginPath();a.arc(0,0,14,0,PI*2);a.fill()
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 return gearMat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2})
}
const plane=new T.PlaneGeometry(1,1)
function shadow(x,y,z,r,spin,kind){      // kind 'floor' | 'west' | 'north'
 const m=new T.Mesh(plane,gearLight());m.position.copy(V(x,y,z));m.scale.setScalar(r*2)
 if(kind==='floor')m.rotation.set(-PI/2,0,spin)
 else if(kind==='west')m.rotation.set(0,PI/2,spin)
 else m.rotation.set(0,0,spin)
 add('night1',m)
}

export default function build(){
 const {put,box,beam,sign,group}=ctx
 group('clock1')

 // ====================================================================================================================
 // MARBLE WALL: three timber and plum gallery panels (the stair block gives the west face; the north return gives the north
 // face; the east face floats above the L3/W run). The panels carry the run, the Loopworks gearing and the toy ledges.
 // ====================================================================================================================
 const TOP=4.34
 function panel(kind,a,b,c0,c1){    // kind 'x' (west/east face, a..b along z) or 'z' (north face, a..b along x)
   const len=b-a,mid=(a+b)/2,h0=c0,hh=c1-c0
   if(kind==='W')box(-35.45,Y(h0+hh/2),mid,.08,hh,len,PLUM)
   if(kind==='N')box(mid,Y(h0+hh/2),51.78,len,hh,.08,PLUM)
   if(kind==='E')box(-26.26,Y(h0+hh/2),mid,.08,hh,len,PLUM)
 }
 panel('W',43.05,51.78,.05,TOP);panel('N',-35.41,-31.25,.05,TOP);panel('E',42.0,51.78,2.15,TOP)
 // timber wainscot, brass cap rails and vertical ribs
 box(-35.41,Y(.5),47.42,.04,.9,8.7,TIM);box(-35.395,Y(.97),47.42,.06,.05,8.7,BR)
 box(-33.33,Y(.5),51.76,4.16,.9,.04,TIM);box(-33.33,Y(.97),51.74,4.16,.05,.06,BR)
 for(const z of [43.1,44.6,46.1,47.6,49.1,50.6,51.75])box(-35.395,Y(2.66),z,.04,3.4,.1,TIM)
 for(const x of [-35.38,-34.0,-32.6,-31.28])box(x,Y(2.66),51.745,.1,3.4,.04,TIM)
 box(-35.39,Y(TOP),47.42,.08,.07,8.75,BR);box(-33.33,Y(TOP),51.77,4.2,.07,.1,BR)
 box(-26.255,Y(TOP),46.9,.09,.07,9.84,BR);box(-26.255,Y(2.15),46.9,.1,.09,9.84,BR2)
 for(const z of [42.05,44.0,46.0,48.0,50.0,51.7])box(-26.28,Y(3.25),z,.05,2.1,.1,TIM)
 // floor-to-ceiling timber posts behind the east gallery panel and at its ends
 for(const z of [42.0,49.35,51.72])box(-26.1,Y(2.35),z,.14,4.7,.14,TIM)
 box(-26.1,Y(4.55),46.9,.14,.1,9.86,BR2)

 // ====================================================================================================================

 const metal=foundry()
 const {tri,quad,lathe,line,rod,blade,gem,block,foot,hoop,face,dial,key,marble:orb,bloom,wheel}=metal
 const CX=-33.6,CZ=40.5,WX=-35.16,NZ=51.5
 const jewel=(p,r,c)=>gem(p,r,r,r,c)
 const ring=(p,r,w,c,n=12)=>hoop((u,v)=>plus(p,[u,0,v]),r,w,c,n)
 // Wheel train above the existing east wall run. Apertures alternate open and enamel.
 for(const [z,h,r,n] of [[43.4,3.3,.94,20],[45.1,3.3,.65,14],[46.15,3.95,.45,10],[46.1,2.65,.42,10],[47.2,3.8,.56,12],[48.4,3.1,.72,16]]){
  const f=(u,v,d=0)=>[-26.39-d,h+v,z-u]
  wheel(f,r,n,.32*z)
  hoop(f,r*.41,.034,jade,n)
 }
 // North clock: splayed blades stand behind the deep geared case.
 {
  const f=dial([-32.99,2.48,51.42])
  for(let i=0;i<24;i++){
   const a=i*TAU/24,r=i%2?1.44:1.69
   blade(f(...polar(a,.8),-.19),f(...polar(a+.08,r),-.095),.255,
      ['#ff6439','#3abb72','#ff9344','#029f84'][i%4],[0,0,-1])
  }
  wheel(f,1.096,24)
  const g=(u,v,d=0)=>f(u,v,.084+d)
  for(let i=0;i<36;i++){
   const a=i*TAU/36,b=a+TAU/36
   tri(g(0,0),g(...polar(a,1.006)),g(...polar(b,1.006)),i%2?'#148790':'#167888',1.25,.32+.28*(1-sin(a)),.74-.27*sin(b))
  }
  hoop(g,1.014,.035,hot,36)
  hoop((u,v)=>g(u,v,.01),.626,.023,gold,24)
  for(let i=0;i<12;i++){
   const a=i*TAU/12,pt=(r,d)=>g(...polar(a,r),d)
   blade(pt(.62,.028),pt(.986,.028),.115,gold,[0,0,-1])
   blade(pt(.675,.06),pt(.955,.06),.095,ivory,[0,0,-1])
   jewel(pt(.58,.028),.027,hot)
  }
  for(const [a,r] of [[.89,.84],[3.48,.66]]){
   rod(g(0,0,.09),g(...polar(a,r),.09),.043,gold)
   blade(g(...polar(a,.15),.105),g(...polar(a,r),.105),.125,'#ffb832',[0,0,-1])
  }
  hoop((u,v)=>g(u,v,.132),.154,.095,hot,14)
  jewel(g(0,0,.15),.106,'#ef164e');jewel(g(-.034,.046,.235),.026,ivory)
  // Waxing crescent pendulum, actually open between the cusps.
  rod([-31.53,3.98,51.48],[-31.59,2.96,51.21],.027)
  const cres=(i,r)=>[-31.59+.26*cos(i*PI/14),2.98-r*sin(i*PI/14),51.21]
  for(let i=0;i<14;i++){
   if(i<13)tri(cres(i,.26),cres(i+1,.26),cres(i+1,.065),hot,.65,.63,1.4)
   if(i>0)tri(cres(i,.26),cres(i+1,.065),cres(i,.065),hot,.65,1.4,1.22)
  }
  jewel([-31.56,3.42,51.34],.083,TEAL)
 }
 // Silica tips in the arched trunnion stand at the corner.
 {
  const f=face([-35.08,2.41,50.601])
  const tilt=(u,v,d=0)=>f(.86*u+.51*v,.86*v-.51*u,d)
  hoop(f,.487,.084,hot,16,0,PI)
  for(const s of [-1,1]){
   rod(f(.45*s,-1.384),f(.45*s,0),.048)
   rod(f(.46*s,0),f(.064*s,0),.024)
   jewel(f(.443*s,0,.03),.072,hot)
  }
  lathe(null,[[-.47,0],[-.46,.218,hot],[-.36,.218,gold],[-.32,.175,hot],[-.22,.166,'#76fff2'],[0,.044,'#94ffe1'],[.22,.177,'#8ef6e5'],[.33,.17,'#f9c66a'],[.37,.216,hot],[.465,.208,gold],[.47,0,hot]],10,tilt)
  for(const s of [-1,1]){
   rod(tilt(.134*s,.3,.124),tilt(0,0,.048),.012,ivory)
   rod(tilt(.134*s,-.3,.124),tilt(0,0,.048),.012,ivory)
   const [x,h,z]=tilt(s*.184,.38,.025)
   rod([x,h,z],[x,h-.26,z],.009)
   gem([x,h-.28,z],.04,.086,.04,s<0?CORAL:TEAL)
  }
  const head=tilt(0,.646)
  gem(head,.204,.192,.21,'#6df1d9')
  for(const s of [-1,1]){
   jewel(tilt(.087*s,.638,.153),.046,ink);jewel(tilt(.083*s,.647,.19),.017,ivory)
  }
  lathe(null,[[.766,.19],[.83,.146,gold],[.86,.056,hot]],8,tilt)
  bloom(f(0,-.944),.282);orb(f(0,-.647,.05),.122,'#416fff')
 }
 // The one-note launch. Strong fluting draws the eye into the screw lift.
 const mast=(u,h,v=0)=>[CX+v,h,CZ+u]
 lathe(mast(0,0),[[0,.394],[.07,.409,gold],[.105,.371,hot],[.16,.326,BR2],[.57,.212,'#1b8e93'],[.616,.255,gold],[.686,.242,hot],[.72,.107,BR2],[2.48,.086,gold],[2.55,.13,hot],[2.586,0,gold]],14)
 for(let i=0;i<14;i++){
  const a=i*TAU/14
  const r=(s,h)=>mast(s*cos(a),h,s*sin(a))
  rod(r(.33,.135),r(.216,.578),.014,gold)
  blade(r(.34,.119),r(.32,.289),.055,hot,[sin(a),0,cos(a)])
 }
 for(let i=0;i<11;i++)block(CX+.091,.755+.159*i,CZ,.07,.06,.14,i%2?hot:BR)
 jewel(mast(0,2.603),.117,hot)
 const rack=face([-33.55,1.74,39.978])
 rod(mast(0,1.66),rack(.1,-.05),.048)
 lathe(rack(0,0),[[-.075,.31],[-.042,.36,gold],[0,.36,hot],[.024,0,wine]],12)
 for(let i=0;i<5;i++){
  const x=(i-2)*.131,lo=-.85+.051*i
  rod(rack(x,-.06,.188),rack(x,-.29,.188),.011)
  const t=['#51cafa','#bce841','#ffd334','#ff535a','#e86cff'][i]
  lathe(rack(x,lo,.188),[[0,.046],[.035,.052,hot],[-.3-lo,.052,t,1.62],[-.267-lo,.054,gold]],7)
  rod(rack(x,lo+.055,.239),rack(x,-.327,.239),.008,t)
 }
 rod(mast(0,.633,.12),rack(-.172,-1.06,.32),.02)
 line(sample(30,t=>rack(-.172-.153*t+.043*cos(t*TAU*5),-1.06+.384*t,.32+.04*sin(t*TAU*5))),.015,hot)
 jewel(rack(-.335,-.64,.32),.101,'#ff433c')
 for(const r of [.112,.17])hoop((u,v)=>rack(.131+u,-.532+v,.257),r,.009,ivory)
 block(CX,.287,CZ-.304,.51,.145,.057,PLUM2)
 sign('One note',CX,Y(.287),CZ-.338,.505,.13,'#2a1c3c',0,'#ffdf94')
 for(const r of [.257,.386]){
  line(sample(40,t=>mast(r*sin(3*PI*t),1+1.442*t,r*cos(3*PI*t))),.029,hot,5)
 }
 for(let i=0;i<=12;i++)rod(mast(0,1+.12*i),mast(.39*sin(i*PI/4),1+.12*i,.39*cos(i*PI/4)),.018,BR2)
 lathe(mast(0,.99,.31),[[-.122,.033],[-.047,.152,TEAL],[0,.158,hot]],10)
 orb(mast(0,1.089,.31),.112,'#25ebdc',ivory)

 // Phial holds the orange gather over a trumpet at the return end.
 {
  const f=(u,h,d=0)=>rack(u,h+.03,d)
  for(const s of [-1,1]){
   const feet=f(.137*s,.034,.015)
   line([feet,f(.109*s,.245,-.042*s),f(.017,.47,0)],.05,'#67f9e6',6)
   gem(feet,.094,.04,.087,TEAL)
  }
  for(let i=0;i<8;i++){
   const a=i*PI/8
   blade(f(0,.862,-.031),f(.384*cos(a),.27+.13*sin(a),-.24*sin(a)-.075),.114,i%2?'#a0405b':'#712746')
  }
  lathe(f(0,0),[[.33,.072],[.47,.145,TEAL],[.574,.104,'#52f6ed'],[.631,.123,BR],[.831,.155,TEAL],[.898,.165,wine],[.94,.062,hot],[1.09,.056,TEAL]],9)
  orb(f(0,1.284),.263,'#46c9c6','#ff463f')
  for(const s of [-1,1]){
   gem(f(.125*s,1.24,.207),.047,.077,.068,'#132841')
   jewel(f(.126*s,1.265,.246),.019,ivory)
   const elbow=s===1?f(.283,.754):f(-.316,.699),hand=s===1?f(.446,1.081):f(-.123,.49,.115)
   line([f(.13*s,.818),elbow,hand],.039,TEAL,5)
   jewel(elbow,.05,hot);jewel(hand,.072,'#633963')
  }
  for(let i=0;i<3;i++)rod(f(i*.044,.49,.163),f(.041+i*.044,.718,.124),.021,[gold,CORAL,'#6abaff'][i])
  rod(f(.091,1.114,.156),f(.966,1.075,.031),.021,hot)
  gem(f(.978,1.064,.021),.082,.071,.132,'#ff650d')
  const funnel=f(.985,.624)
  bloom(funnel,.418,10)
  orb(f(.976,.911),.097,'#ff4b19')
  for(const i of [-1,0,1])gem(f(.98+.134*i,.969-.042*i*i),.026,.06,.026,hot)
  rod(mast(0,2.39),plus(funnel,[0,-.214,0]),.055)
 }

 // Continuous brass guard bands with a dark return edge, cherry bed and ties.
 function run(pts,{spacing=.95,balls=[],bank=0,hang=false}={}){
  const cv=new T.CatmullRomCurve3(pts.map(vec)),len=cv.getLength(),n=Math.ceil(len/.24)
  const points=cv.getSpacedPoints(n)
  let prev
  for(let i=0;i<=n;i++){
   const p=points[i],t=cv.getTangentAt(i/n),lat=new T.Vector3(-t.z,0,t.x).normalize(),k=bank*sin(i*PI/n)
   const at=(x,h)=>[p.x+x*lat.x,p.y+h+x*k,p.z+x*lat.z]
   if(i){
    quad(prev(-.143,0),prev(.143,0),at(.143,0),at(-.143,0),'#b63336',.55,.91,.94,.61)
    for(const s of [-1,1]){
     for(const [x,y,w,c] of [[.14,0,-.055,wine],[.14,.008,-.018,gold],[.115,.074,-.04,gold],[.115,.091,-.02,ivory]]){
      quad(prev(x*s,y),prev(x*s,y+w),at(x*s,y+w),at(x*s,y),c,1.14,.64,.76,1.25)
     }
     quad(prev(.094*s,.088),prev(.128*s,.088),at(.128*s,.088),at(.094*s,.088),hot)
    }
   }
   if(i%2===0||i===n){
    rod(at(-.154,-.038),at(.154,-.038),.034,gold)
    for(const s of [-1,1])rod(at(.116*s,-.05),at(.116*s,.088),.026,hot)
   }
   if(i%Math.round(spacing/.24)===1){
    if(hang){
     line(sample(8,u=>at(.215*cos(PI*u),.035+.381*sin(PI*u))),.022,hot)
     rod(at(0,.414),at(0,4.612-p.y),.016)
     jewel(at(0,.415),.049,hot)
    }else if(p.x<-34.75){
     rod(at(0,-.025),[-35.4,p.y-.27,p.z],.021)
     rod(at(0,-.025),[-35.4,p.y-.05,p.z],.027)
    }
   }
   prev=at
  }
  for(const [u,c,s] of balls){
   const p=cv.getPointAt(u).toArray()
   orb(plus(p,[0,.191,0]),.145,c,s)
  }
 }
 // The co-op track visits both automata. Return chute rises above it,
 // curls out over the aisle and feeds Phial's trumpet on the next cycle.
 run([[CX-.317,2.442,CZ],[-34.31,2.52,41.41],[-34.9,2.67,42.37],[WX,2.62,43.3],[WX,2.26,44.35]],{hang:true,spacing:1.39})
 run([[WX,2.21,44.84],[WX,2.392,45.39],[WX,2.58,46.22],[WX,2.236,46.79]])
 run([[WX,2.2,47.18],[-35.11,2.89,48.5],[-35.17,3.18,49.43],[-35.16,3.67,50.6],[-34.75,3.76,51.49],[-34.15,3.83,51.5],[-32.55,4.13,51.5],[-31.4,4.2,51.5]])
 run([[-31.4,4.2,NZ],[-30.2,4.17,NZ],[-29.0,4.08,NZ],[-27.8,3.94,NZ],[-26.65,3.74,51.45]])
 for(const [x,h] of [[-30.25,4.17],[-29,4.08],[-27.75,3.94]]){
  rod([x,h-.05,NZ-.2],[x,h-.05,NZ+.2],.025,BR)
  for(const s of [-1,1])rod([x,h-.05,NZ+s*.19],[x,4.602,NZ+s*.19],.016,hot)
  rod([x,4.602,NZ-.201],[x,4.602,NZ+.201],.029,BR)
 }
 box(-29.0,Y(4.592),NZ,4.8,.044,.14,TIM);box(-29.0,Y(4.596),NZ,4.8,.02,.2,BR2)
 orb([-29,4.26,NZ],.141,'#e1a4ff',ivory)
 run([[-33.55,2.39,40.963],[-32.93,2.822,41.95],[-31.84,3.373,43.55],[-30.89,3.84,45.56],[-30.45,3.967,47.46],[-31.45,4.022,48.86],[-33.15,3.92,49.94],[-34.52,3.74,51.45]],{
    bank:.84,spacing:1.6,hang:true,balls:[[.144,'#1767ff','#7afeff'],[.282,'#31e28b',ivory],[.407,'#9b34ff','#ffb422'],[.533,'#ff4931','#fff176'],[.734,'#18ccc8',ivory]]
 })
 // Cam towers and the twin flower lifts
 for(const [z,r] of [[48.471,.6],[49.728,.581]]){
  const f=face([-35.29,2.046,z])
  wheel(f,r,14,z>49?PI/14:0)
  lathe([-35.128,1.026,z],[[0,.247],[.06,.259,gold],[.122,.339,hot],[.157,.339,BR2]],12)
  rod(f(0,-.94,.085),f(0,0,.085),.061)
  for(const a of [.58,3.71]){
   const p=f(...polar(a,r*.855),.255)
   rod(f(...polar(a,r*.855)),p,.04)
   bloom(p,.225)
   orb(plus(p,[0,.143,0]),.114,z>49?'#ff3665':'#389aff')
  }
 }
 // Tick-Top. The seesaw under the spring throws a coral hammer into the bell.
 {
  const p=face([-35.11,1.034,44.68])
  line(sample(32,t=>p(.124*sin(TAU*4*t),.05+.475*t,.124*cos(TAU*4*t))),.031,hot)
  lathe(p(0,0),[[0,.259],[.063,.235,gold],[.094,0,hot]],10)
  lathe(p(0,.421),[[0,.069],[.109,.218,hot],[.184,.342,'#14d6d1'],[.267,.37,'#ff4a57'],[.3,.36,hot],[.397,.205,TEAL],[.452,.124,wine],[.463,0,hot]],12)
  key((a,b)=>p(a-.281,b+.906,-.084),.112)
  for(const s of [-1,1]){
   const q=p(.093*s,.91,.11)
   rod(p(.04*s,.738),q,.025);jewel(q,.101,hot)
   jewel(plus(q,[.085,.016,.009]),.042,ink)
  }
  bloom(p(0,1.041,-.069),.162)
  rod(p(0,.478,.137),p(.916,.307,.145),.043,TEAL)
  rod(p(.424,.003,.137),p(.424,.417,.137),.059)
  jewel(p(.909,.303,.149),.097,CORAL)
  lathe(p(1.21,.288),[[0,.211],[.052,.225,hot],[.346,.131,gold],[.41,.067,hot],[.63,.031,gold]],9)
  rod(p(1.21,.908),p(1.21,.908,-.28),.05)
  jewel(p(1.21,.265),.081,CORAL)
  for(let i=-1;i<=1;i++)rod(p(1.45,.341),p(1.58,.341+i*.114),.014,ivory)
 }
 // Cog Strider, working bellows and glazed lantern.
 {
  const f=face([-35.12,1.41,47.323])
  block(-35.166,1.38,47.32,.492,.07,1.336,BR)
  for(const u of [-1,0,1]){
   const q=f(.392*u,.038,u?.122:-.14),k=f(.34*u,.292,u?.138:-.09),hip=f(.13*u,.685)
   lathe(q,[[-.04,.135],[.031,.133,gold],[.074,.082,hot]],8)
   rod(q,k,.065);rod(k,hip,.065,'#7a4174')
   for(let i=0;i<5;i++)rod(mix(k,hip,.12+i*.17),mix(k,hip,.204+i*.17),.089,'#e99ad4')
   jewel(k,.086,BR)
  }
  lathe(f(0,0),[[.559,.144],[.63,.255,hot],[.73,.32,'#a766df'],[.964,.312,'#cd8df5'],[1.057,.224,'#bc84ea'],[1.104,.099,hot],[1.11,0,wine]],9)
  for(const u of [-1,1]){
   const g=(x,y)=>f(x+u*.136,y+.843,.299)
   hoop(g,.128,.121,'#f79735',8);hoop((a,b)=>plus(g(a,b),[.012,0,0]),.098,.099,ivory,8)
   for(const s of [-1,1])rod(g(-.069*s,-.069),g(.069*s,.069),.011,BR2)
  }
  key((u,v)=>f(u+.11,v+1.279),.131)
  const cup=f(-.536,.697)
  rod(f(-.185,.785),cup,.055)
  ring(cup,.187,.027,hot);ring(plus(cup,[0,-.153,0]),.121,.027,hot)
  for(let i=0;i<8;i++)rod(plus(cup,[.17*cos(i*PI/4),0,.17*sin(i*PI/4)]),plus(cup,[.109*cos((i+1)*PI/4),-.153,.109*sin((i+1)*PI/4)]),.014,hot)
  orb(plus(cup,[0,.072,0]),.124,'#ff6c12')
 }

 function label(tex,w,h,x,y,z,name){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.05}))
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  m.position.copy(V(x,Y(y),z));m.rotation.y=PI/2;m.name=name
  add('clock1',m)
 }
 const logo=url=>new T.TextureLoader().load(url,()=>globalThis.study?.draw?.())
 // L3/I. Fittings owns the stock, central clock standard and 400 mm shelf.
 {
  const z=47.32,x=-30.75
  block(x,.96,z,.932,.086,2.03,'#227d80')
  block(x,1.005,z,.914,.014,2.015,'#81e4c3')
  block(x,.269,z,.86,.201,1.906,'#572138')
  block(x,.207,z,.876,.019,1.925,'#c86239')
  // The Turning Tree retail carton already stands on the far corner of
  // the top. Wrap its three exposed faces and give it a punched gold sprig.
  block(-31.047,1.204,46.57,.303,.391,.397,'#12635c')
  for(const h of [1.038,1.356,1.39])block(-31.047,h,46.57,.308,.015,.403,hot)
  for(const side of [-1,1])block(-31.047,1.207,46.57+.179*side,.31,.326,.021,'#e79934')
  for(const g of [face([-30.884,1.18,46.57]),dial([-31.047,1.18,46.357])]){
   const normal=g(0,0,1).map((v,i)=>v-g(0,0)[i])
   rod(g(0,-.099),g(0,.077),.011,gold)
   for(const s of [-1,0,1])blade(g(0,-.026),g(.11*s,.118-.06*Math.abs(s)),.043,s===0?hot:'#8dff9a',normal)
  }
  for(const [h,b,d,c] of [[.104,.055,.894,hot],[.156,.049,.916,wine],[.392,.041,.91,gold],[.899,.079,.944,wine],[.952,.03,.953,gold],[.995,.013,.946,hot]]){
   for(const s of [-1,1]){
    block(x+s*d*.5,h,z,.021,b,2.035,c)
    block(x,h,z+1.01*s,d,b,.02,c)
   }
  }
  for(const s of [-1,1])for(const t of [-1,1]){
   block(x+.429*s,.531,z+.962*t,.059,.77,.079,'#55233b')
   for(const h of [.209,.812])block(x+.429*s,h,z+.962*t,.073,.056,.104,gold)
  }
  label(logo(windwonder),1.168,.389,-30.249,.891,z,'Windwonder')
  // Each boxed figure occupies a different window. Emerald surveyor, red
  // spinning bell and blue spring-footed observatory with an open wind key.
  for(let i=0;i<3;i++){
   const zz=z+.566*(i-1),c=['#0fa286','#dd3f35','#525be1'][i]
   const f=face([-30.435,.43,zz])
   block(-30.607,.63,zz,.21,.424,.525,c)
   block(-30.495,.63,zz,.021,.359,.443,ink)
   for(const s of [-1,1]){
    block(-30.409,.63,zz+.242*s,.18,.423,.045,c)
    block(-30.316,.63,zz+.224*s,.016,.43,.012,hot)
    block(-30.403,.632+.193*s,zz,.18,.038,.526,c)
    block(-30.311,.632+.193*s,zz,.009,.012,.481,hot)
    blade(f(.223*s,.381,.126),f(.109*s,.376,.126),.024,hot)
   }
   key((u,v)=>f(.114+u,v+.29,.045),.046)
   const j=i===0
   lathe(f(-.021,0),[[.086,.058],[.114,.116,gold],[.143,.121,hot],[.224,i===1?.051:.098,j?'#3aedbe':i===1?'#ff534b':'#978dff'],[.267,.043,c],[.286,0,hot]],7)
   for(const s of [-1,1]){
    rod(f(.055*s,.039),f(.062*s,.12),.013,gold)
    gem(f(.055*s,.038),.038,.022,.036,hot)
    jewel(f(.045*s-.025,.188,.086),.02,ivory)
   }
   if(i===2)for(const s of [-1,1])jewel(f(.057*s-.015,.28,.052),.044,hot)
  }
  // Side escapement serves as the clock medallion viewed from the entrance.
  const end=dial([x,.592,46.29])
  hoop(end,.296,.286,jade,20);hoop((a,b)=>end(a,b,.01),.303,.028,hot,20)
  for(let i=0;i<12;i++)jewel(end(...polar(i*PI/6,.229),.015),.022,hot)
  for(const a of [1.47,-.5])rod(end(0,0,.016),end(...polar(a,.186),.016),.014,ivory)
  // Windup Envoy. Antique iron, vermilion lamellar coat and lit spring barrel.
  const f=face([-30.51,1.013,46.831])
  foot(f(0,.002),.159,'#306055',1.55)
  const iron='#65526a'
  for(const s of [-1,1]){
   const p=f(.143*s,s===1?.098:.044,s*.041)
   rod(f(.051*s,.206),p,.054,iron,6)
   block(p[0],p[1],p[2],.149,.084,.116,'#ae292c')
   block(p[0]+.054,p[1]-.026,p[2],.049,.031,.123,BR)
   const elbow=f(.205*s,.259+.049*s),hand=f(.275*s,.245+s*.086,.058)
   rod(f(.108*s,.336),elbow,.048,iron,6)
   rod(elbow,hand,.052,wine,6);jewel(hand,.059,iron)
   jewel(f(.117*s,.338,.074),.032,hot)
  }
  lathe(f(0,0),[[.139,.079],[.175,.171,gold],[.319,.127,iron],[.352,.143,hot],[.379,.119,iron],[.487,.1,'#958090'],[.528,.061,iron],[.544,.05,gold],[.601,.033,wine],[.622,0,hot]],8)
  key((u,v)=>f(u-.178,.512+v,-.088),.074)
  for(let i=1;i<=7;i++){
   const a=TAU*i/8
   const p=(u,r,h)=>f(r*sin(a+u),h,r*cos(a+u))
   quad(p(-.34,.148,.34),p(.34,.148,.34),p(.34,.196,.181),p(-.34,.196,.181),'#e93836',1,.68,.42,.93)
   rod(p(-.34,.196,.18),p(.34,.196,.18),.009,gold)
  }
  for(const s of [-1,1]){
   const g=(u,v,o=0)=>f(.057*s+u,.457+v,.125+o)
   hoop(g,.047,.046,hot,12);hoop((u,v)=>g(u,v,.003),.034,.033,ivory,10)
   rod(g(0,0,.005),g(.021*s,s===1?.021:-.014,.005),.008,wine)
  }
  for(let i=0;i<3;i++)block(-30.379,1.405+i*.014,46.831,.022,.006,.111,hot)
  hoop((u,v)=>f(u,v+.256,.177),.085,.082,ink,8)
  hoop((u,v)=>f(u,v+.256,.18),.081,.014,gold,8)
  line(sample(23,t=>f(.052*cos(t*TAU*3),.206+.091*t,.184+.014*sin(t*TAU*3))),.014,'#ffb412')
  // Enamel crescent and a sleeping seed, geared to the Envoy's right hand.
  const g=face([-30.495,1.018,47.476])
  lathe(g(0,0),[[0,.168],[.036,.149,gold],[.063,.059,hot]],10)
  for(const s of [-1,1])blade(g(0,.065),g(.206*s,.241),.079,'#e02b51',[0,1,0])
  line(sample(14,t=>g(.193*cos(t*PI),.239-.149*sin(t*PI),.05)),.014,hot)
  gem(g(0,.156),.077,.071,.121,'#ff9328');blade(g(0,.193),g(.11,.261),.036,hot)
  rod(f(.275,.331,.058),g(-.168,.198,.048),.011)
  key((u,v)=>g(u+.223,.147+v,.018),.036)
  const tree=face([-30.592,1.014,47.989])
  lathe(tree(0,0),[[0,.112],[.14,.13,'#bb6339'],[.175,.139,gold],[.179,0,ink]],9)
  rod(tree(0,.128),tree(.018,.417),.018)
  for(const s of [-1,0,1]){
   const a=s===0?1.85:s===1?.73:2.57,p=tree(.013,.24+(1-Math.abs(s))*.138)
   line(sample(14,t=>plus(p,[.02*sin(TAU*t),.237*cos(t*PI)*sin(a)*.5+.117*sin(a)+.055*sin(TAU*t)*cos(a),.12*(1+cos(t*PI))*cos(a)-.055*sin(TAU*t)*sin(a)])),.013,hot)
  }
 }

 // Deep marble cubbies under the launch mechanism. The rear and sides are
 // solid so the painted-on interior shadow still works on the return walk.
 block(-35.136,.55,47.406,.487,.879,8.652,'#3d233e')
 for(const h of [.061,.141,.93,1.005])block(-35.113,h,47.41,.546,.054,8.706,h===1.005?hot:h===.141?gold:wine)
 for(let j=0;j<8;j++){
  const z=43.646+j*1.074
  block(-34.887,.521,z,.031,.693,1.014,'#251632')
  block(-34.847,.529,z-.524,.104,.746,.097,'#772c50')
  hoop((u,v)=>[-34.781,.583+v,z+u],.504,.033,BR,10,.35,PI-.35)
  jewel([-34.777,.715,z-.529],.039,hot)
  for(let i=0;i<5;i++){
   const zz=z+.181*(i-2),c=[CORAL,TEAL,'#838aff','#ffc63e','#ef5dff'][(i+j)%5]
   if(j%3===1){
    block(-34.816,.378,zz,.09,.389,.161,c)
    block(-34.767,.379,zz,.012,.288,.126,ink)
    key((a,b)=>[-34.75,.411+b,zz+a],.031)
    jewel([-34.759,.308,zz],.048,c)
   }else{
    const r=.562-.111*((i+j)%2)
    lathe([-34.818,.173,zz],[[0,.071],[.052,.078,gold],[r,.078,c],[r+.047,.069,hot]],6)
    for(let k=0;k<3;k++)jewel([-34.763,.297+.123*k,zz],.061,k===1?ivory:c)
    rod([-34.734,.257,zz-.046],[-34.734,r+.141,zz-.046],.008,ivory)
   }
  }
 }
 label(logo(falls),2.33,2.33*400/1254,-34.676,.835,46.433,'Marble Falls')
 // Bent nameplate with its own raised rim and outlined gold inscription.
 {
  const cv=document.createElement('canvas');cv.width=640;cv.height=136
  const a=cv.getContext('2d')
  const path=()=>{a.beginPath();a.moveTo(4,68);a.quadraticCurveTo(320,-53,636,68);a.lineTo(627,131);a.quadraticCurveTo(320,24,13,131);a.closePath()}
  path();a.fillStyle='#0d3848';a.fill();a.lineWidth=7;a.strokeStyle='#f6a534';a.stroke()
  a.font='bold 51px Georgia,serif';a.textAlign='center';a.textBaseline='middle'
  const str='CLOCK GARDEN',widths=[...str].map(c=>a.measureText(c).width+6),w=widths.reduce((p,q)=>p+q)
  let x=56
  for(let i=0;i<str.length;i++){
   const advance=widths[i]*528/w,u=x+advance*.5-320
   a.save();a.translate(u+320,45+u*u*.000534);a.rotate(Math.atan(.00107*u))
   a.fillStyle='#7d351e';a.fillText(str[i],2,4);a.fillStyle='#fff1aa';a.fillText(str[i],0,0);a.restore()
   x+=advance
  }
  label(new T.CanvasTexture(cv),4.08,.867,-35.048,3.255,46.357,'Clock Garden')
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const p=[-35.063,3.031,46.357+2.01*s]
   blade(p,plus(p,[.021,.167+j*.167,(.52-.15*j)*s]),.094,hot)
  }
 }
 // Pocket gardens at the ends of the run and the foot of the seed clock.
 for(const [x,h,z,r] of [[-35.089,1.034,43.514,.902],[-35.144,1.034,48.039,.363],[-35.13,1.034,51.235,.411],[-31.728,.941,51.476,.671],[-34.361,.941,51.578,.657]]){
  const north=z>51.4
  if(north){
   block(x,.48,z,.791,.914,.395,'#813e56')
   block(x,.889,z,.814,.075,.411,BR)
  }
  for(let i=0;i<19;i++){
   const a=i*2.4,b=r*(.56+.491*sin(i*2.17)),height=r*(.751+.692*cos(i*6.023))
   const p=[x,h,z],q=plus(p,[(north?.58:.296)*b*cos(a),height,(north?.308:.602)*b*sin(a)])
   blade(p,q,r*.137,['#a1cf35','#15bd77','#dfea44','#7360cc','#db399b','#59c95b'][i%6],north?[0,0,-1]:[1,0,0])
   if(i%6===0)jewel(q,.068*r,'#ffc65b')
  }
 }
 // A miniature Turning Tree tucked in front of the lift frame.
 {
  const f=face([-34.931,1.036,50.355])
  lathe(f(0,0),[[0,.093],[.134,.123,'#ca693d'],[.165,.133,hot],[.169,0,ink]],8)
  rod(f(0,.147),f(.012,.492),.021)
  for(const s of [-1,0,1]){
   const p=f(.159*s,.532-.146*Math.abs(s))
   rod(f(0,.285),p,.014)
   hoop((u,v)=>plus(p,[.016,u,v]),.072,.016,hot,10)
  }
 }
 sign('Turning Tree',-34.683,Y(.788),50.355,.78,.169,'#1b3a2f',PI/2,'#bff5c0')

 // Baked raking light in the tile corners. Offset pools pick up the skylights,
 // punched gears and the kick on the front of the lacquer counter.
 {
  const nx=16,nz=22,sx=9.09/nx,sz=12.602/nz
  function light(x,z){
   const pool=(u,v,w,d)=>Math.exp(-((x-u)**2/w+(z-v)**2/d))
   const a=Math.atan2(x+32.88,z-44.432),r=Math.hypot(x+32.88,z-44.432)
   return .34+.84*pool(-33,44.6,3.75,8)+.76*pool(-29.88,42.5,2.94,6)+.47*pool(-31,49,7,6)
      +.78*pool(-30.09,47.44,.267,1.8)+.62*pool(-33.68,40.5,1.9,.31)
      +.48*pool(-34.16,46.47,.17,4.16)+.38*pool(-31.66,43.37,6,.34)
      +.14*sin(6*a+r*.82)*Math.max(0,1-r*.28)+.08*cos(x*8-z*3)
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const x=-35.293+i*sx,z=39.201+j*sz
   const k=.982+.069*cos(i*671+j*32)
   quad([x,.005,z],[x+sx-.008,.005,z],[x+sx-.008,.005,z+sz-.008],[x,.005,z+sz-.008],
     (i+j)%3===1?'#de8773':'#d17969',k*light(x,z),.93*k*light(x+sx,z),k*light(x+sx,z+sz),1.03*k*light(x,z+sz))
  }
  block(-30.75,.001,45.5,9.106,.004,12.61,'#823951')
  for(const [x,z,r,t] of [[-32.95,44.4,1.55,12],[-31.2,42.21,1.01,10],[-30.2,44.7,.74,8]]){
   const f=(u,v)=>[x+u,.01,z+v*.76+u*.18]
   hoop(f,r,.063,'#efa270',30)
   for(let i=0;i<t;i++){
    const a=i*TAU/t,p=(a,b)=>f(...polar(a,r*b))
    quad(p(a-.12,.81),p(a+.081,.81),p(a+.008,.23),p(a-.108,.24),'#ffd294',.71,.8,1.31,.96)
    quad(p(a-.088,1),p(a+.068,1),p(a+.078,1.137),p(a-.09,1.137),'#ffb467',.94,1.3,.89,.82)
   }
  }
  block(-30.75,.014,47.32,1.154,.005,2.211,'#723850')
  block(-30.243,.019,47.32,.182,.006,1.902,'#ffb051')
  for(const [x,z,r] of [[CX,CZ,.577],[-27.25,50.7,.454]]){
   foot([x,.018,z],r,'#733c45',1.16)
   ring([x,.021,z],r*.932,.027,hot,20)
  }
  for(const [d,w,t] of [[0,.133,jade],[-.009,.014,hot],[.144,.021,gold]]){
   const f=(a,r)=>[-30.73+r*cos(a),.014,44.322+r*sin(a)]
   for(let i=0;i<49;i++){
    const a=-1.13-i*.073,b=a-.073,r=4.16+d
    quad(f(a,r),f(b,r),f(b,r+w),f(a,r+w),t)
   }
  }
 }
 // Gilded leaf vault. Keep the roof geometry with lid1 for plan cuts.
 {
  const roof=foundry()
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const x=-33.88+3.13*i,z=40.667+j*3.185
   const p=[x,4.562,z]
   for(let k=0;k<8;k++){
    const edge=a=>{
     const u=cos(a),v=sin(a),r=1/Math.max(Math.abs(u),Math.abs(v))
     return [x+1.568*r*u,4.287+.227*Math.abs(cos(a*2)),z+1.594*r*v]
    }
    const a=k*PI/4,q=edge(a),b=edge(a+PI/4)
    roof.tri(p,q,b,k%2?'#165058':'#143642',.96,.37,.72)
    roof.rod(p,q,.03,k%2?'#98532b':'#69391f')
    roof.rod(q,b,.043,'#b4672e')
    const s=(a,r,h)=>[x+r*cos(a),h,z+r*sin(a)]
    roof.blade(s(a,.021,4.409),s(a,.805,4.505),.173,k%2?'#ffd676':'#ff9f38',[0,-1,0])
    roof.rod(s(a+.39,.05,4.389),s(a+.39,.786,4.497),.019,gold)
   }
   roof.hoop((u,v)=>[x+u,4.488,z+v],.839,.049,hot,16)
  }
  roof.finish('lid1')
  group('clock1')
  for(const [x,z] of [[-32.757,42.52],[-34.287,49.12],[-29.43,48.995],[-33.927,45.871]]){
   for(const s of [-1,0,1]){
    const p=[x+.112*s,3.949+.245*Math.abs(s),z+.246*s]
    rod([x,4.551,z],p,.013,gold)
    lathe(p,[[-.182,.015],[-.048,.133,'#ff60ae'],[.064,.141,'#ff3493',1.57],[.141,.061,'#c63389'],[.174,0,hot]],7)
    jewel(plus(p,[0,-.189,0]),.047,hot)
   }
  }
 }

 // EAST / NE CORNER: Station 4 "Gear Bloom", the glass chute and the catch bowl.
 // ====================================================================================================================
 {
   const bx=-26.52,bz=51.15,bh=3.45
   box(-26.46,Y(3.1),51.2,.32,.04,.9,TIM2);box(-26.3,Y(3.1),51.2,.04,.46,.9,BR2)
   beam([-26.3,Y(2.8),51.0],[-26.46,Y(3.1),51.0],.014,BR2);beam([-26.3,Y(2.8),51.4],[-26.46,Y(3.1),51.4],.014,BR2)
   put('post',bx,Y(3.28),bz,.03,.3,.03,BR)
   put('dome',bx,Y(bh),bz,.17,.11,.17,BR,PI,0,0)
   for(let i=0;i<8;i++){                                           // eight open petals, alternating coral and gold
     const a=i/8*PI*2,out=[cos(a)*sin(.62),cos(.62),sin(a)*sin(.62)]
     put('spire',bx+cos(a)*.17,Y(bh+.08)+.07,bz+sin(a)*.17,.055,.26,.055,i%2?CORAL:BR,qOrient([-out[2],0,out[0]].map(v=>v||0),out))
   }
   put('stone',bx,Y(bh+.02),bz,.05,.05,.05,AMB,0,0,0,true)
   disc(-26.335,Y(3.45),bz+.25,.1,.03,[1,0,0],BR2);put('stone',-26.35,Y(3.45),bz+.25,.03,.03,.03,AMB,0,0,0,true)   // wind key plate
   // glass chute from the bloom, hugging the east post and falling to the bowl
   const chute=[[-26.6,3.38,51.05],[-26.58,3.1,50.85],[-26.55,2.5,50.62],[-26.55,1.9,50.4],[-26.62,1.4,50.28],[-26.85,1.05,50.3],[-27.1,.96,50.45]]
   const chuteCv=new T.CatmullRomCurve3(chute.map(p=>new T.Vector3(p[0],Y(p[1]),p[2])))
   const pipe=chuteCv.getSpacedPoints(22).map(p=>[p.x,p.y-FL,p.z])
   line(pipe,.06,GLASS,7)
   line(pipe.map(([x,y,z])=>[x-.052,y+.014,z-.025]),.008,ivory)
   function ferrule(u){
    const pos=chuteCv.getPoint(u),axis=chuteCv.getTangent(u)
    const v=new T.Vector3().crossVectors(axis,new T.Vector3(0,0,1)).normalize(),w=axis.clone().cross(v)
    const center=[pos.x,pos.y-FL,pos.z]
    hoop((i,j)=>plus(center,v.clone().multiplyScalar(i).addScaledVector(w,j).toArray()),.084,.031,hot,10)
   }
   box(-26.25,Y(1.32),50.45,.07,2.64,.45,TIM)
   // Bloom exit ferrule and shelf pass-through grommet with back-plate bracket.
   ferrule(0);ferrule(.166)
   beam([-26.3,Y(3.1),50.85],[-26.525,Y(3.1),50.85],.016,BR2)
   for(const [x,h,z] of chute.slice(2,5)){
     beam([-26.25,Y(h),z],[x+.056,Y(h),z],.018,BR2)
     ring([x,h,z],.086,.035,hot,10)
   }
   // Catch-bowl rim cradle supporting the lower chute bend and brass nozzle lip at the mouth.
   const rimP=chuteCv.getPoint(.924)
   ferrule(.924)
   beam([rimP.x,Y(.82),rimP.z],[rimP.x,rimP.y-.052,rimP.z],.014,BR2)
   put('stone',rimP.x,Y(.82),rimP.z,.03,.024,.03,BR2)
   ferrule(1)
   orb([-26.55,2.05,50.45],.107,'#c9a0ff')                              // marble 4: in the chute
   // bridge's last rail runs into the bloom, anchored at the east gallery panel clear of the wind key plate
   run([[-26.65,3.74,51.45],[-26.56,3.55,51.25],[bx,bh+.08,bz]])
   beam([-26.65,Y(3.72),51.45],[-26.28,Y(3.72),51.45],.014,BR2)
   beam([-26.65,Y(3.72),51.45],[-26.28,Y(3.44),51.62],.012,BR2)
   put('stone',-26.65,Y(3.72),51.45,.024,.018,.024,BR2)
 }
 // catch bowl at child height (rim 0.82 m) on a pedestal, with a lit pearl at its heart
 {
   const bx=-27.25,bz=50.7
   put('post',bx,Y(.04),bz,.3,.08,.3,BR2);put('post',bx,Y(.295),bz,.09,.49,.09,TIM)
   // The open hemisphere meets the collar below and exposes the pearl from above.
   put('post',bx,Y(.54),bz,.15,.06,.15,TIM2)
   put('dome',bx,Y(.82),bz,.42,.25,.42,BR,PI,0,0)
   ring([bx,.825,bz],.432,.041,hot,20)
   orb([bx,.691,bz],.113,'#fff6cd',TEAL)
   box(bx,Y(.27),bz-.11,.6,.16,.08,PLUM2)
   sign('Catch bowl',bx,Y(.27),bz-.155,.56,.12,'#2a1c3c',0,'#ffdf94')
 }

 // ====================================================================================================================
 // NIGHT: gear-shadow light across the aisle floor and the west panel, warm cove strips, glowing marbles
 // ====================================================================================================================
 metal.finish()
 group('night1')
 shadow(-29.1,FL+.02,45.4,1.55,.2,'floor');shadow(-28.2,FL+.02,47.9,.95,.5,'floor');shadow(-29.9,FL+.02,43.2,1.05,.9,'floor')
 shadow(-30.2,FL+.02,50.2,.8,.1,'floor')
 shadow(-35.38,Y(2.2),46.6,.9,.2,'west')
 for(const [x,z,w,d] of [[-35.36,47.42,.04,8.6],[-26.2,46.9,.04,9.4]])box(x,Y(TOP-.12),z,w,.03,d,AMB,0,0,0,true)
 box(-33.33,Y(TOP-.12),51.74,4.1,.03,.04,AMB,0,0,0,true)
 const spot=new T.SpotLight('#ffc98a',34,11,.62,.6,2);spot.position.copy(V(-29.2,FL+4.6,46.6));spot.target.position.copy(V(-26.4,FL+3.2,45.6));add('night1',spot);add('night1',spot.target)
 for(const [x,h,z,c,p] of [[-33.3,1.2,CZ,'#74ffec',2.2],[-35.2,2.3,47.0,'#ff9a3c',1.6],[-27.0,1.0,50.6,'#ffb845',2.2]]){
   const l=new T.PointLight(c,p,3.8,2);l.position.copy(V(x,FL+h,z));add('night1',l)
 }
 group('clock1')
}

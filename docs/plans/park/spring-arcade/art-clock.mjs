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
// M07 Clock Garden polished rose terrazzo & antique brushed brass lip wear strip.
import m07BaseUrl from './materials/m07-clock-garden/m07-rose-terrazzo-base-512.webp?inline'
import m07RoughUrl from './materials/m07-clock-garden/m07-rose-terrazzo-roughness-256.webp?inline'
import m07NormUrl from './materials/m07-clock-garden/m07-rose-terrazzo-normal-gl-256.png?inline'
import m07LipBaseUrl from './materials/m07-clock-garden/m07-brass-lip-base-512x64.webp?inline'
import m07LipRoughUrl from './materials/m07-clock-garden/m07-brass-lip-roughness-512x64.webp?inline'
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
   // Cut brass return on the outer rim and tooth edges catches oblique light.
   const next=a+TAU/n
   quad(at(a,1),at(next,1),at(next,1,-.04),at(a,1,-.04),BR2,.85,.8,.28,.32)
   for(const sign of [-1,1]){
    const edge=(u,d)=>at(a+sign*b*(1-.19*u),.98+.15*u,d)
    quad(edge(0,0),edge(1,0),edge(1,-.04),edge(0,-.04),BR,.62,1,.38,.22)
   }
   quad(at(a-b*.81,1.13),at(a+b*.81,1.13),at(a+b*.81,1.13,-.04),at(a-b*.81,1.13,-.04),hot,1,.87,.42,.4)
   if(i%2===0){
    rod(at(a,.09),at(a,.91),r*.062,BR)
    gem(at(a,.942,.02),r*.041,r*.041,r*.041,hot)
   }
  }
  hoop((a,b)=>f(a,b,.038),r*.19,r*.162,hot,10)
  gem(f(0,0,.06),r*.104,r*.104,r*.104,'#fd4c62')
 }
 function escWheel(f,r,n=12,phase=0,tone=BR){
  const at=(a,b,d=0)=>f(...polar(a,b*r),d)
  hoop(f,r*.88,r*.11,tone,n*2);hoop((u,v)=>f(u,v,.01),r*.42,r*.07,gold,n)
  for(let i=0;i<n;i++){
   const a=phase+i*TAU/n,da=TAU/n
   tri(at(a,.86),at(a+da*.42,.86),at(a+da*.68,1.14),hot,.55,.85,1.25)
   if(i%3===0)rod(at(a,.12),at(a,.84),r*.038,tone)
  }
  hoop((u,v)=>f(u,v,.024),r*.17,r*.14,hot,8)
  gem(f(0,0,.038),r*.085,r*.085,r*.085,CORAL)
 }
 function archPanel(f,w,h,core='#ffa948',edge='#2e1538'){
  const hw=w*.5,hh=h*.5
  const c=[f(-hw,-hh),f(hw,-hh),f(hw,hh),f(-hw,hh)]
  const mid=f(0,hh*.08,.006)
  for(let i=0;i<4;i++)tri(mid,c[i],c[(i+1)%4],i%2?core:'#a34261',.19,.042,.042)
  for(let i=0;i<4;i++)rod(c[i],c[(i+1)%4],.014,BR2)
  const iw=hw*.82,ih=hh*.82
  const ic=[f(-iw,-ih,.009),f(iw,-ih,.009),f(iw,ih,.009),f(-iw,ih,.009)]
  for(let i=0;i<4;i++)rod(ic[i],ic[(i+1)%4],.009,gold)
  hoop((u,v)=>f(u,v+hh*.06,.012),Math.min(iw,ih)*.72,.016,BR,14)
  for(let i=0;i<6;i++){
   const a=i*PI/3,rr=Math.min(iw,ih)*.68
   rod(f(0,hh*.06,.011),f(rr*cos(a),hh*.06+rr*sin(a),.011),.008,BR2)
  }
  quad(f(-hw,-hh,-.004),f(hw,-hh,-.004),f(hw,hh,-.004),f(-hw,hh,-.004),edge,.7,.7,.9,.9)
 }
 function brassKey(f,s,ang=0){
  const rot=(u,v,d=0)=>f(u*cos(ang)-v*sin(ang),u*sin(ang)+v*cos(ang),d)
  for(const j of [-1,1])hoop((u,v)=>rot(u+j*s*.95,v+s*.36),s*1.04,s*.42,hot,8)
  hoop((u,v)=>rot(u,v-s*.12,.01),s*.42,s*.24,gold,8)
  rod(rot(0,0),rot(0,-s*1.65),s*.24,gold)
  gem(rot(0,-s*.12,.02),s*.24,s*.24,s*.24,ivory)
 }
 function shadowPatch(p,rx,rz,c='#2b1734',n=12){
  const [x,h,z]=p
  for(let i=0;i<n;i++){
   const a=j=>[x+cos(j*TAU/n)*rx,h,z+sin(j*TAU/n)*rz]
   tri(p,a(i),a(i+1),c,.42,1,1)
  }
 }
 return {tri,quad,finish,lathe,line,rod,blade,gem,block,foot,hoop,face,dial,key,marble,bloom,wheel,escWheel,archPanel,brassKey,shadowPatch}
}
// Merged additive vertex-colored glow builder (outer vertices fade cleanly to 0,0,0).
function glow(){
 const xyz=[],rgb=[],col=new T.Color()
 function pt([x,h,z],c,l){xyz.push(x,Y(h),-z);col.set(c).multiplyScalar(l).toArray(rgb,rgb.length)}
 function tri(a,b,c,t,i,j,k){pt(a,t,i);pt(b,t,j);pt(c,t,k)}
 function halo(f,r,c,intensity=.32,n=14){
  const o=f(0,0)
  for(let i=0;i<n;i++){
   const a=i*TAU/n,b=(i+1)*TAU/n
   tri(o,f(r*cos(a),r*sin(a)),f(r*cos(b),r*sin(b)),c,intensity,0,0)
  }
 }
 function shaft(topA,topB,botA,botB,c,intensity=.16){
  const tMid=mix(topA,topB,.5),bMid=mix(botA,botB,.5)
  tri(tMid,topA,botA,c,intensity,0,0);tri(tMid,botA,bMid,c,intensity,0,0)
  tri(tMid,bMid,botB,c,intensity,0,0);tri(tMid,botB,topB,c,intensity,0,0)
 }
 function finish(group='clock1'){
  if(!xyz.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
  m.name='Clock Garden Glow · '+group;ctx.group(group).add(m)
 }
 return {halo,shaft,finish}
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
 const texLoader=new T.TextureLoader()
 const loadTex=(url,colorSpace,wrapS,wrapT)=>{
  const t=texLoader.load(url,()=>globalThis.study?.draw?.())
  t.colorSpace=colorSpace;t.wrapS=wrapS;t.wrapT=wrapT;t.anisotropy=4
  return t
 }
 // Merged UV-mapped antique brushed brass lip/rail geometry (+1 draw call, U along length, V across height/width).
 const brassLip=(()=>{
  const xyz=[],uv=[]
  const tri=(a,b,c,ua,ub,uc)=>{xyz.push(...a,...b,...c);uv.push(...ua,...ub,...uc)}
  const faceQuad=(a,b,c,d,ua,ub,uc,ud)=>{tri(a,b,c,ua,ub,uc);tri(a,c,d,ua,uc,ud)}
  function rail(cx,ch,cz,w,h,d){
   const x0=cx-w*.5,x1=cx+w*.5,y0=Y(ch)-h*.5,y1=Y(ch)+h*.5,z0=-cz-d*.5,z1=-cz+d*.5
   const alongX=w>=d,len=alongX?w:d,thick=alongX?d:w,rep=Math.max(h*8,.4),uL=len/rep,uT=thick/rep
   const uZ=alongX?uL:uT,uX=alongX?uT:uL
   // +Y top & -Y bottom
   if(alongX){
    faceQuad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,0],[uL,0],[uL,1],[0,1])
    faceQuad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,0],[uL,0],[uL,1],[0,1])
   }else{
    faceQuad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,0],[0,1],[uL,1],[uL,0])
    faceQuad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,0],[0,1],[uL,1],[uL,0])
   }
   // +Z south, -Z north, +X east, -X west (V=0 bottom, V=1 top)
   faceQuad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0],[uZ,0],[uZ,1],[0,1])
   faceQuad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0],[uZ,0],[uZ,1],[0,1])
   faceQuad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[0,0],[uX,0],[uX,1],[0,1])
   faceQuad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[0,0],[uX,0],[uX,1],[0,1])
  }
  function finish(){
   if(!xyz.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.computeVertexNormals()
   const m=new T.Mesh(g,new T.MeshStandardMaterial({
    map:loadTex(m07LipBaseUrl,T.SRGBColorSpace,T.RepeatWrapping,T.ClampToEdgeWrapping),
    roughnessMap:loadTex(m07LipRoughUrl,T.NoColorSpace,T.RepeatWrapping,T.ClampToEdgeWrapping),
    roughness:1,metalness:.2
   }))
   m.name='Clock Garden · brassLips';ctx.group('clock1').add(m)
  }
  return {rail,finish}
 })()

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
 box(-35.41,Y(.5),47.42,.04,.9,8.7,TIM);brassLip.rail(-35.395,.97,47.42,.06,.05,8.7)
 box(-33.33,Y(.5),51.76,4.16,.9,.04,TIM);brassLip.rail(-33.33,.97,51.74,4.16,.05,.06)
 for(const z of [43.1,44.6,46.1,47.6,49.1,50.6,51.75])box(-35.395,Y(2.66),z,.04,3.4,.1,TIM)
 for(const x of [-35.38,-34.0,-32.6,-31.28])box(x,Y(2.66),51.745,.1,3.4,.04,TIM)
 brassLip.rail(-35.39,TOP,47.42,.08,.07,8.75);brassLip.rail(-33.33,TOP,51.77,4.2,.07,.1)
 brassLip.rail(-26.255,TOP,46.9,.09,.07,9.84);brassLip.rail(-26.255,2.15,46.9,.1,.09,9.84)
 for(const z of [42.05,44.0,46.0,48.0,50.0,51.7])box(-26.28,Y(3.25),z,.05,2.1,.1,TIM)
 // floor-to-ceiling timber posts behind the east gallery panel and at its ends
 for(const z of [42.0,49.35,51.72])box(-26.1,Y(2.35),z,.14,4.7,.14,TIM)
 brassLip.rail(-26.1,4.55,46.9,.14,.1,9.86)

 // ====================================================================================================================

 const metal=foundry(),aura=glow()
 const {tri,quad,lathe,line,rod,blade,gem,block,foot,hoop,face,dial,key,marble:orb,bloom,wheel,escWheel,archPanel,brassKey,shadowPatch}=metal
 const CX=-33.6,CZ=40.5,WX=-35.16,NZ=51.5
 const jewel=(p,r,c)=>gem(p,r,r,r,c)
 const ring=(p,r,w,c,n=12)=>hoop((u,v)=>plus(p,[u,0,v]),r,w,c,n)

 // ====================================================================================================================
 // MID-DISTANCE & BACKGROUND WALL HOROLOGY (strictly flush against walls, well behind marble tracks & automata)
 // ====================================================================================================================
 {
  // West wall: x = -35.395..-35.35 (marble tracks sit at x = -35.16 ± 0.154 -> back edge -35.314, >= 3.6 cm clearance).
  const wRibs=[43.1,44.6,46.1,47.6,49.1,50.6,51.75]
  for(const z of wRibs){
   rod([-35.374,1.02,z],[-35.374,4.28,z],.017,BR)
   gem([-35.368,1.06,z],.04,.07,.13,gold);gem([-35.368,4.24,z],.045,.08,.14,hot)
  }
  for(let i=0;i<wRibs.length-1;i++){
   const zMid=(wRibs[i]+wRibs[i+1])*.5,span=wRibs[i+1]-wRibs[i]-.22
   archPanel(face([-35.394,1.62,zMid]),span,.98,'#ffaa48')
   archPanel(face([-35.394,3.92,zMid]),span*.94,.58,'#ffbe5c')
   hoop(face([-35.376,3.56,zMid]),span*.5,.046,BR,14,0,PI)
   jewel([-35.368,3.56+span*.5,zMid],.044,hot)
   aura.halo(face([-35.356,1.68,zMid]),.62,'#ffae42',.14,12)
   aura.halo(face([-35.356,3.94,zMid]),.52,'#ffc964',.13,12)
  }
  // Master horizontal brass drive shaft & upper escapement rail (flush at x = -35.36)
  rod([-35.36,1.58,43.35],[-35.36,1.58,51.48],.024,gold)
  rod([-35.36,3.92,43.3],[-35.36,3.92,51.52],.018,BR)
  for(const z of [43.85,45.35,46.85,48.35,49.85,51.18]){
   escWheel(face([-35.358,3.92,z]),.21,12,.4*z,gold)
   gem([-35.352,1.58,z],.032,.07,.06,BR2)
  }
  // Interlocking background wall gears, escapements & mounted brass keys
  for(const [z,h,r,n,esc] of [
   [43.85,1.82,.39,14,false],[44.32,1.48,.21,10,true],
   [45.32,1.72,.44,16,false],[46.62,1.86,.46,16,false],[46.16,1.50,.23,10,true],
   [49.10,1.54,.30,12,false],[49.10,2.48,.25,10,true],
   [51.24,1.66,.27,12,false],[51.24,2.58,.33,14,false]
  ]){
   const wf=face([-35.355,h,z])
   if(esc)escWheel(wf,r,n,.5*z,gold)
   else wheel(wf,r,n,.45*z)
  }
  // Delicate recessed wall pendulum & escapement anchor behind Tick-Top's bell (Bay 1)
  {
   const pf=face([-35.356,1.94,45.88])
   hoop(pf,.15,.03,hot,10,.2,PI-.2)
   rod(pf(0,0),pf(.06,-.52),.013,gold)
   hoop((u,v)=>pf(.06+u,-.56+v,.006),.088,.082,hot,12)
   jewel(pf(.06,-.56,.014),.036,CORAL)
  }
  // Mounted wall wind-up keys on brass escutcheon rings
  for(const [z,h,s,ang] of [[43.75,3.16,.14,-.35],[46.30,2.02,.105,.42],[44.36,3.76,.095,.25],[48.38,3.78,.095,-.28]]){
   const kf=face([-35.356,h,z])
   hoop(kf,s*1.25,.028,BR2,12)
   brassKey(kf,s,ang)
  }
  // North wall: z = 51.72..51.68 (Track 3 runs at z = 51.5, back edge 51.654; Seed Clock blades reach 51.61).
  const nRibs=[-35.38,-34.0,-32.6,-31.28]
  for(const x of nRibs){
   rod([x,1.02,51.715],[x,4.28,51.715],.017,BR)
   gem([x,1.06,51.705],.13,.07,.04,gold);gem([x,4.24,51.705],.14,.08,.045,hot)
  }
  for(let i=0;i<nRibs.length-1;i++){
   const xMid=(nRibs[i]+nRibs[i+1])*.5,span=nRibs[i+1]-nRibs[i]-.2
   archPanel(dial([xMid,2.30,51.72]),span,2.35,'#ffae4c')
   hoop(dial([xMid,3.55,51.70]),span*.48,.044,BR,14,0,PI)
   aura.halo(dial([xMid,2.45,51.68]),.82,'#ffb448',.16,12)
  }
  // NW corner gear train linking Silica's trunnion stand into the North Seed Clock
  for(const [x,h,r,n,esc] of [[-34.72,2.24,.40,14,false],[-34.44,1.56,.25,10,true],[-34.56,2.94,.28,12,false]]){
   const nf=dial([x,h,51.685])
   if(esc)escWheel(nf,r,n,.6*x,gold)
   else wheel(nf,r,n,.5*x)
  }
  brassKey(dial([-31.82,1.62,51.68]),.115,.32)
  // East wall: flush backlit panels & drive rod behind Loopworks wheel train (clear of Station 4 & glass chute)
  for(const z of [43.0,45.0,47.0,49.0]){
   archPanel((u,v,d=0)=>[-26.312-d,3.25+v,z-u],1.66,1.82,'#ffa644')
  }
  rod([-26.33,3.25,42.5],[-26.33,3.25,49.2],.022,BR)
  for(const z of [42.05,44.0,46.0,48.0,50.0,51.7])rod([-26.31,2.2,z],[-26.31,4.28,z],.015,BR)
 }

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
  hoop((u,v)=>g(u,v,.012),.34,.018,BR,18)
  for(let i=0;i<12;i++){
   const a=i*TAU/12,pt=(r,d)=>g(...polar(a,r),d)
   rod(pt(.16,.016),pt(.61,.016),.009,BR)
   blade(pt(.62,.028),pt(.986,.028),.115,gold,[0,0,-1])
   blade(pt(.675,.06),pt(.955,.06),.095,ivory,[0,0,-1])
   jewel(pt(.58,.028),.027,hot);jewel(pt(.34,.022),.019,ivory)
  }
  for(const [a,r] of [[.89,.84],[3.48,.66]]){
   rod(g(0,0,.09),g(...polar(a,r),.09),.043,gold)
   blade(g(...polar(a,.15),.105),g(...polar(a,r),.105),.125,'#ffb832',[0,0,-1])
   rod(g(...polar(a,.18),.118),g(...polar(a,r*.92),.118),.012,ivory)
  }
  hoop((u,v)=>g(u,v,.132),.154,.095,hot,14)
  jewel(g(0,0,.15),.106,'#ef164e');jewel(g(-.034,.046,.235),.026,ivory)
  aura.halo((u,v)=>g(u,v,.06),.55,'#ffbc58',.18,14)
  // Waxing crescent pendulum, actually open between the cusps, with escapement crown & warm glow.
  escWheel(dial([-31.53,3.98,51.50]),.19,10,.2,hot)
  rod([-31.53,3.98,51.48],[-31.59,2.96,51.21],.027)
  for(let k=1;k<=5;k++)jewel(mix([-31.53,3.98,51.48],[-31.59,2.96,51.21],k/6),.036,k%2?hot:gold)
  const cres=(i,r)=>[-31.59+.26*cos(i*PI/14),2.98-r*sin(i*PI/14),51.21]
  for(let i=0;i<14;i++){
   if(i<13)tri(cres(i,.26),cres(i+1,.26),cres(i+1,.065),hot,.65,.63,1.4)
   if(i>0)tri(cres(i,.26),cres(i+1,.065),cres(i,.065),hot,.65,1.4,1.22)
  }
  line(sample(14,t=>[-31.59+.255*cos(t*PI),2.98-.068*sin(t*PI),51.19]),.012,ivory,4)
  jewel([-31.56,3.42,51.34],.083,TEAL)
  aura.halo(dial([-31.59,2.96,51.40]),.78,'#ffd070',.34,16)
 }
 // Silica tips in the arched trunnion stand at the corner.
 {
  const f=face([-35.08,2.41,50.601])
  const tilt=(u,v,d=0)=>f(.86*u+.51*v,.86*v-.51*u,d)
  hoop(f,.487,.084,hot,16,0,PI)
  // Arch crest finial & geared trunnion pivot rings
  blade(f(0,.48,.02),f(0,.70,.02),.072,hot,[1,0,0])
  for(const s of [-1,1]){
   blade(f(.06*s,.49,.01),f(.18*s,.62,.01),.042,gold,[1,0,0])
   rod(f(.45*s,-1.384),f(.45*s,0),.048)
   rod(f(.46*s,0),f(.064*s,0),.024)
   hoop((u,v)=>f(.45*s+u,v,.032),.098,.024,gold,10)
   jewel(f(.443*s,0,.03),.072,hot)
   shadowPatch([-35.08,1.036,50.601+.45*s],.14,.14,'#291532')
  }
  lathe(null,[[-.47,0],[-.46,.218,hot],[-.36,.218,gold],[-.32,.175,hot],[-.22,.166,'#76fff2'],[0,.044,'#94ffe1'],[.22,.177,'#8ef6e5'],[.33,.17,'#f9c66a'],[.37,.216,hot],[.465,.208,gold],[.47,0,hot]],10,tilt)
  // Flowing golden sand stream inside waist & bright cut-glass glints
  rod(tilt(0,.30,.04),tilt(0,-.30,.04),.016,hot)
  rod(tilt(0,.22,.055),tilt(0,-.20,.055),.007,ivory)
  for(const s of [-1,1]){
   rod(tilt(.134*s,.3,.124),tilt(0,0,.048),.012,ivory)
   rod(tilt(.134*s,-.3,.124),tilt(0,0,.048),.012,ivory)
   const [x,h,z]=tilt(s*.184,.38,.025)
   rod([x,h,z],[x,h-.26,z],.009)
   gem([x,h-.28,z],.04,.086,.04,s<0?CORAL:TEAL)
  }
  aura.halo(tilt,.44,'#7cfce8',.22,12)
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
 // Scalloped brass gear-flange foot & corkscrew ratchet collar
 for(let i=0;i<14;i++){
  const a=i*TAU/14
  const r=(s,h)=>mast(s*cos(a),h,s*sin(a))
  rod(r(.33,.135),r(.216,.578),.014,gold)
  blade(r(.34,.119),r(.32,.289),.055,hot,[sin(a),0,cos(a)])
  gem(r(.425,.055),.038,.05,.038,gold)
 }
 ring(mast(0,.96),.24,.045,hot,16)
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
  rod(rack(x+.018,lo+.07,.244),rack(x+.018,-.33,.244),.006,ivory)
  jewel(rack(x,-.275,.188),.032,hot);jewel(rack(x,lo+.02,.188),.028,gold)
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
   const tip=f(.384*cos(a),.27+.13*sin(a),-.24*sin(a)-.075)
   blade(f(0,.862,-.031),tip,.114,i%2?'#a0405b':'#712746')
   if(i%2===0)rod(f(.14*cos(a),.83,-.03),tip,.008,gold)
  }
  lathe(f(0,0),[[.33,.072],[.47,.145,TEAL],[.574,.104,'#52f6ed'],[.631,.123,BR],[.831,.155,TEAL],[.898,.165,wine],[.94,.062,hot],[1.09,.056,TEAL]],9)
  // A single scalloped cloak, with gold binding on the raised folds.
  const cape=(i,t)=>{
   const a=i*PI/12
   return f((.153+.296*t)*cos(a)-.09*t,.884-t*(.56+.055*cos(i*PI)),
     -.04-(.122+t*.226)*sin(a)-t*.044*cos(i*PI))
  }
  for(let i=0;i<12;i++){
   quad(cape(i,0),cape(i+1,0),cape(i+1,1),cape(i,1),i%2?'#792b48':'#a54850',.54,.34,.78,1.04)
   rod(cape(i,1),cape(i+1,1),.012,gold)
  }
  orb(f(0,1.284),.301,'#16839b','#ff463f')
  for(const s of [-1,1]){
   gem(f(.125*s,1.24,.263),.054,.079,.068,'#132841')
   jewel(f(.126*s,1.265,.319),.021,ivory)
   const elbow=s===1?f(.283,.754):f(-.316,.699),hand=s===1?f(.446,1.081):f(-.123,.49,.115)
   line([f(.13*s,.818),elbow,hand],.039,TEAL,5)
   jewel(elbow,.05,hot);jewel(hand,.072,'#633963')
  }
  for(let i=0;i<3;i++)rod(f(i*.044,.49,.163),f(.041+i*.044,.718,.124),.021,[gold,CORAL,'#6abaff'][i])
  rod(f(.091,1.114,.156),f(.966,1.075,.031),.021,hot)
  gem(f(.978,1.064,.021),.082,.071,.132,'#ff650d')
  // Glowing molten glass drips falling into the trumpet throat
  for(const [dy,r] of [[.02,.034],[-.065,.024],[-.135,.018]])jewel(f(.98,1.00+dy,.025),r,dy>0?ivory:'#ffaa33')
  const funnel=f(.985,.624)
  bloom(funnel,.418,10)
  orb(f(.976,.945),.13,'#ff6a12',hot)
  for(let i=0;i<9;i++){
   const a=i*2.4,r=.1+.045*(i%3)
   gem(f(.98+r*cos(a)*1.5,1.12+.055*i,.04+r*sin(a)),.03,.055,.03,i%3?hot:i%2?ivory:CORAL)
  }
  for(const i of [-1,0,1])gem(f(.98+.134*i,.969-.042*i*i),.026,.06,.026,hot)
  aura.halo((u,v)=>f(.98+u,1.05+v,.05),.36,'#ff8c28',.34,12)
  aura.halo((u,v)=>f(.985+u,.78+v,.08),.52,'#ff7426',.28,14)
  rod(mast(0,2.39),plus(funnel,[0,-.214,0]),.055)
 }

 // Continuous brass guard bands with a dark return edge, cherry bed and ties.
 function run(pts,{spacing=.95,balls=[],bank=0,hang=false}={}){
  const cv=new T.CatmullRomCurve3(pts.map(vec)),len=cv.getLength(),n=Math.ceil(len/.24)
  const points=cv.getSpacedPoints(n)
  // The high return carries oversized glass. Follow the local tangent for
  // both arches and brackets so each one wraps cleanly around the S bend.
  const bridge=bank!==0
  const along=(u,offset,h)=>{
   const p=cv.getPointAt(u),t=cv.getTangentAt(u)
   const lateral=new T.Vector3(-t.z,0,t.x).normalize()
   return p.addScaledVector(lateral,offset).add(new T.Vector3(0,h+bank*offset*sin(PI*u),0)).toArray()
  }
  if(bridge){
   for(const side of [-1,1]){
    const rail=h=>sample(n,u=>along(u,.212*side,h))
    line(rail(.013),.037,gold,6)
    line(rail(.207),.026,hot,6)
    for(let j=0;j<=n;j+=2){
     const p=h=>along(j/n,.212*side,h)
     rod(p(-.063),p(.21),.03,gold,6)
     jewel(p(.211),.042,hot)
    }
   }
   for(const [u,c] of balls){
    if(u>.58)break
    const side=-.214,span=.545/len
    const crown=t=>along(u+span*cos(PI*t),side,.205+.318*sin(PI*t))
    line(sample(14,crown),.028,gold,6)
    const tip=crown(.5)
    gem(tip,.075,.115,.075,hot)
    gem(plus(tip,[.042,0,0]),.05,.076,.05,c)
    for(const t of [0,1])rod(crown(t),plus(crown(t),[0,-.227,0]),.038,gold)
    // Fit pendant length to headroom on the rising half.
    const drop=Math.min(.59,along(u,0,0)[1]-2.43)
    if(drop<.31)continue
    const branch=(v,h)=>along(u+v/len,0,-h*drop)
    const bud=branch(0,.69)
    rod(branch(0,0),bud,.034,gold)
    for(const d of [-1,1]){
     line(sample(7,t=>branch(.477*d*t*t,.69-.59*sin(t*PI/2))),.027,hot,5)
     blade(bud,branch(.205*d,.431),.063,'#ff6961')
    }
    jewel(bud,.079,hot)
    gem(branch(0,.91),.056,.106,.056,c)
   }
  }
  let prev
  for(let i=0;i<=n;i++){
   const p=points[i],t=cv.getTangentAt(i/n),lat=new T.Vector3(-t.z,0,t.x).normalize(),k=bank*sin(i*PI/n)
   const at=(x,h)=>{
    const w=bridge?x*1.49:x
    return [p.x+w*lat.x,p.y+h+w*k,p.z+w*lat.z]
   }
   if(i){
    quad(prev(-.143,0),prev(.143,0),at(.143,0),at(-.143,0),'#b63336',.55,.91,.94,.61)
    if(bridge)quad(prev(-.143,-.086),prev(.143,-.086),at(.143,-.086),at(-.143,-.086),wine,.53,.76,.81,.56)
    for(const s of [-1,1]){
     for(const [x,y,w,c] of bridge?[[.143,0,-.086,wine]]:[[.14,0,-.055,wine],[.14,.008,-.018,gold],[.115,.1,-.075,gold],[.115,.122,-.024,ivory]]){
      quad(prev(x*s,y),prev(x*s,y+w),at(x*s,y+w),at(x*s,y),c,1.14,.64,.76,1.25)
     }
     if(!bridge)quad(prev(.094*s,.122),prev(.134*s,.122),at(.134*s,.122),at(.094*s,.122),hot)
    }
   }
   if(i%2===0||i===n){
    rod(at(-.154,-.038),at(.154,-.038),bridge?.049:.034,gold)
    if(!bridge)for(const s of [-1,1])rod(at(.116*s,-.05),at(.116*s,.122),.03,hot)
   }
   if(i%Math.round(spacing/.24)===1){
    if(bridge){
     for(const d of [-1,1]){
      const start=at(.142*d,.21)
      rod(start,[start[0],4.55,start[2]],.016,BR)
     }
    }else if(hang){
     line(sample(8,u=>at(.215*cos(PI*u),.035+.381*sin(PI*u))),.022,hot)
     // Forked stem: one brass trunk off the hoop crown splits into two arms that foot on a ceiling collar plate.
     const top=4.655-p.y,gap=top-.414
     if(gap>.7){
      const J=at(0,.414+gap*.42)
      rod(at(0,.414),J,.024,gold)
      for(const s of [-1,1]){
       const ceil=[p.x+s*(.1+gap*.1)*lat.x,4.655,p.z+s*(.1+gap*.1)*lat.z]
       rod(J,ceil,.018,BR)
       gem(ceil,.07,.025,.07,hot)
       blade(J,plus(J,[s*lat.x*.27,.15,s*lat.z*.27]),.065,s<0?'#9be34a':'#2fc98f',[0,1,0])
      }
      jewel(J,.04,CORAL)
     }else{
      rod(at(0,.414),at(0,top),.022,gold)
      gem(at(0,top),.09,.025,.09,hot)
     }
     jewel(at(0,.415),.056,hot)
    }else if(p.x<-34.75){
     rod(at(0,-.025),[-35.4,p.y-.27,p.z],.021)
     rod(at(0,-.025),[-35.4,p.y-.05,p.z],.027)
    }
   }
   prev=at
  }
  for(const [u,c,s] of balls){
   const p=cv.getPointAt(u).toArray()
   const r=bridge&&u<.58?.224:.159
   orb(plus(p,[0,r,0]),r,c,s)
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
 box(-29.0,Y(4.592),NZ,4.8,.044,.14,TIM);brassLip.rail(-29.0,4.596,NZ,4.8,.02,.2)
 orb([-29,4.26,NZ],.141,'#e1a4ff',ivory)
 run([[-33.55,2.39,40.963],[-32.93,2.822,41.95],[-31.84,3.373,43.55],[-30.89,3.49,45.56],[-30.45,3.64,47.46],[-31.45,3.76,48.86],[-33.15,3.83,49.94],[-34.52,3.74,51.45]],{
    bank:.32,spacing:1.68,hang:true,balls:[[.134,'#1767ff','#7afeff'],[.251,'#13be6b',ivory],[.368,'#8934ff','#ffb422'],[.485,'#ff4931','#fff176'],[.651,'#6b4bff','#9dfcf0'],[.8,'#18ccc8',ivory],[.927,'#ff8a1d','#fff2a8']]
 })
 // Maintenance: two ceiling service hatches over the S bend, each with brass hinges, a pull ring and a folded drop ladder.
 for(const [hx,hz] of [[-30.9,45.9],[-31.2,49.6]]){
  box(hx,Y(4.687),hz,1.0,.03,.8,PLUM2);box(hx,Y(4.67),hz,1.1,.024,.9,BR)
  for(const s of [-1,1]){box(hx+.18*s,Y(4.654),hz+.18,.04,.03,.04,gold);rod([hx+.46*s,4.66,hz-.4],[hx+.46*s,4.66,hz-.46],.03,gold)}
  rod([hx-.2,4.652,hz+.3],[hx+.2,4.652,hz+.3],.012,hot);jewel([hx,4.646,hz+.3],.035,hot)
  for(const s of [-1,1])rod([hx+.28*s,4.66,hz-.22],[hx+.28*s,4.58,hz+.22],.014,gold)
  for(let i=0;i<4;i++)rod([hx-.28,4.652-.003*i,hz-.15+.1*i],[hx+.28,4.652-.003*i,hz-.15+.1*i],.01,BR)
 }
 // Cam towers and the twin flower lifts
 for(const [z,r] of [[48.471,.6],[49.728,.581]]){
  const f=face([-35.29,2.046,z])
  wheel(f,r,14,z>49?PI/14:0)
  lathe([-35.128,1.026,z],[[0,.247],[.06,.259,gold],[.122,.339,hot],[.157,.339,BR2]],12)
  shadowPatch([-35.128,1.035,z],.34,.38,'#281430')
  rod(f(0,-.94,.085),f(0,0,.085),.061)
  // Ornate brass A-frame cheek struts & bearing rivets anchoring wheel shafts
  for(const s of [-1,1]){
   rod(f(.26*s,-.98,.08),f(.05*s,-.12,.085),.022,BR)
   jewel(f(.22*s,-.92,.11),.028,hot)
  }
  for(const a of [.58,3.71]){
   const p=f(...polar(a,r*.855),.255)
   rod(f(...polar(a,r*.855)),p,.04)
   bloom(p,.225)
   orb(plus(p,[0,.143,0]),.114,z>49?'#ff3665':'#389aff')
  }
 }
 // Glowing miniature violet-gold lotus crest tucked between the twin cam wheels (below Track 3)
 {
  const lp=[-35.12,2.56,49.10]
  rod([-35.18,1.04,49.10],plus(lp,[0,-.12,0]),.022,BR)
  shadowPatch([-35.18,1.035,49.10],.11,.11,'#281430')
  bloom(lp,.175,6)
  orb(plus(lp,[0,.105,0]),.074,'#c26cff',ivory)
  aura.halo(face(plus(lp,[.06,.06,0])),.28,'#ff9ce4',.20,10)
 }
 // Tick-Top. The seesaw under the spring throws a coral hammer into the bell.
 {
  const p=face([-35.11,1.034,44.68])
  shadowPatch([-35.11,1.035,44.68],.31,.33,'#281430')
  shadowPatch([-35.04,1.035,44.68+.424],.12,.12,'#281430')
  shadowPatch([-35.11,1.035,44.68+1.21],.24,.24,'#281430')
  line(sample(32,t=>p(.124*sin(TAU*4*t),.05+.475*t,.124*cos(TAU*4*t))),.031,hot)
  lathe(p(0,0),[[0,.259],[.063,.235,gold],[.094,0,hot]],10)
  lathe(p(0,.421),[[0,.069],[.109,.218,hot],[.184,.342,'#14d6d1'],[.267,.37,'#ff4a57'],[.3,.36,hot],[.397,.205,TEAL],[.452,.124,wine],[.463,0,hot]],12)
  // Crisp concentric enamel & gold spinner bands + bottom brass finial tip
  ring(p(0,.605),.368,.022,ivory,16);ring(p(0,.722),.374,.024,hot,16)
  jewel(p(0,.395),.048,gold)
  key((a,b)=>p(a-.281,b+.906,-.084),.112)
  for(const s of [-1,1]){
   const q=p(.093*s,.91,.11)
   rod(p(.04*s,.738),q,.025);jewel(q,.101,hot)
   jewel(plus(q,[.085,.016,.009]),.042,ink)
  }
  bloom(p(0,1.041,-.069),.162)
  rod(p(0,.478,.137),p(.916,.307,.145),.043,TEAL)
  rod(p(.424,.003,.137),p(.424,.417,.137),.059)
  // Miniature brass ratchet gear on the seesaw pivot fulcrum
  escWheel((u,v,d=0)=>p(.424+u,.39+v,.178+d),.105,10,.3,hot)
  jewel(p(.909,.303,.149),.097,CORAL)
  // Brass bell with arched yoke frame & shiny specular glint
  hoop((u,v)=>p(1.21+u,.62+v),.26,.032,BR,12,0,PI)
  lathe(p(1.21,.288),[[0,.211],[.052,.225,hot],[.346,.131,gold],[.41,.067,hot],[.63,.031,gold]],9)
  rod(p(1.21,.34,.20),p(1.21,.64,.12),.01,ivory)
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
   shadowPatch([q[0],1.418,q[2]],.15,.15,'#3b2218')
   lathe(q,[[-.04,.135],[.031,.133,gold],[.074,.082,hot]],8)
   rod(q,k,.065);rod(k,hip,.065,'#7a4174')
   for(let i=0;i<5;i++)rod(mix(k,hip,.12+i*.17),mix(k,hip,.204+i*.17),.089,'#e99ad4')
   jewel(k,.086,BR)
  }
  lathe(f(0,0),[[.559,.144],[.63,.255,hot],[.73,.32,'#a766df'],[.964,.312,'#cd8df5'],[1.057,.224,'#bc84ea'],[1.104,.099,hot],[1.11,0,wine]],9)
  // Sculpted brass dome chimney crown & vent collar on lantern head
  lathe(f(0,1.08),[[0,.175],[.04,.185,gold],[.09,.125,BR2],[.14,.14,hot],[.175,0,gold]],8)
  ring(f(0,.73),.328,.024,gold,14);ring(f(0,.97),.318,.024,hot,14)
  for(const u of [-1,1]){
   const g=(x,y)=>f(x+u*.136,y+.843,.299)
   hoop(g,.128,.121,'#f79735',8);hoop((a,b)=>plus(g(a,b),[.012,0,0]),.098,.099,ivory,8)
   for(const s of [-1,1])rod(g(-.069*s,-.069),g(.069*s,.069),.011,BR2)
   aura.halo((a,b)=>plus(g(a,b),[.03,0,0]),.26,'#ffd978',.24,10)
  }
  // Secondary stubby brass balance arm with miniature pressure gauge on right flank
  {
   const sh=f(.22,.82,.04),el=f(.42,.74,.10),dialP=f(.44,.86,.13)
   rod(sh,el,.036,BR);jewel(el,.048,hot)
   hoop((u,v)=>plus(dialP,[.01,v,u]),.082,.078,ivory,10)
   hoop((u,v)=>plus(dialP,[.015,v,u]),.088,.02,gold,10)
   rod(plus(dialP,[.02,0,0]),plus(dialP,[.02,.048,.03]),.009,wine)
  }
  key((u,v)=>f(u+.11,v+1.279),.131)
  const cup=f(-.536,.697)
  rod(f(-.185,.785),cup,.055)
  jewel(f(-.36,.74),.055,hot)
  ring(cup,.187,.027,hot);ring(plus(cup,[0,-.153,0]),.121,.027,hot)
  for(let i=0;i<8;i++){
   rod(plus(cup,[.17*cos(i*PI/4),0,.17*sin(i*PI/4)]),plus(cup,[.109*cos((i+1)*PI/4),-.153,.109*sin((i+1)*PI/4)]),.014,hot)
   rod(plus(cup,[.17*cos(i*PI/4),0,.17*sin(i*PI/4)]),plus(cup,[.109*cos((i-1)*PI/4),-.153,.109*sin((i-1)*PI/4)]),.01,gold)
  }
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
  shadowPatch([-31.047,1.015,46.57],.19,.24,'#1c4f4c')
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
    if(c===wine){block(x+s*d*.5,h,z,.021,b,2.035,c);block(x,h,z+1.01*s,d,b,.02,c)}
    else{brassLip.rail(x+s*d*.5,h,z,.021,b,2.035);brassLip.rail(x,h,z+1.01*s,d,b,.02)}
   }
  }
  for(const s of [-1,1])for(const t of [-1,1]){
   block(x+.429*s,.531,z+.962*t,.059,.77,.079,'#55233b')
   for(const h of [.209,.812])block(x+.429*s,h,z+.962*t,.073,.056,.104,gold)
  }
  label(logo(windwonder),1.168,.389,-30.249,.891,z,'Windwonder')
  // Each boxed figure occupies a different window with an individualized silhouette:
  // 0: Emerald Surveyor Bot, 1: Crimson Pagoda Bell Automaton, 2: Cobalt Tripod Observatory Bot.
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
    blade(f(.215*s,.04,.124),f(.14*s,.045,.124),.018,gold)
   }
   hoop((u,v)=>f(u,v+.24,.118),.185,.014,gold,12,.15,PI-.15)
   shadowPatch([-30.41,.461,zz],.075,.11,'#140b1d')
   if(i===0){
    // Emerald Surveyor Bot: plump dome torso, top antenna finial, twin wide eyes, splayed brass feet & right-side key
    lathe(f(-.02,.02),[[.065,.045],[.095,.108,'#2be3b8'],[.155,.118,'#3aedbe'],[.208,.092,gold],[.242,.056,hot],[.265,0,gold]],9)
    rod(f(-.02,.26),f(-.02,.328),.011,hot);jewel(f(-.02,.338),.024,ivory)
    ring(f(-.02,.155),.121,.015,hot,12)
    for(const s of [-1,1]){
     rod(f(-.02+.055*s,.038),f(-.02+.064*s,.112),.013,gold)
     gem(f(-.02+.058*s,.036),.042,.022,.042,hot)
     rod(f(-.02+.105*s,.168),f(-.02+.152*s,.128,.025),.011,gold)
     jewel(f(-.02+.158*s,.124,.028),.022,hot)
     jewel(f(-.02+.042*s,.184,.095),.024,ivory);jewel(f(-.02+.042*s,.184,.114),.011,ink)
    }
    brassKey((u,v,d=0)=>f(.13+u,.22+v,.03+d),.042,-.18)
   }else if(i===1){
    // Crimson Pagoda Bell Automaton: tall stepped red cone bell, golden porthole eye, pointed spire finial & key
    lathe(f(-.02,.02),[[.042,.118,gold],[.065,.112,'#f2433c'],[.135,.094,'#ff5648'],[.152,.102,hot],[.228,.062,'#dd3530'],[.252,.068,gold],[.308,.024,hot],[.342,0,ivory]],9)
    for(const s of [-1,1])gem(f(-.02+.062*s,.036),.032,.024,.034,hot)
    const ph=(u,v,d=0)=>f(-.02+u,.162+v,.088+d)
    hoop(ph,.044,.014,hot,10);hoop((u,v)=>ph(u,v,-.004),.034,.032,ink,10)
    jewel(ph(.006,.008,.01),.015,ivory)
    brassKey((u,v,d=0)=>f(.125+u,.225+v,.035+d),.043,.15)
   }else{
    // Cobalt Tripod Observatory Bot: fluted saucer parasol skirt, 3 spring tripod legs, big twin brass owl goggles
    lathe(f(-.02,.02),[[.115,.134,hot],[.132,.138,'#7b74f0'],[.182,.102,'#9c93ff'],[.218,.048,gold],[.232,0,hot]],10)
    for(let k=0;k<3;k++){
     const a=k*TAU/3+.3,lx=-.02+.082*cos(a),ld=.058*sin(a)
     line(sample(14,t=>f(lx+.012*cos(t*TAU*3),.035+.10*t,ld+.012*sin(t*TAU*3))),.009,gold)
     gem(f(lx,.034,ld),.028,.02,.028,hot)
    }
    for(const s of [-1,1]){
     const g=(u,v,d=0)=>f(-.02+.054*s+u,.268+v,.058+d)
     hoop(g,.046,.042,hot,10);hoop((u,v)=>g(u,v,.006),.031,.03,ivory,8)
     jewel(g(0,0,.014),.013,ink)
    }
    brassKey((u,v,d=0)=>f(.132+u,.24+v,.032+d),.044,-.28)
   }
  }
  // Side escapement serves as the clock medallion viewed from the entrance, framed in an ornate brass bezel plaque.
  const end=dial([x,.592,46.29])
  quad(end(-.38,-.34,-.012),end(.38,-.34,-.012),end(.38,.32,-.012),end(-.38,.32,-.012),'#3a1936',.85,.85,1.05,1.05)
  for(const [a,b] of [[[-.38,-.34],[.38,-.34]],[[.38,-.34],[.38,.32]],[[.38,.32],[-.38,.32]],[[-.38,.32],[-.38,-.34]]]){
   rod(end(a[0],a[1],-.004),end(b[0],b[1],-.004),.014,gold)
  }
  for(const sx of [-1,1])for(const sy of [-1,1])blade(end(.36*sx,.30*sy,.004),end(.25*sx,.20*sy,.004),.024,hot,[0,0,-1])
  hoop(end,.296,.286,jade,20);hoop((a,b)=>end(a,b,.01),.303,.028,hot,20)
  hoop((a,b)=>end(a,b,.006),.336,.024,BR,20)
  for(let i=0;i<12;i++){
   const a=i*PI/6
   jewel(end(...polar(a,.229),.015),.022,hot)
   gem(end(...polar(a,.342),.006),.024,.024,.018,gold)
  }
  for(const a of [1.47,-.5])rod(end(0,0,.016),end(...polar(a,.186),.016),.014,ivory)
  jewel(end(0,0,.024),.034,'#ef164e')
  // Windup Envoy. Antique iron, vermilion lamellar coat, armored pauldrons and lit spring barrel.
  const f=face([-30.51,1.013,46.831])
  foot(f(0,.002),.159,'#306055',1.55)
  const iron='#65526a'
  for(const s of [-1,1]){
   const p=f(.143*s,s===1?.098:.044,s*.041)
   shadowPatch([p[0],1.015,p[2]],.09,.08,'#1b4c49')
   rod(f(.051*s,.206),p,.054,iron,6)
   block(p[0],p[1],p[2],.149,.084,.116,'#ae292c')
   block(p[0]+.054,p[1]-.026,p[2],.049,.031,.123,BR)
   const elbow=f(.205*s,.259+.049*s),hand=f(.275*s,.245+s*.086,.058)
   rod(f(.108*s,.336),elbow,.048,iron,6)
   rod(elbow,hand,.052,wine,6);jewel(hand,.059,iron)
   jewel(f(.117*s,.338,.074),.032,hot)
   // Layered vermilion-and-gold shoulder pauldrons & helmet ear-bolts
   quad(f(.09*s,.385,.085),f(.22*s,.325,.085),f(.22*s,.325,-.085),f(.09*s,.385,-.085),'#e93836',1.1,.8,.65,.95)
   rod(f(.22*s,.325,.085),f(.22*s,.325,-.085),.011,gold)
   jewel(f(.124*s,.456,0),.026,gold)
  }
  lathe(f(0,0),[[.139,.079],[.175,.171,gold],[.319,.127,iron],[.352,.143,hot],[.379,.119,iron],[.487,.1,'#958090'],[.528,.061,iron],[.544,.05,gold],[.601,.033,wine],[.622,0,hot]],8)
  // Helmet crest ridge & visor rim
  blade(f(0,.56,.03),f(0,.67,.03),.032,hot,[1,0,0])
  rod(f(-.09,.512,.118),f(.09,.512,.118),.012,gold)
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
  aura.halo((u,v)=>f(u,v+.256,.205),.22,'#ffb438',.28,12)
  // Enamel crescent and sleeping seed cluster, geared to the Envoy's right hand.
  const g=face([-30.495,1.018,47.476])
  shadowPatch([-30.495,1.015,47.476],.19,.20,'#1b4c49')
  lathe(g(0,0),[[0,.168],[.036,.149,gold],[.063,.059,hot]],10)
  ring(g(0,.032),.174,.018,hot,14)
  for(const s of [-1,1]){
   blade(g(0,.065),g(.206*s,.241),.079,'#e02b51',[0,1,0])
   rod(g(.02*s,.07,.03),g(.19*s,.235,.045),.009,gold)
  }
  line(sample(14,t=>g(.193*cos(t*PI),.239-.149*sin(t*PI),.05)),.014,hot)
  gem(g(0,.156),.077,.071,.121,'#ff9328');blade(g(0,.193),g(.11,.261),.036,hot)
  for(const [du,dv,c] of [[-.07,.165,'#ffb842'],[.072,.17,'#ff6b3d'],[0,.215,ivory]])jewel(g(du,dv,.022),.034,c)
  aura.halo((u,v)=>g(u,v+.18,.07),.24,'#ff9b38',.24,10)
  rod(f(.275,.331,.058),g(-.168,.198,.048),.011)
  key((u,v)=>g(u+.223,.147+v,.018),.036)
  // Brass Turning Tree in planter pot with miniature gear emblem on front face
  const tree=face([-30.592,1.014,47.989])
  shadowPatch([-30.592,1.015,47.989],.15,.15,'#1b4c49')
  lathe(tree(0,0),[[0,.112],[.14,.13,'#bb6339'],[.175,.139,gold],[.179,0,ink]],9)
  escWheel((u,v,d=0)=>tree(u,.092+v,.132+d),.062,10,.2,hot)
  rod(tree(0,.128),tree(.018,.417),.018)
  for(const s of [-1,0,1]){
   const a=s===0?1.85:s===1?.73:2.57,p=tree(.013,.24+(1-Math.abs(s))*.138)
   line(sample(14,t=>plus(p,[.02*sin(TAU*t),.237*cos(t*PI)*sin(a)*.5+.117*sin(a)+.055*sin(TAU*t)*cos(a),.12*(1+cos(t*PI))*cos(a)-.055*sin(TAU*t)*sin(a)])),.013,hot)
   rod(p,plus(p,[.01,.20*sin(a),.17*cos(a)]),.008,ivory)
  }
  // Tiny countertop bench stories: stray brass key, watchmaker's oiler, coiled spring & pocket cog
  {
   shadowPatch([-30.90,1.015,47.20],.12,.09,'#1b4c49')
   const flat=(x0,z0)=>(u,v,d=0)=>[x0+v,1.022+d,z0+u]
   brassKey(flat(-30.90,47.20),.044,.52)
   shadowPatch([-30.95,1.015,47.76],.13,.16,'#1b4c49')
   escWheel(flat(-30.92,47.66),.068,10,.3,gold)
   lathe([-30.97,1.014,47.82],[[0,.042],[.055,.046,gold],[.085,.018,hot],[.13,.007,ivory]],8)
   line(sample(22,t=>[-30.89+.042*cos(t*TAU*3),1.02+.028*t,47.87+.042*sin(t*TAU*3)]),.007,hot)
  }
 }

 // Deep marble cubbies under the launch mechanism. The rear and sides are
 // solid so the painted-on interior shadow still works on the return walk.
 block(-35.136,.55,47.406,.487,.879,8.652,'#3d233e')
 for(const h of [.061,.141,.93,1.005]){
  if(h===1.005||h===.141)brassLip.rail(-35.113,h,47.41,.546,.054,8.706)
  else block(-35.113,h,47.41,.546,.054,8.706,wine)
 }
 for(let j=0;j<8;j++){
  const z=43.646+j*1.074
  block(-34.887,.521,z,.031,.693,1.014,'#251632')
  block(-34.847,.529,z-.524,.104,.746,.097,'#772c50')
  hoop((u,v)=>[-34.781,.583+v,z+u],.504,.033,BR,10,.35,PI-.35)
  jewel([-34.777,.715,z-.529],.039,hot)
  jewel([-34.775,.895,z],.034,gold)
  // Painted recessed shelf contact shadow along each cubby floor
  quad([-34.87,.171,z-.47],[-34.75,.171,z-.47],[-34.75,.171,z+.47],[-34.87,.171,z+.47],ink,.35,.75,.75,.35)
  if(j<=1){
   // Cubbies 0-1: tall glowing glass marble jars sorted by color with cork/brass lids & specular streaks
   const pal=j===0?['#ff4b45','#ffaa34','#2fd8f5','#35d98a','#c46cff']:['#31c8f7','#4be08a','#ffd144','#ff5c8a','#6f83ff']
   for(let i=0;i<5;i++){
    const zz=z+.182*(i-2),c=pal[i],r=.56-.08*(i%2)
    lathe([-34.818,.173,zz],[[0,.071],[.052,.078,gold],[r,.078,c],[r+.045,.072,hot],[r+.075,.052,TIM2]],7)
    for(let k=0;k<4;k++)jewel([-34.765,.245+.095*k,zz+((k%2?1:-1)*.018)],.052,k===2?ivory:c)
    rod([-34.736,.23,zz-.042],[-34.736,r+.145,zz-.042],.007,ivory)
   }
  }else if(j===2){
   // Cubby 2 (below left MARBLE FALLS): stacked miniature curved crimson-and-brass starter track bridges
   for(const s of [-1,1]){
    const cz=z+.23*s
    for(const dh of [0,.12]){
     hoop((u,v)=>[-34.795,.18+dh+v,cz+u],.19,.036,'#c7383b',12,.12,PI-.12)
     hoop((u,v)=>[-34.775,.18+dh+v,cz+u],.198,.014,hot,12,.12,PI-.12)
    }
    orb([-34.775,.21,cz],.048,s<0?TEAL:CORAL,ivory)
   }
  }else if(j===3){
   // Cubby 3 (below right MARBLE FALLS): watchmaker's velvet risers with standing brass wind-up keys & mini bells
   for(let i=0;i<4;i++){
    const zz=z+.21*(i-1.5),bh=.06+.03*(i%2)
    block(-34.805,.173+bh*.5,zz,.11,bh,.16,wine)
    if(i%2===0){
     brassKey((u,v,d=0)=>[-34.765+d,.35+bh+v,zz+u],.042,i===0?-.15:.15)
    }else{
     lathe([-34.79,.175+bh,zz],[[0,.068],[.025,.074,hot],[.135,.042,gold],[.18,.018,hot]],8)
     jewel([-34.79,.365+bh,zz],.024,CORAL)
    }
   }
  }else if(j===4){
   // Cubby 4: row of colorful miniature enamel wind-up capsule bots with eyes & keys
   for(let i=0;i<5;i++){
    const zz=z+.181*(i-2),c=[CORAL,TEAL,'#838aff','#ffc63e','#ef5dff'][i]
    lathe([-34.81,.173,zz],[[0,.062],[.04,.072,gold],[.19,.072,c],[.27,.058,c],[.31,0,hot]],7)
    for(const s of [-1,1])jewel([-34.742,.36,zz+.024*s],.014,ivory)
    brassKey((u,v,d=0)=>[-34.77+d,.42+v,zz+.06+u],.026,.2)
   }
  }else if(j===5){
   // Cubby 5: stacked brass-cornered collector cases & rolled cream/teal clockwork blueprint scrolls
   for(const s of [-1,1]){
    const cz=z+.22*s
    for(let k=0;k<2;k++){
     const h0=.24+.19*k
     block(-34.81,h0,cz,.12,.15,.36,k===0?'#6a2a4c':'#1a6a68')
     block(-34.748,h0+.055,cz,.014,.024,.36,hot)
     jewel([-34.742,h0,cz],.024,gold)
    }
   }
   for(let k=0;k<3;k++)rod([-34.82,.56+.045*k,z-.35],[-34.77,.56+.045*k,z+.35],.022,k===1?TEAL:ivory)
  }else if(j===6){
   // Cubby 6: miniature brass balance scale flanked by coiled mainsprings & marble specimen tubes
   rod([-34.80,.173,z],[-34.80,.58,z],.016,gold)
   rod([-34.79,.54,z-.22],[-34.79,.54,z+.22],.013,hot)
   for(const s of [-1,1]){
    rod([-34.79,.54,z+.20*s],[-34.79,.34,z+.20*s],.007,gold)
    lathe([-34.79,.33,z+.20*s],[[0,.068],[.03,.072,hot],[.035,0,BR2]],8)
    orb([-34.785,.38,z+.20*s],.038,s<0?CORAL:TEAL,ivory)
    line(sample(18,t=>[-34.79+.038*cos(t*TAU*3),.19+.16*t,z+.38*s+.038*sin(t*TAU*3)]),.009,hot)
   }
  }else{
   // Cubby 7: clockwork botany shelf — tiny potted brass gear-sprouts & miniature golden oiler
   for(let i=0;i<3;i++){
    const zz=z+.24*(i-1)
    lathe([-34.80,.173,zz],[[0,.065],[.11,.078,'#c6653d'],[.135,.084,gold]],7)
    rod([-34.80,.28,zz],[-34.80,.48+.05*(i%2),zz],.012,gold)
    escWheel(face([-34.785,.50+.05*(i%2),zz]),.072,8,.4*i,i===1?TEAL:hot)
   }
   lathe([-34.78,.173,z+.38],[[0,.045],[.07,.05,gold],[.11,.02,hot],[.17,.008,ivory]],7)
  }
 }
 label(logo(falls),2.33,2.33*400/1254,-34.676,.835,46.433,'Marble Falls')
 // Bent nameplate with its own raised rim, golden sunburst escapement crest and outlined inscription.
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
  // Golden sunburst escapement crest crowning the CLOCK GARDEN nameplate
  const crest=face([-35.06,3.74,46.357])
  escWheel(crest,.21,12,.15,hot)
  blade(crest(0,.04,.02),crest(0,.36,.02),.095,'#ff6e38',[1,0,0])
  for(const s of [-1,1]){
   blade(crest(.08*s,.03,.02),crest(.32*s,.22,.02),.072,gold,[1,0,0])
   brassKey((u,v,d=0)=>crest(.52*s+u,-.03+v,d),.062,.35*s)
  }
  jewel(crest(0,.05,.045),.055,ivory)
 }
 // Pocket gardens at the ends of the run and the foot of the seed clock.
 for(const [x,h,z,r] of [[-35.089,1.034,43.514,.902],[-35.144,1.034,48.039,.363],[-35.13,1.034,51.235,.411],[-31.728,.941,51.476,.671],[-34.361,.941,51.578,.657]]){
  const north=z>51.4
  if(north){
   shadowPatch([x,.014,z-.06],.48,.28,'#4e2136')
   block(x,.48,z,.791,.914,.395,'#813e56')
   block(x,.889,z,.814,.075,.411,BR)
   block(x,.09,z,.816,.055,.412,BR2)
  }
  for(let i=0;i<19;i++){
   const a=i*2.4,b=r*(.56+.491*sin(i*2.17)),height=r*(.751+.692*cos(i*6.023))
   const p=[x,h,z],q=plus(p,[(north?.58:.296)*b*cos(a),height,(north?.308:.602)*b*sin(a)])
   blade(p,q,r*.137,['#a1cf35','#15bd77','#dfea44','#7360cc','#db399b','#59c95b'][i%6],north?[0,0,-1]:[1,0,0])
   if(i%6===0){
    jewel(q,.068*r,'#ffc65b')
    escWheel(north?dial(q):face(q),.11*r,8,i,hot)
   }
  }
 }
 // A miniature Turning Tree tucked in front of the lift frame.
 {
  const f=face([-34.931,1.036,50.355])
  shadowPatch([-34.931,1.035,50.355],.14,.14,'#281430')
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
 // punched gears, painted contact shadows and the warm kick around the lacquer counter.
 {
  const nx=16,nz=22,sx=9.09/nx,sz=12.602/nz
  const fx0=-35.293,fz0=39.201,uRep=2.2725,vRep=2.2913
  function light(x,z){
   const pool=(u,v,w,d)=>Math.exp(-((x-u)**2/w+(z-v)**2/d))
   const a=Math.atan2(x+32.88,z-44.432),r=Math.hypot(x+32.88,z-44.432)
   return .34+.84*pool(-33,44.6,3.75,8)+.76*pool(-29.88,42.5,2.94,6)+.47*pool(-31,49,7,6)
      +.78*pool(-30.09,47.44,.267,1.8)+.62*pool(-33.68,40.5,1.9,.31)
      +.48*pool(-34.16,46.47,.17,4.16)+.38*pool(-31.66,43.37,6,.34)
      +.14*sin(6*a+r*.82)*Math.max(0,1-r*.28)+.08*cos(x*8-z*3)
  }
  // M07 rose terrazzo: isolate only the 16x22 floor tile quads with world-scale UVs (1 repeat = 4x4 pitches)
  // and neutral white/warm vertex modulation so the sRGB base map carries the #d17969 rose pigment without double-tinting.
  const fxyz=[],frgb=[],fuv=[],fcol=new T.Color()
  const fpt=([px,h,pz],c,l)=>{
   fxyz.push(px,Y(h),-pz)
   fuv.push((px-fx0)/uRep,(pz-fz0)/vRep)
   fcol.set(c).multiplyScalar(l).toArray(frgb,frgb.length)
  }
  const fquad=(a,b,c,d,t,i,j,k,l)=>{
   fpt(a,t,i);fpt(b,t,j);fpt(c,t,k)
   fpt(a,t,i);fpt(c,t,k);fpt(d,t,l)
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const x=fx0+i*sx,z=fz0+j*sz
   const k=.982+.069*cos(i*671+j*32)
   fquad([x,.005,z],[x+sx-.008,.005,z],[x+sx-.008,.005,z+sz-.008],[x,.005,z+sz-.008],
     (i+j)%3===1?'#fff8f5':'#ffffff',k*light(x,z),.93*k*light(x+sx,z),k*light(x+sx,z+sz),1.03*k*light(x,z+sz))
  }
  const fg=new T.BufferGeometry()
  fg.setAttribute('position',new T.Float32BufferAttribute(fxyz,3))
  fg.setAttribute('color',new T.Float32BufferAttribute(frgb,3))
  fg.setAttribute('uv',new T.Float32BufferAttribute(fuv,2))
  fg.computeVertexNormals()
  const fmMat=new T.MeshStandardMaterial({
   color:'#d2d2d2',
   map:loadTex(m07BaseUrl,T.SRGBColorSpace,T.RepeatWrapping,T.RepeatWrapping),
   roughnessMap:loadTex(m07RoughUrl,T.NoColorSpace,T.RepeatWrapping,T.RepeatWrapping),
   normalMap:loadTex(m07NormUrl,T.NoColorSpace,T.RepeatWrapping,T.RepeatWrapping),
   normalScale:new T.Vector2(.45,.45),
   emissive:'#ffffff',emissiveIntensity:.56,
   roughness:1,metalness:0,vertexColors:true
  })
  fmMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
  fmMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
  const fm=new T.Mesh(fg,fmMat)
  fm.name='Clock Garden · roseTerrazzo'
  ctx.group('clock1').add(fm)
  block(-30.75,.001,45.5,9.106,.004,12.61,'#823951')
  for(const [x,z,r,t] of [[-32.95,44.4,1.55,12],[-31.2,42.21,1.01,10],[-30.2,44.7,.74,8]]){
   const f=(u,v)=>[x+u,.01,z+v*.76+u*.18]
   hoop(f,r,.063,'#e79b6b',30)
   for(let i=0;i<t;i++){
    const a=i*TAU/t,p=(a,b)=>f(...polar(a,r*b))
    quad(p(a-.12,.81),p(a+.081,.81),p(a+.008,.23),p(a-.108,.24),'#f6c388',.71,.8,1.22,.92)
    quad(p(a-.088,1),p(a+.068,1),p(a+.078,1.137),p(a-.09,1.137),'#efa963',.9,1.22,.85,.8)
   }
  }
  // Painted contact shadow grounding the full length of the West Marble Falls counter
  quad([-34.86,.013,43.06],[-34.56,.013,43.06],[-34.56,.013,51.76],[-34.86,.013,51.76],'#3b1c30',.45,1,1,.45)
  // Windwonder counter grounded contact mat + warm amber kick glow along both East & South bases
  block(-30.75,.014,47.32,1.154,.005,2.211,'#622f46')
  block(-30.243,.019,47.32,.182,.006,1.902,'#ffb051')
  block(-30.75,.019,46.27,.86,.006,.16,'#ffb051')
  aura.halo((u,v)=>[-30.16+u*.55,.024,47.32+v*1.15],1.0,'#ffae42',.22,14)
  aura.halo((u,v)=>[-30.75+u*.62,.024,46.18+v*.42],1.0,'#ffae42',.18,12)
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
 // Gilded leaf & brass horology vault. Keep the roof geometry with lid1 for plan cuts.
 {
  group('lid1')
  const roof=foundry(),lidGlow=glow()
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const x=-33.88+3.13*i,z=40.667+j*3.185
   const p=[x,4.562,z]
   for(let k=0;k<8;k++){
    const edge=a=>{
     const u=cos(a),v=sin(a),r=1/Math.max(Math.abs(u),Math.abs(v))
     return [x+1.568*r*u,4.287+.227*Math.abs(cos(a*2)),z+1.594*r*v]
    }
    const a=k*PI/4,q=edge(a),b=edge(a+PI/4)
    // Rich emerald-teal vaulted coffer panels
    roof.tri(p,q,b,k%2?'#134e57':'#0f313d',1.02,.32,.66)
    // Deepened layered brass horology vault ribs (bronze shadow + gilded brass ridge)
    const rib=[0,.54,.84,1].map(t=>plus(mix(p,q,t),[0,-.21*t**5,0]))
    roof.line(rib,.057,'#5d2c1b')
    roof.line(rib.map(v=>plus(v,[0,-.041,0])),.027,k%2?gold:BR)
    roof.rod(q,rib[3],.04,BR2)
    roof.rod(q,b,.054,'#6d341c')
    roof.rod(plus(q,[0,-.025,0]),plus(b,[0,-.025,0]),.034,gold)
    // Backlit glowing stained-glass petal skylight wedges + dark brass muntins
    const s=(ang,rr,h)=>[x+rr*cos(ang),h,z+rr*sin(ang)]
    roof.tri([x,4.525,z],s(a,.82,4.505),s(a+PI/4,.82,4.505),k%2?'#ffa74c':'#be7138',.89,.49,.49)
    roof.blade(s(a,.021,4.409),s(a,.805,4.505),.173,k%2?'#eaaa55':'#b6662a',[0,-1,0])
    roof.rod(s(a+.39,.05,4.389),s(a+.39,.786,4.497),.022,BR2)
    roof.gem(s(a,.84,4.47),.045,.045,.045,hot)
   }
   // Ornate double brass skylight bezel & central ceiling rosette boss
   roof.hoop((u,v)=>[x+u,4.494,z+v],.88,.045,BR2,16)
   roof.hoop((u,v)=>[x+u,4.482,z+v],.839,.054,hot,16)
   roof.hoop((u,v)=>[x+u,4.385,z+v],.16,.12,gold,10)
   roof.gem([x,4.365,z],.095,.07,.095,ivory)
   // Corner gear-rosette bosses where vault ribs meet
   for(const sx of [-1,1])for(const sz of [-1,1]){
    roof.hoop((u,v)=>[x+1.568*sx+u,4.27,z+1.594*sz+v],.15,.08,gold,10)
   }
   // Soft warm golden skylight halo beneath each petal skylight
   lidGlow.halo((u,v)=>[x+u,4.36,z+v],1.02,'#ffc762',.105,14)
  }
  // Gentle feathered skylight sunbeam curtains angling softly down into the upper hall (clear of tracks)
  for(const [x,z] of [[-33.88,43.85],[-33.88,47.04],[-30.75,43.85]]){
   lidGlow.shaft([x-.55,4.38,z-.45],[x+.55,4.38,z+.45],[x-.95,2.75,z-.75],[x+.35,2.75,z+.35],'#ffd278',.11)
  }
  // Coiled emerald-and-brass clockspring volute scroll tucked under the upper-left ceiling vault (well above tracks)
  {
   const v0=face([-32.58,3.96,39.58])
   const spiral=sample(34,t=>{
    const ang=t*TAU*2.15,rr=.05+.29*(1-t)
    return v0(rr*cos(ang),rr*sin(ang),0)
   })
   roof.line(spiral,.036,'#198b78',6)
   roof.line(sample(34,t=>{
    const ang=t*TAU*2.15,rr=.05+.322*(1-t)
    return v0(rr*cos(ang),rr*sin(ang),.012)
   }),.018,hot,4)
   for(let i=0;i<10;i++){
    const t=i/10,ang=t*TAU*2.15,rr=.05+.29*(1-t)
    roof.rod(v0(rr*cos(ang),rr*sin(ang),-.038),v0(rr*cos(ang),rr*sin(ang),.038),.012,gold)
   }
   roof.rod([-32.58,4.38,39.58],v0(.28,.12,0),.02,gold)
  }
  roof.finish('lid1')
  lidGlow.finish('lid1')
  group('clock1')
  for(const [x,z] of [[-32.757,42.52],[-34.287,49.12],[-29.43,48.995],[-33.927,45.871]]){
   for(const s of [-1,0,1]){
    const p=[x+.112*s,3.949+.245*Math.abs(s),z+.246*s]
    rod([x,4.551,z],p,.013,gold)
    lathe(p,[[-.182,.015],[-.048,.133,'#ff60ae'],[.064,.141,'#ff3493',1.57],[.141,.061,'#c63389'],[.174,0,hot]],7)
    ring(plus(p,[0,.01,0]),.152,.018,hot,10);ring(plus(p,[0,.145,0]),.074,.02,gold,8)
    jewel(plus(p,[0,-.189,0]),.047,hot)
    jewel(plus(p,[.12,.01,0]),.026,ivory)
    aura.halo(face(plus(p,[.08,.01,0])),.38,'#ff6ab8',.22,12)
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
 brassLip.finish()
 aura.finish('clock1')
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

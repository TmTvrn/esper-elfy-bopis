// Shared drawing helpers of the Clock Garden: enamel and brass solids, additive glows, gear shadows and the marble paths.
import * as T from 'three'
import m07LipBaseUrl from '../../../assets/materials/clock-garden/m07-brass-lip-base-512x64.webp?inline'
import m07LipRoughUrl from '../../../assets/materials/clock-garden/m07-brass-lip-roughness-512x64.webp?inline'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {mixPoints} from '../../core/points.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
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
  const at=(u,v,h)=>vec(mixPoints(p,q,u)).addScaledVector(s,v*w).addScaledVector(f,h*w).toArray()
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
  const tMid=mixPoints(topA,topB,.5),bMid=mixPoints(botA,botB,.5)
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
export const marbleRuns=[]
export function clockGardenKit(){
 const {put,box,beam,sign,group}=ctx
 group('clock1')
 const texLoader=new T.TextureLoader()
 const loadTex=(url,colorSpace,wrapS,wrapT)=>{
  const t=texLoader.load(url,requestRedraw)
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
 const metal=foundry(),aura=glow()
 const {tri,quad,lathe,line,rod,blade,gem,block,foot,hoop,face,dial,key,marble:orb,bloom,wheel,escWheel,archPanel,brassKey,shadowPatch}=metal
 const CX=-33.6,CZ=40.5,WX=-35.16,NZ=51.5
 const jewel=(p,r,c)=>gem(p,r,r,r,c)
 const ring=(p,r,w,c,n=12)=>hoop((u,v)=>plus(p,[u,0,v]),r,w,c,n)

 // ====================================================================================================================
 // MID-DISTANCE & BACKGROUND WALL HOROLOGY (strictly flush against walls, well behind marble tracks & automata)
 // ====================================================================================================================

 // Continuous brass guard bands with a dark return edge, cherry bed and ties.
 function run(pts,{spacing=.95,balls=[],bank=0,hang=false}={}){
  marbleRuns.push(pts) // motion/land-machines.mjs rolls marbles along these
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
   const r=bridge&&u<.58?.29:.17
   orb(plus(p,[0,r,0]),r,c,s)
  }
 }
 return {put,box,beam,sign,group,texLoader,loadTex,brassLip,TOP,metal,aura,tri,quad,lathe,line,rod,blade,gem,block,foot,hoop,face,dial,key,orb,bloom,wheel,escWheel,archPanel,brassKey,shadowPatch,CX,CZ,WX,NZ,jewel,ring,run,FL,PI,BR,BR2,TIM,TIM2,PLUM,PLUM2,TEAL,CORAL,CREAM,AMB,GLASS,Y,add,vec,qOrient,disc,TAU,ink,gold,hot,ivory,wine,jade,plus,polar,sample,foundry,glow,gearMat,gearLight,plane,shadow,marbleRuns}
}

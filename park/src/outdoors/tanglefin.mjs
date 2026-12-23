// Back-of-house overhaul seat: tanglefin. Called once from boh.mjs before ctx.finish().
// The Tanglefin is the store's freight carrier (Critter ref 178): a riveted green hull, a spired cabin, a paddle
// wheel, orange eye stalks, a mass of pink front tentacles and an original alien lookout riding on top.
// Three poses share one hull builder: hover-unload over the apron, water-landed in the freight basin, and a
// distant approach from the west. Coordinates are x, height, north (plan metres); the hull is built in a local
// frame (x forward to the bow, y up, z to port) and carried into the world by a pose transform.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from '../core/scene-context.mjs'
import {ANCHOR} from '../build-steps.mjs'
import {tanglefinBand} from './painted-finishes.mjs'
import {randomAt} from '../core/random.mjs'
import {smoothstep} from '../core/math.mjs'

// 60 / 30 / 10: green and teal hull, pink tentacles and sacs, amber light and orange eyes.
const K={hull:'#137061',hullD:'#103e48',hullL:'#48a882',keel:'#132b3a',brass:'#ffc046',brassL:'#ffe07a',brassD:'#bb6925',copper:'#c96832',iron:'#2a2c3d',
 pink:'#ff8fa8',pink2:'#f2708f',pink3:'#ffb4a6',coral:'#ff6b7d',lilac:'#cf8fd0',lilac2:'#a77fd6',orange:'#ff8a3a',orangeD:'#d9622b',
 cream:'#fbe6d3',amber:'#ffb845',glow:'#ffe3a1',dark:'#2a1426',maw:'#40142a',sac:'#f6d3b6',fin:'#5db596',finD:'#2f7a68',tealB:'#66e0bf',
 steam:'#efe5ea',wood:'#b8905c',woodD:'#8a6a42'}


const q_=(rx=0,ry=0,rz=0)=>new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'XYZ'))
const faceQ=n=>new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(n[0],n[1],-n[2]).normalize())

// ---- one merged, vertex-coloured mesh per pose for every tentacle and stalk ---------------------
const mesher=()=>({pos:[],col:[],idx:[],n:0})
function addTube(M,pts,rfn,cfn,{seg=8,flat=1,step=.7}={}){
 const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal')
 const N=Math.max(8,Math.ceil(curve.getLength()/step)),base=M.n
 let nrm=null
 for(let i=0;i<=N;i++){
   const s=i/N,p=curve.getPointAt(s),t=curve.getTangentAt(s)
   if(!nrm){const ref=Math.abs(t.y)>.92?new T.Vector3(1,0,0):new T.Vector3(0,1,0);nrm=ref.sub(t.clone().multiplyScalar(ref.dot(t))).normalize()}
   else nrm=nrm.sub(t.clone().multiplyScalar(nrm.dot(t))).normalize()
   const b=new T.Vector3().crossVectors(t,nrm),r=rfn(s),c=cfn(s)
   for(let k=0;k<seg;k++){
     const a=k/seg*tau,o=nrm.clone().multiplyScalar(cos(a)*r*flat).addScaledVector(b,sin(a)*r)
     M.pos.push(p.x+o.x,p.y+o.y,p.z+o.z);const h=.87+.26*o.y/r;M.col.push(c.r*h,c.g*h,c.b*h)
   }
 }
 for(let i=0;i<N;i++)for(let k=0;k<seg;k++){
   const a=base+i*seg+k,b=base+i*seg+(k+1)%seg,c=base+(i+1)*seg+k,d=base+(i+1)*seg+(k+1)%seg
   M.idx.push(a,c,b,b,c,d)
 }
 const tip=curve.getPointAt(1),tc=cfn(1),ti=base+(N+1)*seg
 M.pos.push(tip.x,tip.y,tip.z);M.col.push(tc.r,tc.g,tc.b)
 for(let k=0;k<seg;k++)M.idx.push(base+N*seg+k,ti,base+N*seg+(k+1)%seg)
 M.n=ti+1
}
const ramp=(a,b,p=1.6)=>{const A=new T.Color(a),B=new T.Color(b);return s=>A.clone().lerp(B,Math.pow(s,p))}
const taper=(r,k=.8)=>s=>r*Math.pow(1-s,k)+.05
const wormMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide,emissive:'#10282a'})
// A tentacle tube with a small lit bulb at the tip: reads as a sucker pad by day and a glow-tip at night.
function limb(M,pts,rfn,cfn,opt,bulb=.22){
 addTube(M,pts,rfn,cfn,opt)
 const t=pts[pts.length-1];if(bulb)ctx.put('round',t[0],t[1],t[2],bulb,bulb,bulb,'#ffb0c8',0,0,0,true)
}
function flush(P){
 const g=new T.BufferGeometry(),M=P.M
 g.setAttribute('position',new T.Float32BufferAttribute(M.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(M.col,3))
 g.setIndex(M.idx);g.computeVertexNormals()
 const m=new T.Mesh(g,wormMat);m.name='tentacles';ctx.group(P.name).add(m)
}

const rimMat=new T.MeshBasicMaterial({vertexColors:true})
function nightRim(P,n){
 const M=mesher(),c=new T.Color('#ffe9ae')
 // the fin rims plus one painted line along each side of the belly
 const belly=[-1,1].map(side=>Array.from({length:19},(_,i)=>{const x=-11+i;const q=surf(x,-2.9,side);return q&&[x+q.n[0]*.2,-2.9+q.n[1]*.2,q.z+q.n[2]*.2]}).filter(Boolean))
 for(const r of P.rims)addTube(M,r.map(P.W),()=>.46,()=>c,{seg:5,step:.9})
 for(const r of belly)addTube(M,r.map(P.W),()=>.2,()=>c,{seg:5,step:.9})
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(M.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(M.col.map((v,i)=>c.toArray()[i%3]),3)) // flat, no tube shading
 g.setIndex(M.idx);const m=new T.Mesh(g,rimMat);m.name='finRim';n.add(m)
}

// ---- a pose: local hull frame -> world ---------------------------------------------------------
function pose(name,o,yaw,pitch=0,roll=0){
 const q=q_(0,yaw,0).multiply(q_(0,0,pitch)).multiply(q_(roll,0,0)),O=V(...o)
 const W=l=>{const v=new T.Vector3(l[0],l[1],-l[2]).applyQuaternion(q).add(O);return [v.x,v.y,-v.z]}
 const Wd=l=>{const v=new T.Vector3(l[0],l[1],-l[2]).applyQuaternion(q);return [v.x,v.y,-v.z]}
 const P={name,o,yaw,q,W,Wd,M:mesher(),rims:[],
  put(kind,l,s,c,rot,lit=false){
    const q2=rot?.isQuaternion?rot:q_(...(rot||[0,0,0])),w=W(l)
    ctx.put(kind,w[0],w[1],w[2],s[0],s[1],s[2],c,q.clone().multiply(q2),0,0,lit)
  },
  beam(a,b,r,c,lit=false){ctx.beam(W(a),W(b),r,c,lit)},
  tube(pts,rfn,cfn,opt){addTube(P.M,pts.map(W),rfn,cfn,opt)}}
 ctx.group(name)
 return P
}

// ---- hull geometry in the local frame ---------------------------------------------------------
const HE=[{c:[-3.5,.4,0],r:[10.2,5.3,6.4]},{c:[2.5,-.4,0],r:[8.2,4.4,5.2]}]
function surf(x,y,side=1){
 let best=null
 for(const {c,r} of HE){
   const a=(x-c[0])/r[0],b=(y-c[1])/r[1],k=1-a*a-b*b
   if(k<=0)continue
   const z=r[2]*Math.sqrt(k)
   if(!best||z>best.z)best={z,n:[(x-c[0])/r[0]**2,(y-c[1])/r[1]**2,z/r[2]**2]}
 }
 if(!best)return null
 const l=Math.hypot(...best.n)
 return {z:best.z*side,n:[best.n[0]/l,best.n[1]/l,side*best.n[2]/l]}
}
function top(x,z=0){
 let y=-9
 for(const {c,r} of HE){const a=(x-c[0])/r[0],b=z/r[2],k=1-a*a-b*b;if(k>0)y=Math.max(y,c[1]+r[1]*Math.sqrt(k))}
 return y
}
// Lightweight ruled surfaces for enamel, rolled brass edges and fins. The
// new surfaces share the vertex-coloured draw with the feelers.
function sheet(P,n,m,vertex,closed=false){
 const M=P.M,base=M.n,stride=closed?n:n+1
 for(let j=0;j<=m;j++)for(let i=0;i<stride;i++){
   const [p,c]=vertex(i/n,j/m,j),[x,y,z]=P.W(p),t=c.isColor?c:new T.Color(c)
   M.pos.push(x,y,-z);M.col.push(t.r,t.g,t.b);M.n++
   if(j&&i<n){
     const a=base+stride*(j-1)+i,b=base+stride*(j-1)+(i+1)%stride
     M.idx.push(a,b,a+stride,b,b+stride,a+stride)
   }
 }
}
function enamel(P,[x,y,z],[rx,ry,rz],shade,base,high,n=24){
 const low=ramp(shade,base,.86),sky=ramp(base,high,1.6)
 sheet(P,n,12,(u,v)=>{
   const a=tau*u,b=(v-.5)*Math.PI,h=sin(b)
   return [[x+rx*cos(a)*cos(b),y+ry*h,z+rz*sin(a)*cos(b)],h<0?low(1+h):sky(h)]
 },true)
}
// Sweep a rolled hoop over the two intersecting lobes. The tapered sidewalls
// follow the actual hull at each station, including the join below the bow.
function harness(P,x,width,brass){
 const profile=[[-.62,-.08,K.keel],[-.58,.12,K.brassD],[-.42,.25,K.brass],[.4,.26,'#ffd663'],[.58,.12,K.brassD],[.62,-.08,K.keel]]
 const edge=(x,a,d)=>{
   let r=0
   for(const {c,r:[rx,ry,rz]} of HE){
     const f=(x-c[0])/rx,A=(sin(a)/ry)**2+(cos(a)/rz)**2,B=sin(a)*c[1]/ry**2
     const D=B*B+A*(1-f*f-(c[1]/ry)**2)
     if(D>0)r=Math.max(r,(B+Math.sqrt(D))/A)
   }
   return [x,(r+d)*sin(a),(r+d)*cos(a)]
 }
 sheet(P,28,5,(u,v,j)=>{
   const [dx,d,c]=profile[j]
   return [edge(x+dx*width,tau*u,d),brass?c:j===2||j===3?'#42b09c':'#10424a']
 },true)
 if(brass)for(let i=0;i<16;i++){
   const a=(i+.25)*tau/16,q=faceQ([0,sin(a),cos(a)])
   P.put('post',edge(x,a,.25),[.36,.15,.36],'#9e4b1c',q)
   P.put('post',edge(x,a,.37),[.26,.17,.26],'#ffd764',q)
 }else for(let i=0;i<12;i++){
   const a=(i+.5)*tau/12,q=faceQ([0,sin(a),cos(a)])
   P.put('post',edge(x,a,.24),[.22,.12,.22],'#16545a',q)
   P.put('post',edge(x,a,.32),[.15,.11,.15],K.tealB,q)
 }
}
// Longitudinal riveted brass chine strakes linking the main hoops along both hull flanks.
function strakes(P){
 for(const side of [-1,1]){
   const prof=[[-.24,-.04,K.keel],[-.16,.11,K.brassD],[0,.19,K.brassL],[.16,.11,K.brassD],[.24,-.04,K.keel]]
   const pts=[]
   for(let i=0;i<=20;i++){
     const u=i/20,x=-11.2+u*19.2,y=-1.28+.18*sin(u*Math.PI)-.32*u
     const s=surf(x,y,side);if(s)pts.push([x,y,s])
   }
   if(pts.length>3){
     sheet(P,pts.length-1,4,(u,v,j)=>{
       const idx=Math.min(pts.length-1,Math.round(u*(pts.length-1))),[x,y,s]=pts[idx],[dy,d,c]=prof[j]
       return [[x+s.n[0]*d,y+dy+s.n[1]*d,s.z+s.n[2]*d],c]
     })
     for(const idx of [2,6,10,14,18]){
       const [x,y,s]=pts[Math.min(pts.length-1,idx)],q=faceQ(s.n)
       P.put('post',[x+s.n[0]*.2,y+s.n[1]*.2,s.z+s.n[2]*.2],[.22,.12,.22],K.brassD,q)
       P.put('post',[x+s.n[0]*.28,y+s.n[1]*.28,s.z+s.n[2]*.28],[.15,.1,.15],K.brassL,q)
     }
   }
 }
}
function port(P,x,y,side,r,core=true){
 const s=surf(x,y,side);if(!s)return
 const at=d=>[x+s.n[0]*d,y+s.n[1]*d,s.z+s.n[2]*d]
 const n=core?[s.n[0]-.24,s.n[1]*.55,s.n[2]]:s.n,nq=faceQ(n)
 const disk=(d,k,w,col,lit=false)=>P.put('post',at(d),[k*r,w,k*r],col,nq,lit)
 if(!core){
   disk(.06,1.38,.28,'#162a3a');disk(.14,1.22,.28,K.brassD)
   disk(.26,.82,.14,'#ffbe3b',true);disk(.31,.46,.08,'#fff0a0',true)
   return
 }
 disk(.13,1.26,.94,'#162a3a')
 disk(.54,1.20,.56,'#ad5923');disk(.76,1.10,.34,K.brass)
 disk(.915,.88,.13,'#9e4b1a');disk(.98,.79,.09,'#ffb525',true)
 disk(1.03,.58,.06,'#ffec8c',true)
 // Specular glass crescent glint + 8 brass bezel rivets around the porthole rim
 const glint=new T.Vector3(-.22*r,0,side*.24*r).applyQuaternion(nq),g0=at(1.055)
 P.put('round',[g0[0]+glint.x,g0[1]+glint.y,g0[2]-glint.z],[.2*r,.13*r,.13*r],'#fffbe0',nq,true)
 for(let i=0;i<8;i++){
   const a=(i+.5)*tau/8,rv=new T.Vector3(cos(a)*1.08*r,0,sin(a)*1.08*r).applyQuaternion(nq),b0=at(.89)
   P.put('post',[b0[0]+rv.x,b0[1]+rv.y,b0[2]-rv.z],[.11*r,.12*r,.11*r],K.brassL,nq)
 }
 // Sculpted curving brass-and-copper eyebrow visor hood overhanging the glass
 const hoodPts=(t,d,k)=>{
   const ang=t*Math.PI*.52,v=new T.Vector3(sin(ang)*k*r,0,side*cos(ang)*k*r).applyQuaternion(nq),b0=at(d)
   return [b0[0]+v.x,b0[1]+v.y,b0[2]-v.z]
 }
 const hProf=[[.52,1.18,'#153d47'],[.88,1.27,'#9e4d20'],[1.24,1.25,K.brass],[1.32,1.12,K.brassL],[1.16,1.02,'#7c391b'],[.82,1.04,'#2b1e2c']]
 sheet(P,10,5,(u,v,j)=>{
   const t=u*2-1,arch=1-.18*t*t,[d,k,c]=hProf[j]
   return [hoodPts(t,.52+(d-.52)*arch,k),c]
 })
 for(const k of [-1,1])P.put('round',hoodPts(k*.86,.94,1.16),[.14*r,.14*r,.14*r],K.iron)
}
function flipper(P,side,droop){
 const tip=(u,v)=>{
   const bend=sin(v*Math.PI),w=(5.6+2.2*bend)*(1-v**2.3)+.25
   return [-2.3-3*v+u*w,-2.24+droop*v*6+.63*bend+.34*(1-u*u)*(1-v)+(droop<0?3.3*v*v:0),side*(4.05+10.8*v)]
 }
 const underside=ramp('#1a6a55','#5fd68a'),top=ramp('#146052','#7ae89a')
 for(const k of [-1,1])sheet(P,12,10,(t,v)=>{
   const u=t*2-1,p=tip(u,v)
   p[1]+=k*.22*(1-u*u)*(1-v)
   return [p,(k<0?underside:top)(Math.max(0,1-Math.abs(u)**4-v**6))]
 })
 for(let i=-4;i<=4;i++){
   const ptsB=Array.from({length:7},(_,j)=>{
     const p=tip(i/4,j/6)
     p[1]-=.2*(1-(i/4)**2)*(1-j/6)
     return p
   })
   P.tube(ptsB,s=>(Math.abs(i)===4?.24:.13)*(1-.78*s),Math.abs(i)===4?ramp('#ab5336','#ffd76d'):ramp('#135043','#2f9d68'),{seg:5,step:1.15})
   if(i%2===0){
     const ptsT=Array.from({length:7},(_,j)=>{
       const p=tip(i/4,j/6)
       p[1]+=.21*(1-(i/4)**2)*(1-j/6)
       return p
     })
     P.tube(ptsT,s=>(Math.abs(i)===4?.16:.11)*(1-.75*s),Math.abs(i)===4?ramp('#b96034','#ffe680'):ramp('#137678','#9df7c6'),{seg:5,step:1.25})
   }
 }
 // Narrow painted rim round the whole fin, leading edge to tip to trailing edge.
 const rim=Array.from({length:25},(_,j)=>{const t=j/12-1;return tip(t<0?-1:1,1-Math.abs(t))})
 P.tube(rim,()=>.38,()=>new T.Color('#fff3c4'),{seg:6,step:.7})
 P.rims.push(rim)
 // Armored brass-trimmed shoulder cuff where the flipper sockets into the hull
 const sh=[-2.3,-2.24,side*4.15],sq=q_(side*Math.PI/2,0,0)
 P.put('post',sh,[2.2,.9,1.25],K.hullD,sq)
 P.put('band',[-2.3,-2.24,side*4.42],[1.95,1.12,24],K.brass,[0,0,0])
 for(const dx of [-1.4,0,1.4])P.put('round',[-2.3+dx,-1.72,side*4.36],[.18,.18,.18],K.brassL)
}
// The paddle shaft sits diagonally across the stern so both the slipway
// and the apron see through its spokes. All dimensions refer to that shaft.
function paddle(P){
 const a=-.85,R=3.56,Ri=1.92,angle=q_(0,a,0)
 const loc=(x,y,z)=>[-11.7+x*cos(a)-z*sin(a),8.25+y,1.85+x*sin(a)+z*cos(a)]
 const spoke=(t,r,z)=>loc(cos(t)*r,sin(t)*r,z)
 const axle=angle.clone().multiply(q_(Math.PI/2))
 for(const side of [-1,1]){
   const z=side*1.18
   sheet(P,32,4,(u,v,j)=>{
     const [r,d,c]=[[R-.29,-.13,'#9d3f23'],[R,-.13,'#ed8022'],[R+.07,.1,'#ffb325'],[R-.26,.14,'#ff7922'],[R-.29,-.13,'#a23d1d']][j]
     return [spoke(tau*u,r,z+side*d),c]
   },true)
   // Inner concentric brass stiffening ring linking the 10 spokes
   sheet(P,24,3,(u,v,j)=>{
     const [r,d,c]=[[Ri-.14,-.09,K.brassD],[Ri+.08,-.06,K.brass],[Ri+.08,.09,K.brassL],[Ri-.14,.09,K.brassD]][j]
     return [spoke(tau*u,r,z+side*d),c]
   },true)
   for(let i=0;i<10;i++){
     const t=(i+.15)*tau/10
     P.beam(spoke(t-.27,.7,z),spoke(t,3.4,z),.125,'#f9972b')
     P.put('round',spoke(t,R-.12,z+side*.16),[.18,.18,.18],K.brassL)
     P.put('round',spoke(t-.14,Ri,z+side*.12),[.14,.14,.14],K.brassL)
     if(side<0){
       const q=angle.clone().multiply(q_(0,0,t-.32))
       P.put('box',spoke(t,2.85,0),[1.25,.25,2.26],'#126563',q)
       P.put('box',spoke(t+.04,2.45,0),[.22,.32,2.22],'#103744',q)
       P.put('box',spoke(t-.055,3.34,0),[.32,.38,2.32],'#52d8b8',q)
       for(const s2 of [-1,1])P.put('box',spoke(t-.02,3.04,s2*1.04),[.42,.36,.18],K.brass,q)
     }
   }
   for(const d of [-1,1]){
     const foot=loc(d*1.95,0,side*1.7)
     foot[0]=Math.max(-12.3,foot[0])
     foot[2]=Math.min(foot[2],surf(foot[0],.4).z*.81)
     foot[1]=top(foot[0],foot[2])-.1
     P.beam(loc(0,0,side*1.68),foot,.29,K.iron)
     P.put('post',foot,[.49,.55,.49],K.brassD)
     P.put('post',[foot[0],foot[1]+.24,foot[2]],[.34,.14,.34],K.brass)
   }
   // Horizontal A-frame cross-tie brace
   P.beam(loc(-1.05,-1.65,side*1.68),loc(1.05,-1.65,side*1.68),.14,K.brassD)
   P.put('post',loc(0,0,1.45*side),[.9,.65,.9],K.brassD,axle)
   P.put('post',loc(0,0,1.81*side),[.72,.21,.72],K.brass,axle)
   P.put('post',loc(0,0,2*side),[.28,.38,.28],K.iron,axle)
   for(let i=0;i<4;i++){
     const b=i*Math.PI/2+.4
     P.put('round',spoke(b,.52,1.92*side),[.11,.11,.11],K.brassL)
   }
 }
 P.put('post',loc(0,0,0),[.51,3.35,.51],K.brass,axle)
}
function bridge(P,X,y){
 // Two rails around the bridge, with a ladder down the port side and brass cleats.
 for(let i=0;i<14;i++){
   const t=i/14*tau,at=(a,h)=>[X+3.62*cos(a),y+h,3.62*sin(a)]
   P.beam(at(t,0),at(t,1.02),.07,K.brassD)
   for(const h of [.4,1])P.beam(at(t,h),at(t+tau/14,h),.065,K.brass)
   if(i%3===0)P.put('round',at(t,1.08),[.11,.11,.11],K.brassL)
 }
 for(const dx of [-.36,.36])P.beam([X+dx,y-3.2,-3.65],[X+dx,y+1,-3.65],.085,K.brass)
 for(let i=0;i<9;i++)P.beam([X-.36,y-3+i*.43,-3.65],[X+.36,y-3+i*.43,-3.65],.073,K.brass)
 // Brass binnacle & miniature ship's helm on the forward-starboard gallery
 P.put('post',[X+2.35,y+.45,-2.25],[.22,.85,.22],K.brassD)
 P.put('round',[X+2.35,y+.95,-2.25],[.24,.24,.24],K.brass)
 P.put('round',[X+2.35,y+.98,-2.25],[.14,.14,.14],K.amber,0,true)
 // Small pennant mast on the far wing with golden finial and swallowtail pennant
 const x=-6.25,z=2.1
 P.put('post',[x,4.4,z],[.28,.7,.28],K.brassD)
 P.beam([x,4,z],[x,14.2,z],.09,K.iron)
 P.beam([x,13.6,z],[x-.25,7.2,z+.2],.03,K.brass)
 P.put('round',[x,14.27,z],[.22,.24,.22],K.brassL,0,true)
 sheet(P,6,1,(u,v)=>{
   const tail=1-.78*u,sway=.28*sin(u*tau)
   return [[x-2.85*u,13.45+(v-.5)*1.72*tail,z+2.45*u+sway],v?'#ff9878':'#ef2852']
 })
 // Tiny companion crewmate peeking over the starboard bridge rail facing the apron
 deckhand(P,X-1.65,y+.05,-2.68)
}
function deckhand(P,bx,by,bz){
 const at=(u,h,d=0)=>[bx+u,by+h,bz+d]
 // Teal mini-hatchling deckhand in a golden safety vest waving down from the gallery
 P.beam(at(-.18,.08,0),at(-.16,.55,0),.1,'#33265c')
 P.beam(at(.18,.08,0),at(.16,.55,0),.1,'#33265c')
 P.put('flute',at(0,.82,0),[.34,.62,.28],'#ffb424')
 P.put('post',at(0,.66,0),[.33,.09,.28],'#fff7be')
 P.put('round',at(0,1.38,0),[.40,.36,.36],'#44dec9')
 // Swept dorsal finlets on back of head
 for(let k=0;k<3;k++)P.put('round',at(.28+.08*k,1.42+.11*k,.14),[.22,.09,.1],k%2?'#44dec9':'#1b7e8e',[0,0,-.3])
 // Expressive twin eyes facing camera (-x, -z) with bright catchlights
 for(const dz of [-.14,.14]){
   P.put('round',at(-.28,1.42,-.18+dz),[.11,.13,.09],'#231b3a')
   P.put('round',at(-.35,1.46,-.21+dz),[.045,.045,.035],'#fffce0',0,true)
 }
 // Little striped nautical cap
 P.put('post',at(.02,1.72,0),[.28,.16,.28],'#ef3057')
 P.put('post',at(-.06,1.65,-.06),[.33,.06,.33],K.brass)
 // One hand gripping rail, one arm raised waving
 P.beam(at(.22,.98,-.1),at(.36,.92,-.42),.085,'#1b7e8e')
 P.put('round',at(.36,.92,-.44),[.11,.11,.11],'#44dec9')
 P.beam(at(-.22,1.02,-.06),at(-.58,1.52,-.24),.085,'#1b7e8e')
 P.put('round',at(-.62,1.58,-.26),[.12,.13,.11],'#44dec9')
}
function eye(P,c,r,look,iris=K.orange,rim=null){
 const l=Math.hypot(...look),d=look.map(v=>v/l)
 if(rim){
   P.put('round',c.map((v,i)=>v-d[i]*r*.18),[r*1.16,r*1.16,r*1.16],rim[0])
   P.put('round',c.map((v,i)=>v+d[i]*r*.05),[r*1.08,r*1.08,r*1.08],rim[1],0,!!rim[2])
 }
 P.put('round',c,[r,r,r],K.cream)
 P.put('round',c.map((v,i)=>v+d[i]*r*.55),[r*.62,r*.62,r*.62],iris)
 P.put('round',c.map((v,i)=>v+d[i]*r*.92),[r*.32,r*.32,r*.32],K.dark)
 P.put('round',[c[0]+d[0]*r*.98,c[1]+d[1]*r*.98+r*.24,c[2]+d[2]*r*.98],[r*.15,r*.15,r*.15],'#fffee8',0,true)
}

function hull(P,o={}){
 const {finDroop=-.3,steam=true,look=[1,-.4,.2]}=o
 // Enamel gradients stay attached to these same hull profiles in all three poses.
 for(const [i,{c,r}] of HE.entries())enamel(P,c,r,'#165256',i?'#1d8a78':'#1a9472',i?'#55c8ac':'#74e0a6')
 enamel(P,[-2.5,-2.9,0],[9,2.8,5.3],'#17414c','#1d6260','#3a9a74')
 P.put('box',[-1,-5,0],[17,.5,1.6],K.keel)
 P.put('box',[1,-5.29,0],[12,.33,1.32],'#223047')
 for(const x of [-8.5,-5.5,-2.5,.5,3.5,6.2]){
   P.put('box',[x,-5.06,0],[.55,.46,1.76],K.brassD)
   P.put('box',[x,-5.24,0],[.36,.2,1.5],K.brass)
 }
 enamel(P,[-13.05,.2,0],[2.74,2.42,2.5],'#173641','#206c61','#60c59c',16)
 for(const x of [-11.6,-7.53,-2.86,1.83,6.35])harness(P,x,x===-11.6?1.05:.73,true)
 for(const x of [-9.55,8.72])harness(P,x,.58,false)
 strakes(P)
 // Expressive forward dorsal spine crests between chimneys and windshield brow
 for(let i=0;i<4;i++){
   const fx=3.15+i*.78,fy=top(fx,0)-.08,h=1.18-.18*i
   P.put('post',[fx,fy+.06,0],[.24,.22,.28],K.brassD)
   P.put('tri',[fx-.08,fy+.12,0],[.72,h,.18],i%2?K.tealB:K.hullL,[0,0,.35])
   P.put('tri',[fx+.06,fy+.14,0],[.46,h*.78,.24],K.hullD,[0,0,.35])
 }
 // Ornate paired lateral tail-finlets fanning off the stern knuckle (well above Pose 2 waterline)
 for(const side of [-1,1]){
   const tf=(u,v)=>{
     const w=(1.45+.35*sin(v*Math.PI))*(1-v**2.1)
     return [-12.6-2.55*v+u*w,-.28+.48*v+.16*sin(v*Math.PI),side*(2.15+2.55*v)]
   }
   const tCol=ramp('#115457','#89f2be')
   for(const k of [-1,1])sheet(P,6,5,(t,v)=>{
     const u=t*2-1,p=tf(u,v);p[1]+=k*.09*(1-u*u)*(1-v)
     return [p,tCol(Math.max(0,1-Math.abs(u)**3-v**4))]
   })
   for(const r of [-1,0,1])P.tube(Array.from({length:5},(_,j)=>tf(r*.75,j/4)),s=>.09*(1-.7*s),ramp('#123242','#48c5a0'),{seg:5,step:.9})
 }
 // bow collar: a wide flared throat tipped down, ringed with bands and lipped in pink
 const A=[cos(.3),-sin(.3),0],M=[12,-1.6,0],cq=q_(0,0,Math.PI/2-.3),R0=3.6
 const at=t=>[M[0]-A[0]*t,M[1]-A[1]*t,0]
 P.put('flute',at(2.5),[R0,5,R0],K.hullD,cq)
 const ringQ=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(A[0],A[1],0))
 for(const [i,t] of [.5,1.7,2.9,4.1].entries()){
   const r=R0-t/5*R0*.38
   P.put('band',at(t),[r*1.04,r*1.04,i%2?30:18],i%2?K.hullL:K.brass,ringQ)
 }
 P.put('post',at(.25),[R0*.92,.5,R0*.92],K.maw,faceQ(A))
 P.put('band',M,[R0*1.01,R0*1.01,34],K.pink,ringQ)
 // windshield visor, brow and amber panes
 P.put('box',[7.0,3.2,0],[2.6,1.4,5.6],K.hullD,[0,0,-.42])
 P.put('box',[6.8,3.95,0],[2.9,.28,5.9],K.brassD,[0,0,-.42])
 P.put('box',[6.9,4.08,0],[2.6,.12,5.7],K.brass,[0,0,-.42])
 for(let i=-2;i<=2;i++)P.put('box',[8.15,3.0,i*1.05],[.3,.9,.82],K.amber,[0,0,-.42],true)
 // flank windows: three big rounds on a diagonal, two rows of portholes
 for(const side of [-1,1]){
   port(P,-5,1.6,side,1.45);port(P,-.6,.9,side,1.7);port(P,4,.3,side,1.45)
   for(let x=-11;x<=8;x+=2.2)port(P,x,-2,side,.42,false)
   for(let x=-10;x<=7;x+=2.5)if(Math.abs(x+.6)>3)port(P,x,3.3,side,.34,false)
 }
 // Cantilevered saddles sit just above the brows and grip each melon
 // with a broad leather cinch & brass buckle. The undersides fall into plum shadow.
 for(const side of [-1,1]){
   for(const [x,y,r] of [[-8.15,3.61,2.02],[-3.48,4.52,2.1],[1.12,4.25,1.83],[5.32,3.22,1.54]]){
     const z=side*(surf(x,y-1.1)?.z||3.32)
     P.put('round',[x,y-.58*r,z],[1.02*r,.37*r,.76*r],'#4a2c33')
     P.put('box',[x,y-.74*r,z],[.42*r,.24*r,1.1*r],K.brassD)
     enamel(P,[x,y,z],[1.18*r,.89*r,.88*r],'#8a364d','#ff9175','#ffe9b8',16)
     sheet(P,16,3,(u,v,j)=>{
       const [dx,k,c]=[[-.26,.87,'#804022'],[-.23,.915,'#f3a044'],[.22,.915,'#da7b2e'],[.26,.87,'#643022']][j]
       return [[x+dx*r,y+k*r*sin(tau*u),z+k*r*cos(tau*u)],c]
     },true)
     // Brass cinch buckle and twin clasp pins on the outer upper saddle
     P.put('box',[x,y+.82*r,z+side*.42*r],[.62*r,.2*r,.46*r],K.brass,[side*.45,0,0])
     P.put('box',[x,y+.85*r,z+side*.44*r],[.34*r,.16*r,.24*r],'#5e2f1e',[side*.45,0,0])
   }
   flipper(P,side,finDroop)
 }
 // belly cargo hatch, framed brass coaming, protective grate and work lamp
 P.put('box',[1.5,-4.6,0],[5.2,.35,3.2],K.keel)
 P.put('box',[1.5,-4.78,0],[4.4,.18,2.55],K.brassD)
 P.put('box',[1.5,-4.82,0],[3.6,.2,2],K.amber,0,true)
 for(const dx of [-1.1,0,1.1])P.put('box',[1.5+dx,-4.93,0],[.14,.09,2.15],K.iron)
 // spired cabin: plinth, three drums, cornices, mullioned windows, ribbed dome and rotating lantern
 const X=-2.2,Y=top(X)-.2,tiers=[[4.1,.7,K.hullD],[3.3,2.5,K.hull],[3.75,.34,K.brass],[2.5,2.1,K.hull],[2.95,.3,K.brass],[1.7,1.5,K.hullL]]
 let y=Y
 const lv=[]
 for(const [r,h,c] of tiers){P.put('post',[X,y+h/2,0],[r,h,r],c);lv.push(y);y+=h}
 P.put('band',[X,lv[2]-.06,0],[3.58,3.58,20],K.brassD,[Math.PI/2,0,0])
 P.put('band',[X,lv[4]-.05,0],[2.78,2.78,18],K.brassD,[Math.PI/2,0,0])
 for(let a=0;a<8;a++){
   const t=a/8*tau+.2
   P.put('box',[X+3.24*cos(t),lv[1]+1.28,3.24*sin(t)],[.34,1.55,1.66],K.amber,[0,t,0],true)
   P.put('box',[X+3.38*cos(t),lv[1]+1.28,3.38*sin(t)],[.14,1.62,.14],K.brassD,[0,t,0])
   if(a%2===0){
     P.put('box',[X+2.52*cos(t+.4),lv[3]+1.1,2.52*sin(t+.4)],[.28,1.25,1.28],K.glow,[0,t+.4,0],true)
     P.put('box',[X+2.64*cos(t+.4),lv[3]+1.1,2.64*sin(t+.4)],[.12,1.32,.12],K.brassD,[0,t+.4,0])
   }
 }
 for(let a=0;a<6;a++){
   const t=a/6*tau
   P.put('box',[X+3.95*cos(t),lv[2]+.52,3.95*sin(t)],[.55,.45,.55],K.brass,[0,Math.PI/2+t,0])
   P.put('box',[X+1.69*cos(t+.5),lv[5]+.75,1.69*sin(t+.5)],[.17,1.13,1.06],K.amber,[0,t+.5,0],true)
   P.put('box',[X+1.77*cos(t+.5),lv[5]+.75,1.77*sin(t+.5)],[.1,1.18,.1],K.brassD,[0,t+.5,0])
 }
 P.put('spire',[X,y+1.9,0],[2.4,3.8,2.4],'#de5e23')
 P.put('flute',[X,y+.67,0],[2.52,1.36,2.52],K.orange)
 P.put('band',[X,y+.3,0],[1.95,1.95,26],K.brass,[Math.PI/2,0,0])
 for(let a=0;a<8;a++){
   const t=a/8*tau
   P.beam([X+2.42*cos(t),y+.18,2.42*sin(t)],[X+.26*cos(t),y+3.65,.26*sin(t)],.085,K.brass)
 }
 P.put('spire',[X,y+4.9,0],[.3,2.8,.3],K.brassD)
 // Rotating brass-caged lookout lantern crowning the cabin spire
 P.put('post',[X,y+6.02,0],[.66,.16,.66],K.brassD)
 P.put('post',[X,y+6.12,0],[.54,.12,.54],K.brassL)
 P.put('round',[X,y+6.52,0],[.46,.48,.46],K.amber,0,true)
 P.put('round',[X,y+6.52,0],[.28,.3,.28],'#fff6c2',0,true)
 P.put('box',[X+.32,y+6.52,.18],[.24,.56,.58],K.brassD,[0,.45,0])
 for(let a=0;a<4;a++){
   const t=a*Math.PI/2+.4
   P.beam([X+.46*cos(t),y+6.14,.46*sin(t)],[X+.42*cos(t),y+6.9,.42*sin(t)],.055,K.brass)
 }
 P.put('spire',[X,y+7.18,0],[.52,.58,.52],K.orange)
 P.put('round',[X,y+7.5,0],[.14,.14,.14],K.brassL,0,true)
 // chimneys with double brass collars, flared cowls and faceted low-poly steam puffs
 for(const [x,z,h] of [[1.72,1.52,5.9],[2.48,.11,5.56],[1.98,-1.52,6.56]]){
   const b=top(x,z)-.3
   P.put('post',[x,b+h/2,z],[.42,h,.42],K.iron,[0,0,.1])
   P.put('flute',[x-.2,b+h+.1,z],[.72,.7,.72],K.iron,[Math.PI,0,.1])
   P.put('post',[x-.22,b+h+.4,z],[.46,.08,.46],K.dark,[0,0,.1])
   P.put('band',[x-.1,b+h*.55,z],[.46,.46,10],K.brass,[Math.PI/2,0,.1])
   P.put('band',[x-.18,b+h-.12,z],[.54,.54,10],K.brassL,[Math.PI/2,0,.1])
   if(steam)for(let i=0;i<4;i++){
     const px=x+.52+i*1.32,py=b+h+1.34+i*1.04,pz=z-.82*i,sc=.66+i*.34
     P.put('stone',[px,py,pz],[sc,sc*.95,sc*.92],i===0?'#d6c2e6':i===1?'#efe6f4':'#fffcfe',[i*.7,i*.5,i*.3])
     if(i>0)P.put('round',[px+.32,py+.26,pz-.18],[sc*.55,sc*.52,sc*.54],'#ffffff')
   }
 }
 // eye stalks (merged tubes) with brass root sockets and articulated rings
 const orange=ramp(K.orangeD,K.orange)
 for(const [root,mid,end,r,iris] of [
   [[9.8,2.6,1.9],[[11.2,5.1,2.5],[13.4,6.6,3.6],[14.8,6.5,4.8],[15.3,5.1,5.2]],[15.3,4.3,5.3],1.15,K.orange],
   [[1.2,3.9,-2.8],[[1.4,6.4,-3.6],[2.1,8.6,-4.2],[2.9,9.7,-3.6]],[3.1,10.0,-3.5],.9,K.pink2],
   [[-4.3,3,3.8],[[-4.6,5.2,4.9],[-3.9,7.2,5.4]],[-3.8,7.6,5.4],.62,K.orange]
 ]){
   P.put('post',root,[.48,.42,.48],K.brassD)
   P.put('round',[root[0],root[1]+.2,root[2]],[.38,.28,.38],K.brass)
   const pts=[root,...mid]
   P.tube(pts,s=>(.32-.04*(1.15-r))-.1*s,orange)
   for(const p of mid.slice(0,2))P.put('round',p,[.34,.26,.34],K.copper)
   eye(P,end,r,look,iris,[K.orangeD,K.brass,false])
 }
 // A staggered pair of amber lens stalks. Their lit domes point astern with brass bezel cups.
 for(const [i,y] of [1.62,4.48].entries()){
   const x=-19.5-i*.5,z=5.45+i*1.97,root=[-10,1.05,2.45-i*3.2]
   const pts=[root,[-12.1,1.21+i*.7,3.13],[-15.73,y-.2,z-.8],[x+1,y+.32,z],[x,y,z]]
   P.put('post',root,[.65,.55,.65],K.brassD,[0,0,Math.PI/2])
   P.tube(pts,s=>.46-.18*s,ramp('#813431','#ff872a'))
   for(const [k,cp] of pts.slice(1,4).entries())P.put('round',cp,[.42-.05*k,.44-.05*k,.44-.05*k],k%2?K.brass:K.copper)
   P.put('round',[x+.26,y,z+.08],[1.06,1.04,1.04],K.brassD)
   P.put('round',[x,y,z],[1.03,.96,.96],K.orangeD)
   P.put('round',[x-.56,y,z-.16],[.88,.8,.8],K.amber,0,true)
   P.put('round',[x-1.08,y+.12,z-.34],[.42,.48,.46],K.glow,0,true)
   P.put('round',[x-1.26,y+.28,z-.4],[.18,.2,.2],'#fffbe4',0,true)
 }
 tanglefinBand(P,surf)
 paddle(P)
 bridge(P,X,lv[2]+.14)
 lookout(P)
}

// ---- the lookout: an original 3-eyed alien hatchling on a spring neck, tripod legs, nautical vest & pennant ----
// CRITICAL: Keep all three golden-ringed hatchling eyes completely exposed and unobstructed from bohTanglefinHover!
function lookout(P){
 const S=1.48,bx=-6.2,bz=-.1,by=7.3
 P.put('post',[bx,by-.16,bz],[1.87,.38,1.87],K.iron)
 P.put('band',[bx,by+.02,bz],[1.88,1.88,18],K.brass,[Math.PI/2,0,0])
 P.put('post',[bx,by-1.2,bz],[.65,2.4,.65],K.hullD)
 P.put('band',[bx,by-.6,bz],[.72,.72,14],K.brassD,[Math.PI/2,0,0])
 const at=(x,y,z=0)=>[bx+x*S,by+y*S,bz+z*S]
 const pp=(kind,l,s,c,rot,lit)=>P.put(kind,l,s.map(v=>v*S),c,rot,lit)
 for(let i=0;i<3;i++){
   const t=i/3*tau+.5,fx=cos(t)*1.05,fz=sin(t)*1.05
   P.beam(at(0,1,0),at(fx,.1,fz),.11*S,'#271f42')
   pp('round',at(fx,.1,fz),[.32,.17,.32],K.brass)
 }
 // Deep indigo nautical vest & golden belt contrasting sharply against the sky over warm tangerine torso
 pp('round',at(0,1.55),[.68,.78,.68],'#271d42')
 pp('round',at(.24,1.44),[.46,.54,.48],K.orange)
 pp('round',at(.36,1.38),[.3,.38,.34],K.cream)
 pp('post',at(.02,1.22),[.68,.16,.68],K.brass)
 pp('round',at(-.42,1.22,-.18),[.18,.18,.12],K.brassL)
 for(let i=0;i<7;i++)pp('post',at(.05*i*i*.18,2.1+i*.2),[i%2?.22:.32,.14,i%2?.22:.32],i%2?K.pink2:'#2f224f')
 pp('round',at(.4,3.7),[.64,.56,.62],'#281e44')
 // All three exposed hatchling eyes in a clear horizontal triad facing the camera (-x, -z)
 for(const [x,y,z] of [[-.18,4.19,.72],[.44,4.45,.08],[.82,4.15,-.74]]){
   P.beam(at(.4,3.8,0),at(x-.15,y-.1,z),.07*S,'#281e44')
   eye(P,at(x,y,z),.4*S,[-1,-.2,-.35],K.amber,['#231738','#ffd24a',true])
 }
 // Swept colorful dorsal crest tucked cleanly BEHIND the head (+x) so all three eyes remain 100% unobstructed
 for(const [i,rx] of [-.9,-.45,0,.45,.9].entries())
   pp('tri',at(.98,3.88,rx*.46),[.48,.96,.1],i%2?K.tealB:K.pink,q_(rx*.45,0,-.55))
 // Antenna rooted behind the center eye so its wire never crosses the three-eye silhouette
 P.beam(at(.72,3.95,0),at(.92,5.35,0),.045*S,K.brassD)
 pp('round',at(.94,5.48,0),[.22,.22,.22],K.amber,0,true)
 // Port arm raising a bright coral signal pennant
 P.tube([at(.3,1.9,.6),at(.8,2.2,.95),at(1.1,2.6,.9)],s=>(.11-.03*s)*S,ramp('#2a1f47',K.orange))
 P.beam(at(1.1,1.5,.9),at(1.1,3.7,.9),.045*S,K.brass)
 pp('tri',at(1.1,3.2,.9),[.62,1.02,.05],'#ff5a79',[0,0,-Math.PI/2])
 // Starboard arm waving a glowing amber signal lantern well below Eye 2
 P.tube([at(.1,1.88,-.58),at(-.18,2.16,-.92),at(-.28,2.5,-.98)],s=>(.1-.03*s)*S,ramp('#2a1f47',K.orange))
 pp('post',at(-.28,2.22,-.98),[.18,.26,.18],K.brassD)
 pp('round',at(-.28,2.22,-.98),[.14,.16,.14],'#ffe68a',0,true)
}

// ---- tentacles, drawn in world coordinates -----------------------------------------------------
// A walk along a bending line: pitch below horizontal rises along the length, the last part curls, and with `lay`
// a tentacle that meets the ground (or water) lies flat and spirals in plan instead.
function crawl(root,o){
 const {az,L,th0=.2,th1=1.4,curl=5,u0=.7,turn=0,wob=0,ph=0,n=30,rad=.4,g=()=>-99,lay=false,planCurl=0}=o
 let [x,y,z]=root,a=az,down=false,uPrev=0
 const pts=[[x,y,z]]
 for(let i=1;i<=n;i++){
   const s=i/n,u=Math.max(0,(s-u0)/(1-u0)),ds=L/n*(1-.6*u)
   const aa=a+wob*sin(ph+s*6.5),gy=g(x,z)+rad*(1-s*.6)+.04
   if(!down){
     const th=th0+(th1-th0)*Math.pow(s,1.2)+curl*u*u
     x+=cos(th)*cos(aa)*ds;y-=sin(th)*ds;z+=cos(th)*sin(aa)*ds
     if(y<gy){y=gy;if(lay)down=true}
   }else{
     a+=planCurl*(u*u-uPrev*uPrev)+turn/n
     x+=cos(aa)*ds;z+=sin(aa)*ds;y+=(gy-y)*.5
   }
   uPrev=u;pts.push([x,y,z])
 }
 return pts
}
// Insulated cases on two-way fork skids. Their three-drop stencil also
// marks the travelling hoist at the receiving hall.
function drops(x,y,z,yaw,s){
 for(const k of [-1,0,1]){
   const xx=x+cos(yaw)*k*.36*s,zz=z+sin(yaw)*k*.36*s
   ctx.put('round',xx,y,zz,.126*s,.14*s,.042*s,'#fff5bf',0,yaw,0,true)
   ctx.put('tri',xx,y+.035*s,zz,.235*s,.305*s,.05*s,'#fff5bf',0,yaw,0,true)
 }
}
function crate(c,yaw,sz,col,strap='#392745'){
 const [x,y,z]=c,[w,h,d]=sz,u=cos(yaw),v=sin(yaw),b=h*.5
 const box=(dx,dy,dz,W,H,D,color)=>ctx.box(x+dx*u-dz*v,y+dy,z+dx*v+dz*u,W,H,D,color,0,yaw)
 box(0,-b-.08,0,w+.36,.16,d+.36,'#ed9b39')
 box(0,-b-.36,0,w+.36,.12,d+.36,'#bd6525')
 for(const k of [-1,0,1])box(k*(w/2-.17),-b-.24,0,.32,.2,d+.23,'#7b422b')
 const high=new T.Color(col).lerp(new T.Color('#fffcc0'),.34)
 box(0,-.1,0,w,h-.2,d,col)
 box(0,-b+.08,0,w+.07,.15,d+.07,new T.Color(col).multiplyScalar(.48))
 box(0,b-.28,0,w+.11,.14,d+.11,strap)
 box(0,b-.09,0,w+.18,.29,d+.18,high)
 box(0,b+.07,0,w-.06,.08,d-.08,col)
 // Brass corner-protector brackets at all 8 corners + side grab handles + stencil trim bands
 for(const sx of [-1,1])for(const sz2 of [-1,1]){
   for(const sy of [-1,1])box(sx*(w*.5+.02),sy*(b-.14),sz2*(d*.5+.02),.22,.28,.22,sy>0?K.brassL:K.brassD)
 }
 for(const sx of [-1,1]){
   box(sx*(w*.5+.05),.05,0,.09,.12,d*.36,K.brass)
   for(const sz2 of [-1,1])box(sx*(w*.5+.02),.05,sz2*d*.16,.11,.18,.08,K.brassD)
 }
 for(const k of [-1,1]){
   box(k*w*.339,.05,0,.177,h+.16,d+.22,strap)
   for(const j of [-1,1]){
     box(k*w*.339,b-.34,j*(d*.5+.12),.26,.28,.1,'#ffd675')
     box(k*w*.339,b-.34,j*(d*.5+.18),.12,.125,.026,strap)
   }
   box(0,-.52,k*(d*.5+.016),w*.52,.065,.028,'#ffea9e')
   const thickness=d*.5+.018
   drops(x-k*v*thickness,y-.15,z+k*u*thickness,yaw,Math.min(1.43,w*.39))
 }
}
// Stencil-banded coopered freight barrels with brass hoops seated flush on the apron.
function barrel(x,y,z,col,yaw=0,lying=false){
 const {put,box}=ctx,h=1.28,r=.48
 if(!lying){
   const cy=y+h*.5
   put('post',x,cy,z,r,h,r,col,0,yaw)
   put('post',x,cy,z,r*1.08,h*.44,r*1.08,col,0,yaw)
   put('post',x,cy,z,r*1.11,.18,r*1.11,'#392745',0,yaw)
   for(const dy of [-.42,-.18,.18,.42])put('post',x,cy+dy,z,r*(Math.abs(dy)<.3?1.12:1.05),.07,r*(Math.abs(dy)<.3?1.12:1.05),Math.abs(dy)<.3?K.brassL:K.brassD,0,yaw)
   put('post',x,y+h+.02,z,r*.92,.06,r*.92,'#261c38',0,yaw)
   put('post',x+cos(yaw)*.18,y+h+.06,z+sin(yaw)*.18,.09,.06,.09,K.brass,0,yaw)
   drops(x-sin(yaw)*(r*1.12),cy,z+cos(yaw)*(r*1.12),yaw,.42)
 }else{
   const q=q_(0,yaw,0).multiply(q_(0,0,Math.PI/2)),cy=y+.58
   for(const s of [-.34,.34])box(x+cos(yaw)*s,y+.12,z+sin(yaw)*s,.18,.24,.96,'#7b422b',0,yaw)
   put('post',x,cy,z,r,h,r,col,q)
   put('post',x,cy,z,r*1.08,h*.44,r*1.08,col,q)
   put('post',x,cy,z,r*1.11,.18,r*1.11,'#392745',q)
   for(const d of [-.42,-.18,.18,.42])put('post',x+cos(yaw)*d,cy,z+sin(yaw)*d,r*(Math.abs(d)<.3?1.12:1.05),.07,r*(Math.abs(d)<.3?1.12:1.05),Math.abs(d)<.3?K.brassL:K.brassD,q)
 }
}
// Helper to dot sculpted berry-cup + luminous coral-peach suction pads along a tentacle curve.
function suckers(pts,ss,rad){
 const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal')
 for(const s of ss){
   const p=curve.getPointAt(s),t=curve.getTangentAt(s),r=rad(s)
   const dn=new T.Vector3(0,-1,0).addScaledVector(t,t.y)
   if(dn.lengthSq()<.01)dn.set(1,0,0);else dn.normalize()
   const c=[p.x+dn.x*r*.88,p.y+dn.y*r*.88,-(p.z+dn.z*r*.88)]
   const tip=[p.x+dn.x*(r*.98+.07),p.y+dn.y*(r*.98+.07),-(p.z+dn.z*(r*.98+.07))]
   ctx.put('round',c[0],c[1],c[2],r*.44,r*.34,r*.44,'#8f1f52')
   ctx.put('round',tip[0],tip[1],tip[2],r*.3,r*.22,r*.3,'#ffd2be',0,0,0,true)
 }
}
// Each long arm branches at the lifting bar. Its paired peach fingertips
// curl over the rim with braided cargo-sling harnesses, coral knuckle rings & suction pads.
function carry(P,root,h,i){
 const [x,y,z]=h.c,[w,b,d]=h.sz,u=cos(h.yaw),v=sin(h.yaw)
 const at=(dx,dy,dz)=>[x+dx*u-dz*v,y+b/2+dy,z+dx*v+dz*u],knuckle=at(0,.57,0)
 const path=[root,...h.arc,knuckle]
 const berry=ramp('#c92d74','#ff86a8',.68)
 const armR=s=>1.34-.42*s+.09*sin(6*tau*s+i)
 addTube(P.M,path,armR,berry,{seg:10,step:.46})
 // Luminous coral-pink knuckle rings spaced along the working lifting arm + sculpted underside suction pads
 const armCurve=new T.CatmullRomCurve3(path.map(p=>V(...p)),false,'centripetal')
 for(const s of [.26,.46,.66,.84]){
   const p=armCurve.getPointAt(s),t=armCurve.getTangentAt(s),r=armR(s)
   const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),t)
   ctx.put('post',p.x,p.y,-p.z,r*1.12,.18,r*1.12,'#ff9db6',q)
   ctx.put('post',p.x,p.y,-p.z,r*1.16,.08,r*1.16,'#ffd2c6',q,0,0,true)
 }
 suckers(path,[.32,.48,.64,.78],armR)
 ctx.put('round',...knuckle,.83,.62,.8,'#ff8990')
 ctx.put('post',...at(0,.36,0),.58,.16,.58,'#ffd2c2',0,0,0,true)
 // Vivid braided gold-and-plum cargo-sling harness linking the 4 upper brass crate corners to the knuckle shackle
 const shackle=at(0,.26,0)
 ctx.put('round',...shackle,.28,.28,.28,K.brassL)
 for(const kx of [-1,1])for(const kz of [-1,1]){
   const corner=at(kx*(w*.48),-.1,kz*(d*.48))
   const mid=shackle.map((val,idx)=>val*.52+corner[idx]*.48)
   ctx.beam(shackle,mid,.095,'#ffb838')
   ctx.beam(mid,corner,.095,'#5e2b60')
   ctx.put('round',...mid,.13,.13,.13,K.brassL)
   ctx.put('round',...corner,.16,.16,.16,K.brass)
 }
 for(const k of [-1,1]){
   const w2=w*.5
   const pts=[knuckle,at(k*w2*.68,.63,.05),at(k*(w2+.12),.32,.04),at(k*(w2+.29),-.22,-.04),at(k*(w2+.19),-.67,-.09)]
   const fR=s=>.54-.23*s
   addTube(P.M,pts,fR,ramp('#fc6988','#ffcc9e'),{seg:8,step:.31})
   suckers(pts,[.35,.6,.82],fR)
   ctx.put('round',...pts[4],.31,.39,.46,'#ffc894')
   for(const f of [.49,.78])ctx.put('round',...at(k*w2*f,.27,d*.14),.3,.26,.28,'#ffdcac')
 }
}
let shadowTex
function shadow(grp,x,z,rx,rz,yaw,y=.07,op=.5){
 if(!shadowTex){
   const cv=document.createElement('canvas');cv.width=cv.height=128
   const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'rgba(14,10,34,1)');g.addColorStop(.46,'rgba(14,10,34,.92)');g.addColorStop(.76,'rgba(16,12,38,.48)');g.addColorStop(1,'rgba(16,12,38,0)')
   a.fillStyle=g;a.fillRect(0,0,128,128)
   shadowTex=new T.CanvasTexture(cv);shadowTex.colorSpace=T.SRGBColorSpace
 }
 const m=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}))
 m.rotation.x=-Math.PI/2;m.scale.set(rx,rz,1);m.name='shadow'
 const o=new T.Object3D();o.position.copy(V(x,y,z));o.rotation.y=yaw;o.add(m);grp.add(o)
}
const glowTex=()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=64
 const a=cv.getContext('2d'),g=a.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'rgba(255,200,120,.9)');g.addColorStop(.4,'rgba(255,170,80,.35)');g.addColorStop(1,'rgba(255,150,60,0)')
 a.fillStyle=g;a.fillRect(0,0,64,64);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t
}
const PINKS=[['#d32f6c','#ff9aae'],['#f4468c','#ffa6bc'],['#ff3a78','#ffb9ac'],['#e02a78','#ff9ccc']]

// ---- pose 1: hover-unload over the apron --------------------------------------------------------
// Plan seat: the viaduct crosses the apron at y 10.6-11.8 (train envelope to y 15.5), so the hull centre rides at y 23 and its
// bottom stays above 17.5. The bow faces west-south-west so the tentacles come down on the open side of the track
// (x < -97), beside the swept envelope rather than across it; two front hoist/guide tentacles reach underneath the viaduct
// (y <= 8.6, clear of the 9.6 m envelope soffit) to grip the hanging pallet over the hover pad at ANCHOR.hover (-91, 70).
function hover(){
 const base=ANCHOR.hover,yaw=3.4
 const P=pose('tanglefinHover',base,yaw,-.03,.025)
 hull(P,{finDroop:-.28,look:[.5,-.6,-.2]})
 const mouth=(rr,ang)=>P.W([11.4+rr*sin(.3)*cos(ang),-1.3+rr*cos(.3)*cos(ang),rr*sin(ang)])
 // pallets: three held in the air, one being set down flush on the apron (y 0.04), and three stacked in the clear west pocket
 // Keep the three lifted cases west of the track bend. The left case
 // clears the south screen and the right one stays above the tote return.
 const hold=[
   {c:[-97.1,15.1,53.55],yaw:-.67,sz:[4.1,2.95,2.96],col:'#ff713d',
     arc:[[-101.8,18.25,62.55],[-99.5,18.63,56.5],[-97.6,18.39,54.2]]},
   {c:[-103.8,12.98,61.36],yaw:-.89,sz:[4.3,3.1,3.16],col:'#06c6c6',
     arc:[[-103,18.2,65.56],[-104.31,17.38,62.4]]},
   {c:[-106.9,15.49,72.05],yaw:-.79,sz:[3.81,2.72,2.94],col:'#ffb424',
     arc:[[-104.85,19.52,69.38],[-106.8,19.24,71.5]]}
 ]
 // runner bottom is c[1] - sz[1]/2 - 0.42; set c[1] = 1.66 so runners sit flush on apron TOP.A = 0.04 (lid top = 2.97)
 const set={c:[-105.6,1.66,66.4],yaw:-.2,sz:[3.2,2.4,2.2],col:'#ffb037'}
 for(const h of hold)crate(h.c,h.yaw,h.sz,h.col)
 crate(set.c,set.yaw,set.sz,set.col)
 // grounded west-apron stacks & stencil-banded freight barrels clear of dock.mjs pods (z <= 63.5) and gate house (x <= -109)
 crate([-106.8,1.56,73.6],.1,[3,2.2,2.2],'#b98a52');crate([-106.8,4.24,73.6],.2,[2.6,2.1,2],'#3d8f9e')
 crate([-103.8,1.46,74.2],-.25,[2.4,2,2],'#e08a3e')
 barrel(-104.9,.04,71.1,'#e69335',.3)
 barrel(-103.8,.04,71.5,'#15a4a4',-.4)
 barrel(-104.3,.04,70.3,'#e85a72',.9)
 barrel(-106.1,.04,71.1,'#2d8a78',.2,true)
 hold.forEach((h,i)=>carry(P,mouth(2.14,[1.96,3.07,4.25][i]),h,i))
 // two front tentacles gripping and setting down the west-apron crate (`set`, lid top y = 2.97) with flush tip contact
 {const sc=cos(set.yaw),ss=sin(set.yaw),spt=(lx,ly,lz)=>[set.c[0]+lx*sc-lz*ss,set.c[1]+ly,set.c[2]+lx*ss+lz*sc]
  const r0=mouth(1.5,.5),r1=mouth(2.2,-2.5)
  const mid0=[(r0[0]+set.c[0])/2+.6,(r0[1]+set.c[1])/2+1.2,(r0[2]+set.c[2])/2-.6]
  const mid1=[(r1[0]+set.c[0])/2+.4,(r1[1]+set.c[1])/2+1.0,(r1[2]+set.c[2])/2+.8]
  const pts0=[r0,[r0[0]*.68+mid0[0]*.32,r0[1]*.68+mid0[1]*.32,r0[2]*.68+mid0[2]*.32],mid0,
    spt(2.05,1.8,-.65),spt(1.86,.45,-.55),spt(1.76,1.36,-1.24),spt(1.12,1.48,-.75),spt(.55,1.46,-.35)]
  const pts1=[r1,[r1[0]*.68+mid1[0]*.32,r1[1]*.68+mid1[1]*.32,r1[2]*.68+mid1[2]*.32],mid1,
    spt(-.15,2.0,1.55),spt(-.40,.50,1.36),spt(-1.30,1.38,1.32),spt(-.95,1.48,.72),spt(-.45,1.46,.30)]
  limb(P.M,pts0,taper(.52,.52),ramp(PINKS[0][0],PINKS[0][1]),{seg:8},.15)
  limb(P.M,pts1,taper(.50,.52),ramp(PINKS[1][0],PINKS[1][1]),{seg:8},.15)
  suckers(pts0,[.25,.42,.58,.74],taper(.52,.52))
  suckers(pts1,[.25,.42,.58,.74],taper(.50,.52))
 }
 // two front tentacles reaching cleanly beneath the viaduct (x <= -98.2 while y > 9.2, then y <= 8.6 under the 9.6 m soffit)
 // to hoist and steady dock.mjs's hanging pallet on the hover pad NW slot (-92.45, y 2.6..4.0, 71.4; sling apex y = 8.0)
 {const px=ANCHOR.hover[0]-1.45,pz=ANCHOR.hover[2]+1.4
  const rH=mouth(1.8,-1.9),rG=mouth(2.1,-2.35)
  // hoist tentacle coiling directly around the four coral sling straps at (-92.45, 8.0, 71.4)
  limb(P.M,[rH,[-101.0,16.6,69.5],[-99.6,12.2,70.6],[-98.2,8.65,71.35],[-95.2,8.15,71.50],
    [px-.40,8.05,pz+.05],[px,8.00,pz-.22],[px+.23,7.82,pz],[px,7.64,pz+.22],[px-.19,7.52,pz]],
    taper(.46,.55),ramp(PINKS[2][0],PINKS[2][1],1.1),{seg:8},.14)
  // guide tentacle steadying the coral spreader bar (y = 4.70) with tip sucker resting flush on pallet wrap top (y = 4.00)
  limb(P.M,[rG,[-101.4,15.6,69.2],[-100.1,10.6,70.3],[-98.2,7.20,71.10],[-95.4,5.75,71.45],
    [px-1.00,4.95,pz+.15],[px-.57,4.68,pz-.18],[px-.33,4.24,pz-.28],[px-.07,4.13,pz-.14]],
    taper(.42,.55),ramp(PINKS[3][0],PINKS[3][1],1.1),{seg:8},.13)
 }
 // Keep open sky between the lifting arms. Two free feelers on each side
 // frame the racks; another pair approaches from above the set-down case.
 for(const [i,pts] of [
   [[-105.4,19,62.9],[-106.7,18.5,59.55],[-106.95,16.82,58.24],[-106.22,16.12,58.53]],
   [[-105.6,18.3,67.76],[-109.8,16.35,68.48],[-110.5,12.7,69.8],[-109.3,11.91,70.75]],
   [[-103.96,18.27,69.15],[-104.2,15.44,71.18],[-102.58,14.19,71.52],[-102.35,14.7,71.88]],
   [[-104.1,19.22,69.92],[-105.81,17.9,74.48],[-105.9,14.3,76],[-106.58,13.5,75.3]]
 ].entries()){
   limb(P.M,[mouth(2.8,1.1+i*1.7),...pts],taper(.8,.66),ramp(PINKS[i][0],PINKS[i][1],.85),{seg:7,step:.55})
 }
 // Rose filaments sweep out of the stern knuckle in distinct staggered arcs.
 for(let i=0;i<6;i++){
   const j=i/5
   const pts=[[-14.32,.25,0],[-16.52,.35+.48*sin(i*1.7),j*2-.37],[-18.82,-.21+i*.14,j*4-.74],[-20.75+.96*sin(i*1.6),-2.4+.97*cos(i*2.1),j*6.01-1.26]]
   limb(P.M,pts.map(P.W),taper(.33,.68),ramp('#e33276','#ffa6b7',1),{seg:7,step:.48},.245)
 }
 flush(P)
 // crisp painted apron drop shadows under the hover carrier, lifted crates, grounded stacks & barrels
 const sg=ctx.group(P.name)
 shadow(sg,P.o[0]+3*cos(yaw),P.o[2]+3*sin(yaw),17.5,8.8,yaw,.08,.56)
 for(const h of hold)shadow(sg,h.c[0],h.c[2],2.7,2.2,h.yaw,.075,.34)
 shadow(sg,set.c[0],set.c[2],2.9,2.3,set.yaw,.075,.58)
 shadow(sg,-106.8,73.6,2.6,2.1,.1,.075,.54)
 shadow(sg,-103.8,74.2,2.2,2.0,-.25,.075,.52)
 shadow(sg,-104.4,71.0,1.65,1.55,.2,.075,.52)
 shadow(sg,-106.1,71.1,1.15,.85,.2,.075,.52)
 // night: warm belly lamps and a work-light cone onto the apron
 const n=ctx.group('nightTanglefin')
 nightRim(P,n)
 const spr=new T.SpriteMaterial({map:glowTex(),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 for(const [x,y,s] of [[-5,.9,6],[-.6,.9,7],[4,.3,6],[1.5,-4.8,7]])for(const side of (y<-3?[1]:[-1,1])){
   const w=P.W([x,y,side*(surf(x,y)?.z||0)*1.1]),sp=new T.Sprite(spr);sp.position.copy(V(...w));sp.scale.set(s,s,1);n.add(sp)
 }
 const c0=P.W([1.5,-4.8,0]),cone=new T.Mesh(new T.CylinderGeometry(1.8,7.5,c0[1]-.1,24,1,true),
   new T.MeshBasicMaterial({color:'#ffc27a',transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
 cone.position.copy(V(c0[0],(c0[1]-.1)/2,c0[2]));n.add(cone)
 const lamp=new T.PointLight('#ffb35c',260,46,2);lamp.position.copy(V(c0[0]+3,c0[1]-3,c0[2]+2));n.add(lamp)
}

// ---- pose 2: water-landed in the freight basin --------------------------------------------------
function water(){
 const [wx,wy,wz]=ANCHOR.water,yaw=-Math.PI/2
 // Basin nominal surface WY = -0.60, deep water = -0.58, hull-shade disc under (-132, 96) tops at -0.475.
 // Hull centre at wy + 3.0 = +2.40 seats main hull bottom at -2.50 (1.90 m draft below WY), keeps lower portholes dry
 // (centres +0.40, rims -0.02), and lets the side fins (finDroop 0.10) skim the waterline as buoyant stabilisers.
 const hullY=wy+3.0,surfTop=wy+.125
 const P=pose('tanglefinWater',[wx,hullY,wz],yaw,0,.015)
 hull(P,{finDroop:.10,steam:true,look:[1,-.5,-.3]})
 // Ground/water envelope for crawling tentacles: south quay (z <= 80, y 0.02), working pontoon (x -141.5..-120.5, z 82.2..84.8, y 0.10), water (-0.48)
 const g=(x,z)=>{
   const q=1-smoothstep(79.6,80.6,z)
   const p=smoothstep(-142.2,-141.2,x)*(1-smoothstep(-120.8,-119.8,x))*smoothstep(81.7,82.4,z)*(1-smoothstep(84.5,85.2,z))
   return -.48+q*(.02-(-.48))+(1-q)*p*(.10-(-.48))
 }
 // Waterline displacement collar + low-poly contact ripple rings hugging the exact hull cross-section at surfTop (-0.475).
 {const yw=surfTop-hullY,ells=[...HE,{c:[-2.5,-2.9,0],r:[9,2.8,5.3]}],N=44
  const ringY=(x,z)=>{const u=Math.hypot((x-wx)/16.12,(z-wz)/10.4);const t=smoothstep(.99,1.08,u);return (surfTop+.01)*(1-t)+(wy+.03)*t}
  const basePts=[]
  for(let i=0;i<N;i++){
    const a=i/N*tau,dx=cos(a),dz=sin(a)
    let best=0
    for(const {c,r} of ells){
      const f2=1-((yw-c[1])/r[1])**2;if(f2<=0)continue
      const ox=-1.5-c[0],A=(dx/r[0])**2+(dz/r[2])**2,B=2*ox*dx/r[0]**2,C=(ox/r[0])**2-f2
      const disc=B*B-4*A*C;if(disc>0)best=Math.max(best,(-B+Math.sqrt(disc))/(2*A))
    }
    const lx=-1.5+best*dx,lz=best*dz
    basePts.push([wx+lz,wz-lx])
  }
  const nrm=basePts.map((p,i)=>{
    const a=basePts[(i+N-1)%N],b=basePts[(i+1)%N],tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz)||1
    let nx=tz/l,nz=-tx/l
    if(nx*(p[0]-wx)+nz*(p[1]-(wz+1.5))<0){nx=-nx;nz=-nz}
    return [nx,nz]
  })
  const addStrip=(grp,rings,mat,name,zMin=-999)=>{
    const pos=[],col=[],idx=[],R=rings.length
    for(let i=0;i<N;i++)for(let j=0;j<R;j++){
      const {off,yfn,c}=rings[j],m=1+.05*sin(i/N*tau*5+j)
      const x=basePts[i][0]+nrm[i][0]*off*m,z=basePts[i][1]+nrm[i][1]*off*m,y=yfn(x,z)
      const v=V(x,y,z);pos.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b)
    }
    for(let i=0;i<N;i++){
      const ni=(i+1)%N
      if(basePts[i][1]+nrm[i][1]*rings[R-1].off<zMin||basePts[ni][1]+nrm[ni][1]*rings[R-1].off<zMin)continue
      for(let j=0;j<R-1;j++){
        const a=i*R+j,b=ni*R+j,c=i*R+j+1,d=ni*R+j+1
        idx.push(a,c,b,b,c,d)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
    geo.setIndex(idx);geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,mat);mesh.name=name;grp.add(mesh)
  }
  const wg=ctx.group(P.name)
  // 1) Low-poly beveled displacement collar: bright foam meniscus cresting at -0.40 and tapering smoothly into the basin
  addStrip(wg,[
    {off:-.30,yfn:()=>surfTop+.12,c:new T.Color('#f4fffc')},
    {off:.16,yfn:()=>surfTop+.075,c:new T.Color('#e6fcf7')},
    {off:.68,yfn:(x,z)=>ringY(x,z)+.004,c:new T.Color('#b8f0e6')},
    {off:1.25,yfn:()=>wy+.01,c:new T.Color('#5ec4bc')},
  ],new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.04,emissive:'#0d4245',emissiveIntensity:.35,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),'waterCollar')
  // 2) Subtle flat waterline contact ripple rings right at basin surface (+0.01 m, zero z-fighting), broken at the pontoon
  const ripMat=(op)=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:op,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5})
  addStrip(wg,[
    {off:1.15,yfn:ringY,c:new T.Color('#e4fcf7')},
    {off:1.55,yfn:ringY,c:new T.Color('#a6e8df')},
  ],ripMat(.78),'waterRippleInner',85.1)
  addStrip(wg,[
    {off:2.05,yfn:ringY,c:new T.Color('#c8f6ee')},
    {off:2.38,yfn:ringY,c:new T.Color('#86d8d0')},
  ],ripMat(.52),'waterRippleOuter',85.2)
  // 3) Small contact rings where the outer bow tentacles touch open water flanking the pontoon
  const bowRip=new T.MeshBasicMaterial({color:'#d8faf2',transparent:true,opacity:.65,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5})
  for(const [rx,rz,r0,r1] of [[wx-4.5,86.6,.9,1.2],[wx+4.2,86.6,.85,1.15]]){
    const m=new T.Mesh(new T.RingGeometry(r0,r1,16),bowRip)
    m.rotation.x=-Math.PI/2;m.position.copy(V(rx,ringY(rx,rz),rz));m.name='bowRipple';wg.add(m)
  }
 }
 // front mass spilling over the pontoon & quay edge, curled on the water
 const mouth=(rr,ang)=>P.W([11.4+rr*sin(.3)*cos(ang),-1.3+rr*cos(.3)*cos(ang),rr*sin(ang)])
 for(let i=0;i<17;i++){
   const r=mouth(.4+randomAt(i+9)*2.8,i*2.4)
   limb(P.M,crawl(r,{az:yaw+(randomAt(i)-.5)*1.5,L:11+randomAt(i+3)*10,th0:.15+randomAt(i+5)*.3,th1:.8,curl:2,wob:.45,ph:i*1.7,rad:.46-.1*randomAt(i+2),g,lay:true,planCurl:(randomAt(i+8)>.5?1:-1)*(4.2+randomAt(i)*1.6),turn:(randomAt(i+11)-.5)*.5,n:46,u0:.6}),taper(.46-.1*randomAt(i+2),.9),ramp(PINKS[i%4][0],PINKS[i%4][1],1.3))
 }
 // aft tentacles floating, a little lilac
 for(let i=0;i<6;i++){
   const r=P.W([-13.3,-1+randomAt(i)*1.2,(randomAt(i+4)-.5)*3.2])
   limb(P.M,crawl(r,{az:yaw+Math.PI+(randomAt(i+1)-.5)*1.1,L:7+randomAt(i+6)*6,th0:.2,th1:.7,curl:2,wob:.4,ph:i,rad:.3,g,lay:true,planCurl:(i%2?1:-1)*5,n:28}),taper(.3,.9),ramp(i%2?K.lilac:K.pink2,i%2?'#f0c0ee':K.pink3,1.3))
 }
 // two gangway tentacles from the port hatches to clear slots on the east quay (avoiding piles at 84.5/87.5/96.5/99.5 & bollards at 89/95/101)
 for(const [k,[lx,qx,qz]] of [[7,-114.6,86.2],[-1.5,-114.6,98.0]].entries()){
   const zs=surf(lx,-.9).z,hp=P.W([lx,-.9,zs+.2]),h2=P.W([lx,-.9,zs+1.2]),tgt=[qx,.22,qz]
   P.put('post',[lx,-.9,zs],[1.35,.5,1.35],K.brassD,[Math.PI/2,0,0])
   P.put('post',[lx,-.9,zs+.15],[1.05,.5,1.05],K.dark,[Math.PI/2,0,0])
   const mid=[(h2[0]+tgt[0])/2,1.08-.12*k,(h2[2]+tgt[2])/2]
   const pts=[hp,h2,[h2[0]+1.8,h2[1]-.05,h2[2]-.2*(k?-1:1)],mid,[tgt[0]-1.6,.56,tgt[2]+.1],tgt,[tgt[0]+1.4,.12,tgt[2]-.08]]
   addTube(P.M,pts,s=>.95*(1-.35*s),ramp(K.pink3,K.pink,1),{flat:.5,seg:10})
   for(const off of [-.9,.9]){
     const r=pts.map(p=>[p[0],p[1]+1.05,p[2]+off*.9])
     addTube(P.M,r.slice(1,6),()=>.07,()=>new T.Color(K.brass),{seg:5})
     for(const i of [1,2,3,5]){ctx.beam([pts[i][0],pts[i][1]+.4,pts[i][2]+off*.9],r[i],.07,K.brassD)}
   }
 }
 // pallets waiting on the south quay beside the hull's reach (seated flush at y 0.01, clear of basin.mjs tugger, planters and bollards)
 crate([-124.8,1.43,78.2],.15,[2.6,2,2],'#e08a3e');crate([-121.6,1.43,77.6],-.08,[2.4,2,2],'#3d8f9e')
 crate([-121.6,3.86,77.6],.14,[2.1,1.8,1.8],'#8a5aa8')
 flush(P)
 const n=ctx.group('nightTanglefin')
 nightRim(P,n)
 const spr=new T.SpriteMaterial({map:glowTex(),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 for(const [x,y,s] of [[-5,1.6,6],[-.6,.9,7],[4,.3,6]])for(const side of [-1,1]){
   const w=P.W([x,y,side*(surf(x,y)?.z||0)*1.1]),sp=new T.Sprite(spr);sp.position.copy(V(...w));sp.scale.set(s,s,1);n.add(sp)
 }
 const lamp=new T.PointLight('#ffb35c',200,38,2);lamp.position.copy(V(wx+9,wy+3,wz-9));n.add(lamp)
}

// ---- the second airship: the Lantern Skiff. A different build from the Tanglefin: a plum-and-peach gas-bag envelope with
// amber cinch hoops, an underslung gondola on rigging, a ducted tail propeller, cross fins and trailing rose streamers.
function skiff(P){
 const E=[0,2.2,0],R=[9.4,4.3,4.3],axX=q_(0,0,Math.PI/2)
 enamel(P,E,R,'#4a2b78','#b86fb4','#ffd7b8',20)
 enamel(P,[7.2,1.6,0],[3.1,2.6,2.6],'#7a3d7a','#f08f84','#ffe0bb',12)
 // amber cinch hoops following the envelope radius at each station
 for(const [i,x] of [-6.4,-3.4,-.4,2.6,5.4].entries()){
   const k=Math.sqrt(1-(x/R[0])**2),r=R[1]*k
   P.put('post',[x,E[1],0],[r*1.035,.55,r*1.035],i%2?K.brass:K.orange,axX)
   P.put('post',[x,E[1],0],[r*1.05,.16,r*1.05],K.brassL,axX)
 }
 // spine keel strip and a top lantern on a short mast with a coral pennant
 P.put('box',[0,E[1]+R[1]*.93,0],[10,.3,.9],K.brassD)
 P.beam([1,6.1,0],[1,9.2,0],.14,K.brassD)
 P.put('round',[1,9.5,0],[.62,.62,.62],K.glow,0,true)
 P.put('tri',[-.5,8.3,0],[2.2,1.3,.12],K.coral,[0,0,-.1])
 // gondola: a wooden cabin with lit windows, slung from four rigging lines
 const gy=-3.0
 P.put('box',[.4,gy,0],[7.2,1.9,3.0],K.wood)
 P.put('box',[.4,gy-.95,0],[7.6,.3,3.3],K.woodD)
 P.put('box',[.4,gy+.98,0],[7.8,.28,3.5],K.brassD)
 P.put('round',[4.3,gy-.1,0],[1.0,1.0,1.4],K.amber)
 for(let i=0;i<4;i++)for(const sd of [-1,1])P.put('box',[-2+i*1.7,gy+.1,sd*1.52],[.9,.8,.1],K.glow,0,true)
 for(const sx of [-2.6,3.2])for(const sz of [-1.2,1.2])P.beam([sx,gy+1.1,sz],[sx*.8,.9,sz*1.9],.13,K.brassD)
 // ducted tail propeller and cross fins
 P.put('post',[-10.3,2,0],[1.5,.5,1.5],K.brass,axX)
 P.put('round',[-9.9,2,0],[.6,.6,.6],K.brassL)
 for(let b=0;b<4;b++){
   const a=b*Math.PI/2+.5
   P.put('box',[-10.6,2+cos(a)*1.2,sin(a)*1.2],[.16,1.9,.5],K.orange,[a,0,0])
 }
 for(const [a,c] of [[0,'#2f8f87'],[Math.PI/2,'#2f8f87'],[Math.PI,'#8a4aa0'],[-Math.PI/2,'#8a4aa0']]){
   const dy=cos(a),dz=sin(a)
   P.put('tri',[-8.4,2+dy*2.9,dz*2.9],[3.4,2.6,.18],c,[a,0,Math.PI*.5])
 }
 // side sails: two folded amber vanes
 for(const sd of [-1,1]){
   P.put('tri',[1.5,.4,sd*4.7],[5.5,2.8,.2],K.amber,[sd*.5,0,.15])
   P.put('tri',[1.5,.1,sd*4.9],[3.4,1.6,.24],K.coral,[sd*.5,0,.15])
 }
 // twin glow-lamps on stalks at the bow
 for(const sd of [-1,1]){
   P.tube([[9.4,2.2,sd*1],[11.8,3.4,sd*1.6],[12.8,2.6,sd*2.2]],s=>.2-.08*s,ramp('#ff9aa8','#ffc66d'),{seg:5,step:.6})
   P.put('round',[12.8,2.4,sd*2.2],[.55,.55,.55],K.glow,0,true)
 }
 // eight rose streamers trail from the stern and belly
 for(let i=0;i<8;i++){
   const u=i/7-.5,root=[-4.5+i*1.2,gy-1,u*2.4]
   P.tube([root,[root[0]-.8,root[1]-2.2,root[2]*1.2],[root[0]-2.4,root[1]-4.4-randomAt(i)*1.6,root[2]*1.6+sin(i)],[root[0]-3.9,root[1]-6.2-randomAt(i+3)*2,root[2]*2+sin(i*2)*.7]],
     s=>.34*(1-s)+.05,ramp(PINKS[i%4][0],PINKS[i%4][1],1.1),{seg:6,step:.8})
 }
}

// ---- pose 3: far off over the western ridge, coming in to the apron -----------------------------
function flight(){
 const yaw=.75,P=pose('tanglefinFlight',[-150,46,62],yaw,-.07,.12)
 skiff(P)
 flush(P)
}

// Receiving side, fitted to the open hatch, trolley and parapet of
// model.mjs dockHall. Keep all new parts with their cutaway groups.
function receiving(){
 const {box,beam,put,group}=ctx
 const ink='#292c4b',steel='#43506b',jade='#17454e',gold='#ffa42a',burnt='#b94721',saffron='#ff7c17'
 const roller=(x,y,z,r,l,col)=>put('post',x,y,z,r,l,r,col,Math.PI/2)
 group('shell0')
 // Recessed shutters, roller drives and tied return lines on the north wall.
 // Keep the full length of the original luminous slit exposed.
 for(let i=0;i<=5;i++){
   const x=-63.2+i*3.5
   for(const dx of [-.26,.26]){
     box(x+dx,6.06,85.09,.13,12.05,.22,jade)
     box(x+dx,6.03,85.22,.074,11.97,.045,'#458075')
   }
   box(x,11.99,85.27,.89,1.01,.5,jade)
   box(x,10.32,85.25,.77,.32,.45,ink)
   box(x,5.52,85.24,.76,.28,.42,ink)
   if(i===5)continue
   const cx=x+1.75
   box(cx,7.54,84.49,2.79,5.88,.14,'#121e35')
   for(const side of [-1,1]){
     const xp=cx+.649*side
     box(xp,7.45,84.61,1.24,5.46,.16,'#26515a')
     for(const sy of [-1,1])beam([cx+side*1.21,7.5+sy*2.56,84.72],[cx+side*.13,7.5,84.72],.061,'#58918b')
     box(xp,7.49,84.72,1.22,.13,.13,jade)
     roller(cx+side*1.05,10.07,84.81,.275,.36,ink)
   }
   for(const [t,len,r,c] of [[0,2.66,.157,ink],[0,.65,.174,'#68ada1'],[-1,.48,.22,K.brassD],[1,.48,.22,K.brassD],[-.72,.1,.202,K.brass],[.72,.1,.202,K.brass]]){
     put('post',cx+t,10.11,85,r,len,r,c,0,0,Math.PI/2)
   }
   box(cx,12.1,84.73,1.42,.34,.62,ink)
   box(cx,12.04,85.08,1.14,.16,.095,burnt)
   box(cx,12.05,85.14,.89,.11,.037,'#ffcd50',0,0,0,true)
   for(const sx of [-.62,.62])put('round',cx+sx,12.05,85.12,.06,.06,.05,K.tealB,0,0,0,true)
 }
 box(-54.55,5.46,85.03,20.55,.24,1.21,steel)
 for(const h of [5.86,6.44])box(-54.55,h,85.62,20.55,.082,.08,gold)
 for(let i=0;i<=10;i++)box(-64.8+i*2.05,5.98,85.64,.085,1.05,.09,ink)
 group('roof')
 // Parapet service bridge with spill rail and a flexible power umbilical.
 box(-54.68,13.59,83.31,18.52,.18,1.48,steel)
 for(let i=0;i<=11;i++){
   const x=-63.91+i*1.68
   box(x,13.31,83.2,.15,.61,1.15,ink)
   box(x,14.06,84.17,.091,.91,.095,K.brassD)
   box(x,13.65,84.37,.28,.24,.14,K.brass)
 }
 for(const h of [13.99,14.48])box(-54.67,h,84.18,18.55,.07,.08,gold)
 const line=[[-63.7,15.32,83.09],[-63.78,15.24,83.97],[-63.76,14.84,84.52],[-63.64,13.69,84.77],[-63.34,13.18,84.84],[-62.86,13.16,84.84],[-62.47,13.52,84.83],[-62.25,14.51,84.48]]
 roller(-63.7,15.32,83.19,.39,1.1,ink)
 for(let i=1;i<line.length;i++){
   beam(line[i-1],line[i],.133,i%2?'#ae4748':'#803752')
   beam(line[i-1],line[i].map((v,k)=>v*.21+line[i-1][k]*.79),.158,i%2?gold:ink)
 }
 // Deep open web below the existing bridge beam. The drum traverses
 // both rails and four guide lines terminate on the original skid.
 for(const z of [72.5,75.5]){
   box(-54.5,19.12,z,19.61,.25,.52,burnt)
   box(-54.5,19.28,z,19.61,.105,.55,saffron)
   box(-54.5,20.87,z,19.61,.17,.88,gold)
   for(let k=0;k<22;k++){
     const x=-64.3+(k+.5)*19.6/22
     box(x,19.78,z,.21,1.51,.41,k%2?saffron:'#de5a20',0,0,k%2?.705:-.705)
   }
   for(const x of [-55.47,-53.53]){
     roller(x,20.91,z,.34,1.06,ink)
     roller(x,20.91,z,.212,1.14,gold)
   }
   for(const x of [-64.01,-44.99])box(x,20.02,z,.53,1.83,.95,'#d96521')
 }
 box(-54.5,20.21,76,2.61,1.46,.47,steel)
 box(-54.5,20.28,76.26,2.21,1.03,.14,ink)
 drops(-54.5,20.18,76.36,0,1.52)
 roller(-54.5,19.32,75.73,.43,1.03,burnt)
 roller(-54.5,19.32,75.82,.31,1.08,gold)
 for(const k of [-1,1])for(const j of [-1,1]){
   const x=-54.5+k*1.44,z=74+j*1.26
   beam([-54.5+k*.83,19.81,74+j*1.32],[x,15.83,z],.052,ink)
   box(x,15.78,z,.23,.34,.19,gold)
   box(x,15.67,z,.32,.19,.23,ink)
 }
 box(-54.5,15.62,74,3.14,.21,2.82,ink)
 box(-54.5,15.68,74,3.18,.115,2.85,gold)
 for(const [k,h,c] of [[-1,.9,'#16bcbc'],[1,1.2,gold]]){
   const x=-54.5+k*.69
   box(x,15.81+h*.5,74.66,1.31,h+.06,1.31,c)
   box(x,15.83+h,74.66,1.36,.15,1.36,'#ffca5c')
   for(const j of [-1,1])box(x+j*.45,15.85+h*.5,74.66,.084,h+.19,1.4,ink)
   for(const sx of [-.65,.65])for(const sz2 of [-.65,.65])box(x+sx,15.83+h,74.66+sz2,.14,.16,.14,K.brassL)
   drops(x,15.76+h*.44,75.34,0,.65)
 }
 // Pilot lights on the upper corners stand clear of the hatch leaves.
 for(const x of [-64.08,-44.93]){
   roller(x,20,82.16,.38,.68,burnt)
   put('round',x,20,82.57,.29,.29,.2,K.glow,0,0,0,true)
 }
 group('peopleRoof')
 dispatch(-53.3,-1,'#bb5eec','#7537af',true)
 dispatch(-57.52,1,'#41daca','#197d8d',false)
}
function dispatch(x,f,skin,shadow,wave){
 // The two dockhands face one another, their fin crests swept back.
 const {put,beam}=ctx
 const pt=(u,h,d=0)=>[x+f*u,13.69+h,83.36+d]
 const part=(kind,u,h,d,w,b,z,c,roll=0)=>put(kind,...pt(u,h,d),w,b,z,c,0,0,f*roll)
 const ball=(u,h,d,w,b,z,c)=>part('round',u,h,d,w,b,z,c)
 const limb=(a,b,r,c)=>beam(pt(...a),pt(...b),r,c)
 const ink='#26203e',gold='#ff9e12'
 for(const k of [-1,1]){
   limb([k*.13,.62],[k*.18,.13],.104,'#40306d')
   ball(k*.19+.035,.093,.025,.17,.102,.19,ink)
   part('post',k*.17,.2,0,.12,.068,.12,gold)
 }
 part('flute',0,.8,0,.34,.66,.25,gold)
 part('post',0,.62,0,.329,.088,.255,'#fff7be')
 for(const d of [-.12,.12])part('box',.12,.86,d,.14,.42,.045,'#fff7be')
 part('post',0,1.12,0,.217,.122,.199,ink)
 for(let k=0;k<3;k++){
   const u=-.19-k*.012,h=1.42+k*.132
   ball(u-.17,h-.066,.01,.37,.11,.128,k?skin:shadow,.44-k*.36)
 }
 ball(.047,1.43,0,.427,.37,.344,skin)
 for(const d of [-.2,.2]){
   ball(.34,1.465,d,.118,.153,.09,ink)
   ball(.393,1.527,d+.06,.042,.045,.027,'#fffad0')
 }
 limb([-.2,1.02,.03],[-.39,.77,.14],.095,ink)
 limb([-.39,.77,.14],[-.5,.68,.28],.096,shadow)
 ball(-.49,.69,.28,.117,.127,.1,skin)
 const tip=wave?[.75,1.51,.14]:[.45,1.02,.26]
 limb([.18,1.01,.1],[.5,1.09,.2],.106,ink)
 limb([.47,1.08,.2],tip,.087,shadow)
 ball(...tip,.126,.15,.115,skin)
 if(wave){
   for(const u of [.67,.77,.87])limb([.75,1.57,.14],[u,1.74-.18*Math.abs(u-.77),.13],.046,skin)
   // Miniature brass comm-headset + glowing cyan mic tip on waving dispatcher
   ball(.04,1.46,.34,.09,.12,.06,K.brass)
   limb([.04,1.44,.34],[.34,1.34,.22],.025,K.brassD)
   put('round',...pt(.36,1.33,.21),.04,.04,.04,'#61f8d8',0,0,0,true)
 }else{
   part('box',.54,1.18,.085,.08,.41,.44,ink,-.27)
   put('box',...pt(.49,1.21,.085),.063,.32,.4,'#61f8d8',0,0,f*-.27,true)
   part('box',.44,1.28,.085,.02,.04,.28,'#fff9d6',-.27)
 }
}

export default function build(){
 hover();water();flight();receiving()
}

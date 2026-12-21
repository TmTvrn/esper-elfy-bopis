// Back-of-house overhaul seat: tanglefin. Called once from boh.mjs before ctx.finish().
// The Tanglefin is the store's freight carrier (Critter ref 178): a riveted green hull, a spired cabin, a paddle
// wheel, orange eye stalks, a mass of pink front tentacles and an original alien lookout riding on top.
// Three poses share one hull builder: hover-unload over the apron, water-landed in the freight basin, and a
// distant approach from the west. Coordinates are x, height, north (plan metres); the hull is built in a local
// frame (x forward to the bow, y up, z to port) and carried into the world by a pose transform.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'
import {ANCHOR} from './boh.mjs'

// 60 / 30 / 10: green and teal hull, pink tentacles and sacs, amber light and orange eyes.
const K={hull:'#2f6f58',hullD:'#1d4a42',hullL:'#4a9a72',keel:'#173836',brass:'#d9ab5b',brassD:'#a47a3c',iron:'#2a2c3d',
 pink:'#ff8fa8',pink2:'#f2708f',pink3:'#ffb4a6',lilac:'#cf8fd0',lilac2:'#a77fd6',orange:'#ff8a3a',orangeD:'#d9622b',
 cream:'#fbe6d3',amber:'#ffb845',glow:'#ffe3a1',dark:'#2a1426',maw:'#40142a',sac:'#f6d3b6',fin:'#5db596',finD:'#2f7a68',
 steam:'#efe5ea',wood:'#b8905c',woodD:'#8a6a42'}
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const sstep=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
const q_=(rx=0,ry=0,rz=0)=>new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'XYZ'))
const faceQ=n=>new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(n[0],n[1],-n[2]).normalize())

// ---- one merged, vertex-coloured mesh per pose for every tentacle and stalk ---------------------
const mesher=()=>({pos:[],col:[],idx:[],n:0})
function addTube(M,pts,rfn,cfn,{seg=8,flat=1,step=.55}={}){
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
     M.pos.push(p.x+o.x,p.y+o.y,p.z+o.z);M.col.push(c.r,c.g,c.b)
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
const wormMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide,emissive:'#3a1228'})
// A tentacle tube with a small lit bulb at the tip: reads as a sucker pad by day and a glow-tip at night.
function limb(M,pts,rfn,cfn,opt,bulb=.22){
 addTube(M,pts,rfn,cfn,opt)
 const t=pts[pts.length-1];if(bulb)ctx.put('seed',t[0],t[1],t[2],bulb,bulb,bulb,'#ffb0c8',0,0,0,true)
}
function flush(P){
 const g=new T.BufferGeometry(),M=P.M
 g.setAttribute('position',new T.Float32BufferAttribute(M.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(M.col,3))
 g.setIndex(M.idx);g.computeVertexNormals()
 const m=new T.Mesh(g,wormMat);m.name='tentacles';ctx.group(P.name).add(m)
}

// ---- a pose: local hull frame -> world ---------------------------------------------------------
function pose(name,o,yaw,pitch=0,roll=0){
 const q=q_(0,yaw,0).multiply(q_(0,0,pitch)).multiply(q_(roll,0,0)),O=V(...o)
 const W=l=>{const v=new T.Vector3(l[0],l[1],-l[2]).applyQuaternion(q).add(O);return [v.x,v.y,-v.z]}
 const Wd=l=>{const v=new T.Vector3(l[0],l[1],-l[2]).applyQuaternion(q);return [v.x,v.y,-v.z]}
 const P={name,o,yaw,q,W,Wd,M:mesher(),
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
function section(x){
 let best={cy:0,ry:0,rz:0}
 for(const {c,r} of HE){const a=(x-c[0])/r[0];if(Math.abs(a)>=1)continue;const f=Math.sqrt(1-a*a);if(r[1]*f>best.ry)best={cy:c[1],ry:r[1]*f,rz:r[2]*f}}
 return best
}
// Round window: brass bezel, lit glass, a brighter core. Lit parts read in grey as the lightest value on the hull.
function port(P,x,y,side,r,core=true){
 const s=surf(x,y,side);if(!s)return
 const nq=faceQ(s.n),at=d=>[x+s.n[0]*d,y+s.n[1]*d,s.z+s.n[2]*d]
 P.put('post',at(.02),[r*1.3,.42,r*1.3],K.brassD,nq)
 P.put('post',at(.2),[r,.42,r],K.amber,nq,true)
 if(core)P.put('post',at(.32),[r*.52,.4,r*.52],K.glow,nq,true)
}
function pod(P,x,y,side,r){
 const s=surf(x,y,side);if(!s)return
 P.put('seed',[x+s.n[0]*r*.5,y+s.n[1]*r*.5,s.z+s.n[2]*r*.5],[r,r*.85,r],K.orange)
 P.put('seed',[x+s.n[0]*r*1.3,y+s.n[1]*r*1.3,s.z+s.n[2]*r*1.3],[r*.4,r*.4,r*.4],K.amber,0,true)
}
function eye(P,c,r,look,iris=K.orange){
 const l=Math.hypot(...look),d=look.map(v=>v/l)
 P.put('seed',c,[r,r,r],K.cream)
 P.put('seed',c.map((v,i)=>v+d[i]*r*.55),[r*.62,r*.62,r*.62],iris)
 P.put('seed',c.map((v,i)=>v+d[i]*r*.92),[r*.3,r*.3,r*.3],K.dark)
}

function hull(P,o={}){
 const {finDroop=-.3,steam=true,look=[1,-.4,.2]}=o
 // body: two overlapping bulbs, a darker belly and a keel
 P.put('seed',[-3.5,.4,0],[10.2,5.3,6.4],K.hull)
 P.put('seed',[2.5,-.4,0],[8.2,4.4,5.2],K.hull)
 P.put('seed',[-2.5,-2.9,0],[9,2.8,5.3],K.hullD)
 P.put('box',[-1,-5.0,0],[17,.5,1.6],K.keel)
 P.put('box',[-12.2,-.5,0],[1.6,2,1.4],K.hullD)
 P.put('seed',[-13.4,.2,0],[2.2,2.6,2.2],K.hullL) // stern knuckle
 // panel bands with riveted rows
 for(const [i,x] of [-11,-8.2,-5.4,-2.6,.2,3,5.8].entries()){
   const s=section(x),brass=i%2===0
   P.put('band',[x,s.cy,0],[s.rz*1.035,s.ry*1.035,brass?26:40],brass?K.brass:K.hullL,[0,Math.PI/2,0])
   if(brass)for(let a=0;a<22;a++){
     const t=a/22*tau
     for(const dx of [-.62,.62])P.put('seed',[x+dx,s.cy+s.ry*1.04*sin(t),s.rz*1.04*cos(t)],[.14,.14,.14],K.brassD)
   }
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
 for(let i=-2;i<=2;i++)P.put('box',[8.15,3.0,i*1.05],[.3,.9,.82],K.amber,[0,0,-.42],true)
 // flank windows: three big rounds on a diagonal, two rows of portholes
 for(const side of [-1,1]){
   port(P,-5,1.6,side,1.45);port(P,-.6,.9,side,1.7);port(P,4,.3,side,1.45)
   for(let x=-11;x<=8;x+=2.2)port(P,x,-2,side,.42,false)
   for(let x=-10;x<=7;x+=2.5)if(Math.abs(x+.6)>3)port(P,x,3.3,side,.34,false)
   for(const [x,y,r] of [[-8,0,.55],[7,-.2,.5],[-2.5,-1.1,.5],[2,-1.5,.5],[9.2,1.2,.45]])pod(P,x,y,side,r)
 }
 // lift: float bladders strapped to the flanks, swept fins and a tail
 for(const side of [-1,1])for(const [x,y,r] of [[-9.5,2.4,1.7],[-5.6,3.8,1.9],[-1.2,4.0,1.8],[3,3.4,1.5]]){
   const s=surf(x,y,side);if(!s)continue
   const c=[x+s.n[0]*r*.38,y+s.n[1]*r*.38,s.z+s.n[2]*r*.38]
   P.put('seed',c,[r*1.15,r*.85,r*.85],i_(x)?K.sac:K.pink3)
   P.put('band',[c[0],c[1],c[2]],[r*.88,r*.9,16],K.brassD,[0,Math.PI/2,0])
 }
 for(const side of [-1,1]){
   const rx=side>0?-Math.PI/2+finDroop:Math.PI/2-finDroop
   P.put('half',[-4.2,-2.4,side*4.6],[8,6.4,.4],K.fin,q_(0,.28*side,0).multiply(q_(rx)))
   P.put('half',[-4.2,-2.38,side*4.6],[5.4,4.2,.46],K.finD,q_(0,.28*side,0).multiply(q_(rx)))
   P.put('half',[-12.3,.6,side*1.2],[4,3.4,.3],K.fin,q_(0,.15*side,0).multiply(q_(side>0?-Math.PI/2+.1:Math.PI/2-.1)))
 }
 P.put('saw',[-11.6,4.9,0],[-4.2,4.2,.35],K.finD)
 P.put('saw',[-11.3,5.0,0],[-2.8,2.8,.45],K.fin)
 // belly cargo hatch and work lamp
 P.put('box',[1.5,-4.6,0],[5.2,.35,3.2],K.keel)
 P.put('box',[1.5,-4.82,0],[3.6,.2,2],K.amber,0,true)
 // spired cabin: plinth, three drums, cornices, windows, pinnacles and finial
 const X=-2.2,Y=top(X)-.2,tiers=[[4.1,.7,K.hullD],[3.3,2.5,K.hull],[3.75,.34,K.brass],[2.5,2.1,K.hull],[2.95,.3,K.brass],[1.7,1.5,K.hullL]]
 let y=Y
 const lv=[]
 for(const [r,h,c] of tiers){P.put('post',[X,y+h/2,0],[r,h,r],c);lv.push(y);y+=h}
 for(let a=0;a<8;a++){
   const t=a/8*tau+.2
   P.put('box',[X+3.32*cos(t),lv[1]+1.35,3.32*sin(t)],[.34,1.5,1],K.amber,[0,Math.PI/2+t,0],true)
   if(a%2===0)P.put('box',[X+2.52*cos(t+.4),lv[3]+1.1,2.52*sin(t+.4)],[.3,1.1,.8],K.glow,[0,Math.PI/2+t+.4,0],true)
 }
 for(let a=0;a<6;a++){
   const t=a/6*tau
   P.put('box',[X+3.95*cos(t),lv[2]+.52,3.95*sin(t)],[.55,.45,.55],K.brass,[0,Math.PI/2+t,0])
   P.put('spire',[X+2.5*cos(t+.5),lv[4]+1.2,2.5*sin(t+.5)],[.5,2.4,.5],K.brassD)
 }
 P.put('spire',[X,y+1.9,0],[2,3.8,2],K.orangeD)
 P.put('band',[X,y+.3,0],[1.95,1.95,26],K.brass,[Math.PI/2,0,0])
 P.put('spire',[X,y+4.9,0],[.3,2.8,.3],K.brassD)
 P.put('seed',[X,y+6.5,0],[.5,.5,.5],K.orange)
 P.put('seed',[X,y+6.5,0],[.24,.24,.24],K.amber,0,true)
 // chimneys with flared lips and steam
 for(const [x,z,h] of [[-6.2,1.9,3.8],[-6.9,-.1,3.1],[-6.2,-2,3.5]]){
   const b=top(x,z)-.3
   P.put('post',[x,b+h/2,z],[.42,h,.42],K.iron,[0,0,.1])
   P.put('flute',[x-.2,b+h+.1,z],[.72,.7,.72],K.iron,[Math.PI,0,.1])
   P.put('band',[x-.1,b+h*.55,z],[.46,.46,10],K.brass,[Math.PI/2,0,.1])
   if(steam)for(let i=0;i<3;i++)P.put('round',[x-.9-i*1.3,b+h+1.2+i*.8,z+.15*i],[.5+i*.3,.42+i*.25,.5+i*.3],K.steam)
 }
 // paddle wheel on a trestle at the stern
 const hx=-10,hy=8.3
 P.put('post',[hx,hy,0],[.55,3.6,.55],K.brass,[Math.PI/2,0,0])
 for(const z of [-1.5,1.5]){
   P.put('band',[hx,hy,z],[3.3,3.3,8],K.brass)
   for(let a=0;a<8;a++){const t=a/8*tau;P.beam([hx,hy,z],[hx+3.3*cos(t),hy+3.3*sin(t),z],.1,K.brassD)}
 }
 for(let a=0;a<8;a++){const t=a/8*tau+.2;P.put('box',[hx+3.05*cos(t),hy+3.05*sin(t),0],[1,.16,3.2],K.orangeD,[0,0,t])}
 for(const z of [-2.4,2.4]){P.beam([hx,hy,z*.6],[hx+1.8,top(hx+1.8,z)-.2,z*1.3],.17,K.iron);P.beam([hx,hy,z*.6],[hx-1.6,top(hx-1.6,z)-.2,z*1.3],.17,K.iron)}
 // eye stalks (merged tubes) and a pair of aft booms
 const orange=ramp(K.orangeD,K.orange)
 P.tube([[9.8,2.6,1.9],[11.2,5.1,2.5],[13.4,6.6,3.6],[14.8,6.5,4.8],[15.3,5.1,5.2]],s=>.32-.1*s,orange)
 eye(P,[15.3,4.3,5.3],1.15,look,K.orange)
 P.tube([[1.2,3.9,-2.8],[1.4,6.4,-3.6],[2.1,8.6,-4.2],[2.9,9.7,-3.6]],s=>.28-.08*s,orange)
 eye(P,[3.1,10.0,-3.5],.9,look,K.pink2)
 P.tube([[-4.3,3,3.8],[-4.6,5.2,4.9],[-3.9,7.2,5.4]],s=>.24-.06*s,orange)
 eye(P,[-3.8,7.6,5.4],.62,look,K.orange)
 for(const side of [-1,1]){
   P.tube([[-10.5,.2,side*4.6],[-12.6,1.6,side*6.4],[-15.2,2.2,side*7.2],[-16.8,1.7,side*7.4]],s=>.62-.22*s,ramp(K.hullL,K.orangeD))
   P.put('seed',[-17,1.6,side*7.4],[1,1,1],K.orange)
   P.put('seed',[-17.7,1.6,side*7.4],[.55,.55,.55],K.amber,0,true)
 }
 lookout(P)
}
const i_=x=>Math.floor(x*.7)%2===0

// ---- the lookout: an original alien "peeper" on a spring neck, tripod legs, three eyes and a pennant ----
function lookout(P){
 const S=1.4,bx=4.5,bz=1.1,by=top(bx,bz)-.05
 const at=(x,y,z=0)=>[bx+x*S,by+y*S,bz+z*S]
 const pp=(kind,l,s,c,rot,lit)=>P.put(kind,l,s.map(v=>v*S),c,rot,lit)
 for(let i=0;i<3;i++){
   const t=i/3*tau+.5,fx=cos(t)*1.05,fz=sin(t)*1.05
   P.beam(at(0,1,0),at(fx,.1,fz),.1*S,K.orangeD)
   pp('seed',at(fx,.1,fz),[.3,.16,.3],K.brass)
 }
 pp('seed',at(0,1.55),[.68,.78,.68],K.orange)
 pp('seed',at(.3,1.4),[.42,.52,.46],K.cream)
 for(let i=0;i<7;i++)pp('post',at(.05*i*i*.18,2.1+i*.2),[i%2?.2:.3,.13,i%2?.2:.3],i%2?K.pink2:K.orange)
 pp('seed',at(.4,3.7),[.64,.56,.62],K.orange)
 for(const [x,y,z] of [[.85,4.2,.45],[.85,4.2,-.45],[.45,4.65,0]]){
   P.beam(at(.4,3.8,0),at(x-.15,y-.1,z),.06*S,K.orangeD)
   eye(P,at(x,y,z),.3*S,[1,-.1,z],K.pink2)
 }
 for(const [i,rx] of [-.9,-.45,0,.45,.9].entries())
   pp('tri',at(-.1,3.95,rx*.5),[.5,1.0,.1],i%2?K.fin:K.pink,q_(rx*.5,0,.55))
 P.beam(at(.45,4.2,0),at(.2,5.35,0),.04*S,K.brassD)
 pp('seed',at(.2,5.45),[.2,.2,.2],K.amber,0,true)
 P.tube([at(.3,1.9,.6),at(.8,2.2,.95),at(1.1,2.6,.9)],s=>(.1-.03*s)*S,ramp(K.orangeD,K.orange))
 P.beam(at(1.1,1.5,.9),at(1.1,3.7,.9),.04*S,K.brass)
 pp('tri',at(1.1,3.2,.9),[.6,1.0,.04],K.pink,[0,0,-Math.PI/2])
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
function wrap(root,cr,{loops=1.1,side=1,ph=0,sag=.6}={}){
 const [cx,cy,cz]=cr.c,[sx,sy,sz]=cr.sz,yw=cr.yaw
 const ring=(a,lift)=>{
   const c=cos(a),s=sin(a),x=(sx/2+.34)*Math.sign(c)*Math.abs(c)**.5,z=(sz/2+.34)*Math.sign(s)*Math.abs(s)**.5
   return [cx+x*cos(yw)-z*sin(yw),cy+lift,cz+x*sin(yw)+z*cos(yw)]
 }
 const a0=Math.atan2(root[2]-cz,root[0]-cx)-yw,K8=Math.round(8*loops)
 const e=ring(a0,sy*.2),dx=e[0]-root[0],dy=e[1]-root[1],dz=e[2]-root[2],len=Math.hypot(dx,dz)||1
 const pts=[root,[root[0]+dx*.38-dz/len*sag*sin(ph),root[1]+dy*.38,root[2]+dz*.38+dx/len*sag*sin(ph)],[root[0]+dx*.74,root[1]+dy*.76-.2,root[2]+dz*.74]]
 for(let j=0;j<=K8;j++)pts.push(ring(a0+side*j*Math.PI/4,sy*(.2+.3*j/K8)))
 const ae=a0+side*(K8+1.4)*Math.PI/4
 pts.push(ring(ae,sy/2+.5),ring(ae+side*.9,sy/2+.95))
 return pts
}
// Pallet: wooden deck and runners, a cardboard-coloured crate, two straps and a lid.
function crate(c,yaw,sz,col,strap='#3b2a45'){
 const [x,y,z]=c,[w,h,d]=sz,put=ctx.put
 put('box',x,y-h/2-.08,z,w+.3,.14,d+.3,K.wood,0,yaw,0)
 for(const k of [-1,0,1])put('box',x+k*(w/2-.2)*cos(yaw),y-h/2-.28,z+k*(w/2-.2)*sin(yaw),.3,.28,d+.3,K.woodD,0,yaw,0)
 put('box',x,y,z,w,h,d,col,0,yaw,0)
 for(const k of [-1,1])put('box',x,y+k*h*.27,z,w+.07,.2,d+.07,strap,0,yaw,0)
 put('box',x,y+h/2+.05,z,w+.12,.12,d+.12,'#e6c89a',0,yaw,0)
}
let shadowTex
function shadow(grp,x,z,rx,rz,yaw,y=.07,op=.5){
 if(!shadowTex){
   const cv=document.createElement('canvas');cv.width=cv.height=128
   const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'rgba(12,8,28,1)');g.addColorStop(.55,'rgba(12,8,28,.55)');g.addColorStop(1,'rgba(12,8,28,0)')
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
const PINKS=[['#d04f78','#ff9ab0'],['#e0607f','#ffa8b4'],['#ee7090','#ffb8b0'],['#cf5a8f','#ff9cc0']]

// ---- pose 1: hover-unload over the apron --------------------------------------------------------
// Plan seat: the viaduct crosses the apron at y 10.6-11.8 (train envelope to y 15.5), so the hull centre rides at y 23 and its
// bottom stays above 17.5. The bow faces west-south-west so the tentacles come down on the open side of the track
// (x < -97), beside the swept envelope rather than across it; two front hoist/guide tentacles reach underneath the viaduct
// (y <= 8.6, clear of the 9.6 m envelope soffit) to grip the hanging pallet over the hover pad at ANCHOR.hover (-91, 70).
const HOVER=[-91,23,70]
function hover(){
 const base=HOVER,yaw=3.4
 const P=pose('tanglefinHover',base,yaw,-.03,.025);void 0
 hull(P,{finDroop:-.28,look:[.5,-.6,-.2]})
 const hv=[cos(yaw),sin(yaw)],g=(x,z)=>.04
 const mouth=(rr,ang)=>P.W([11.4+rr*sin(.3)*cos(ang),-1.3+rr*cos(.3)*cos(ang),rr*sin(ang)])
 // pallets: three held in the air, one being set down flush on the apron (y 0.04), and three stacked in the clear west pocket
 const hold=[
   {c:[-103.6,13.6,62.6],yaw:.45,sz:[3,2.1,2.1],col:'#3d8f9e',n:3},
   {c:[-107.4,8.4,58.2],yaw:-.5,sz:[2.6,2,2.2],col:'#e08a3e',n:3},
   {c:[-103.0,5.2,69.8],yaw:.18,sz:[3.0,2.1,2.1],col:'#b98a52',n:3},
 ]
 // runner bottom is c[1] - sz[1]/2 - 0.42; set c[1] = 1.66 so runners sit flush on apron TOP.A = 0.04 (lid top = 2.97)
 const set={c:[-105.6,1.66,66.4],yaw:-.2,sz:[3.2,2.4,2.2],col:'#8a5aa8'}
 for(const h of hold)crate(h.c,h.yaw,h.sz,h.col)
 crate(set.c,set.yaw,set.sz,set.col)
 // grounded west-apron stacks clear of dock.mjs cargo pods (z <= 63.5) and gate house (x <= -109): runner bottom = 0.04 / 2.77
 crate([-106.8,1.56,73.6],.1,[3,2.2,2.2],'#b98a52');crate([-106.8,4.24,73.6],.2,[2.6,2.1,2],'#3d8f9e')
 crate([-103.8,1.46,74.2],-.25,[2.4,2,2],'#e08a3e')
 let t=0
 for(const h of hold)for(let k=0;k<h.n;k++){
   const r=mouth(.8+rnd(t)*2.2,t*2.3+1)
   limb(P.M,wrap(r,h,{loops:.9+.35*k,side:k%2?1:-1,ph:t,sag:1}),taper(.5-.04*k,.35),ramp(PINKS[k][0],PINKS[k][1],1),{seg:8})
   t++
 }
 // two front tentacles gripping and setting down the west-apron crate (`set`, lid top y = 2.97) with flush tip contact
 {const sc=cos(set.yaw),ss=sin(set.yaw),spt=(lx,ly,lz)=>[set.c[0]+lx*sc-lz*ss,set.c[1]+ly,set.c[2]+lx*ss+lz*sc]
  const r0=mouth(1.5,.5),r1=mouth(2.2,-2.5)
  const mid0=[(r0[0]+set.c[0])/2+.6,(r0[1]+set.c[1])/2+1.2,(r0[2]+set.c[2])/2-.6]
  const mid1=[(r1[0]+set.c[0])/2+.4,(r1[1]+set.c[1])/2+1.0,(r1[2]+set.c[2])/2+.8]
  limb(P.M,[r0,[r0[0]*.68+mid0[0]*.32,r0[1]*.68+mid0[1]*.32,r0[2]*.68+mid0[2]*.32],mid0,
    spt(2.05,1.8,-.65),spt(1.86,.45,-.55),spt(1.76,1.36,-1.24),spt(1.12,1.48,-.75),spt(.55,1.46,-.35)],
    taper(.52,.52),ramp(PINKS[0][0],PINKS[0][1]),{seg:8},.15)
  limb(P.M,[r1,[r1[0]*.68+mid1[0]*.32,r1[1]*.68+mid1[1]*.32,r1[2]*.68+mid1[2]*.32],mid1,
    spt(-.15,2.0,1.55),spt(-.40,.50,1.36),spt(-1.30,1.38,1.32),spt(-.95,1.48,.72),spt(-.45,1.46,.30)],
    taper(.50,.52),ramp(PINKS[1][0],PINKS[1][1]),{seg:8},.15)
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
 // idle bundle: thick roots, long slow droops, tips curled back under
 for(let i=0;i<26;i++){
   const r=mouth(.4+rnd(i+9)*2.7,i*2.4)
   limb(P.M,crawl(r,{az:yaw+(rnd(i)-.5)*1.1,L:11+rnd(i+3)*11,th0:.2+rnd(i+5)*.4,th1:1.35+rnd(i)*.15,curl:3.8+rnd(i+7)*2.4,wob:.6,ph:i*1.7,rad:.5-.12*rnd(i+2),g}),taper(.5-.12*rnd(i+2),.9),ramp(PINKS[i%4][0],PINKS[i%4][1],1.3))
 }
 // trailing aft tentacles in lilac and pink
 for(let i=0;i<9;i++){
   const r=P.W([-13.3,-.6+rnd(i)*1.4,(rnd(i+4)-.5)*3.6])
   limb(P.M,crawl(r,{az:yaw+Math.PI+(rnd(i+1)-.5)*.9,L:6+rnd(i+6)*5,th0:.05,th1:1.1,curl:4.6,wob:.5,ph:i,rad:.3,g}),taper(.3,.9),ramp(i%2?K.lilac:K.pink2,i%2?'#f0c0ee':K.pink3,1.3))
 }
 flush(P)
 // contact shadows: a soft disc under the hull, smaller ones under every pallet
 const sg=ctx.group(P.name)
 shadow(sg,P.o[0]+3*cos(yaw),P.o[2]+3*sin(yaw),17,8.5,yaw,.08,.5)
 for(const h of hold)shadow(sg,h.c[0],h.c[2],2.6,2.1,h.yaw,.075,.3)
 shadow(sg,set.c[0],set.c[2],2.8,2.2,set.yaw,.075,.5)
 shadow(sg,-106.8,73.6,2.5,2.0,.1,.075,.45)
 shadow(sg,-103.8,74.2,2.1,1.9,-.25,.075,.45)
 // night: warm belly lamps and a work-light cone onto the apron
 const n=ctx.group('nightTanglefin')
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
 const P=pose('tanglefinWater',[wx,hullY,wz],yaw,0,.015);void 0
 hull(P,{finDroop:.10,steam:true,look:[1,-.5,-.3]})
 // Ground/water envelope for crawling tentacles: south quay (z <= 80, y 0.02), working pontoon (x -141.5..-120.5, z 82.2..84.8, y 0.10), water (-0.48)
 const g=(x,z)=>{
   const q=1-sstep(79.6,80.6,z)
   const p=sstep(-142.2,-141.2,x)*(1-sstep(-120.8,-119.8,x))*sstep(81.7,82.4,z)*(1-sstep(84.5,85.2,z))
   return -.48+q*(.02-(-.48))+(1-q)*p*(.10-(-.48))
 }
 // Waterline displacement collar + low-poly contact ripple rings hugging the exact hull cross-section at surfTop (-0.475).
 {const yw=surfTop-hullY,ells=[...HE,{c:[-2.5,-2.9,0],r:[9,2.8,5.3]}],N=44
  const ringY=(x,z)=>{const u=Math.hypot((x-wx)/16.12,(z-wz)/10.4);const t=sstep(.99,1.08,u);return (surfTop+.01)*(1-t)+(wy+.03)*t}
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
 for(let i=0;i<24;i++){
   const r=mouth(.4+rnd(i+9)*2.8,i*2.4)
   limb(P.M,crawl(r,{az:yaw+(rnd(i)-.5)*1.5,L:11+rnd(i+3)*10,th0:.15+rnd(i+5)*.3,th1:.8,curl:2,wob:.45,ph:i*1.7,rad:.46-.1*rnd(i+2),g,lay:true,planCurl:(rnd(i+8)>.5?1:-1)*(4.2+rnd(i)*1.6),turn:(rnd(i+11)-.5)*.5,n:46,u0:.6}),taper(.46-.1*rnd(i+2),.9),ramp(PINKS[i%4][0],PINKS[i%4][1],1.3))
 }
 // aft tentacles floating, a little lilac
 for(let i=0;i<8;i++){
   const r=P.W([-13.3,-1+rnd(i)*1.2,(rnd(i+4)-.5)*3.2])
   limb(P.M,crawl(r,{az:yaw+Math.PI+(rnd(i+1)-.5)*1.1,L:7+rnd(i+6)*6,th0:.2,th1:.7,curl:2,wob:.4,ph:i,rad:.3,g,lay:true,planCurl:(i%2?1:-1)*5,n:28}),taper(.3,.9),ramp(i%2?K.lilac:K.pink2,i%2?'#f0c0ee':K.pink3,1.3))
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
 const spr=new T.SpriteMaterial({map:glowTex(),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 for(const [x,y,s] of [[-5,1.6,6],[-.6,.9,7],[4,.3,6]])for(const side of [-1,1]){
   const w=P.W([x,y,side*(surf(x,y)?.z||0)*1.1]),sp=new T.Sprite(spr);sp.position.copy(V(...w));sp.scale.set(s,s,1);n.add(sp)
 }
 const lamp=new T.PointLight('#ffb35c',200,38,2);lamp.position.copy(V(wx+9,wy+3,wz-9));n.add(lamp)
}

// ---- pose 3: far off over the western ridge, coming in to the apron -----------------------------
function flight(){
 const yaw=.1,P=pose('tanglefinFlight',[-166,47,63],yaw,-.07,.12);void 0
 hull(P,{finDroop:-.4,steam:false,look:[1,-.1,0]})
 const g=()=>-99,mouth=(rr,ang)=>P.W([11.4+rr*sin(.3)*cos(ang),-1.3+rr*cos(.3)*cos(ang),rr*sin(ang)])
 for(let i=0;i<30;i++){
   const r=mouth(.4+rnd(i+9)*2.6,i*2.4)
   limb(P.M,crawl(r,{az:yaw+(rnd(i)-.5)*.9,L:10+rnd(i+3)*9,th0:-.05+rnd(i+5)*.3,th1:2.2+rnd(i)*.4,curl:3.2,u0:.65,wob:.5,ph:i*1.7,rad:.5-.12*rnd(i+2),g,n:36}),taper(.5-.12*rnd(i+2),.9),ramp(PINKS[i%4][0],PINKS[i%4][1],1.3))
 }
 for(let i=0;i<8;i++){
   const r=P.W([-13.3,-.6+rnd(i)*1.4,(rnd(i+4)-.5)*3.6])
   limb(P.M,crawl(r,{az:yaw+Math.PI+(rnd(i+1)-.5)*.6,L:7+rnd(i+6)*6,th0:-.1,th1:.5,curl:4,wob:.5,ph:i,rad:.3,g}),taper(.3,.9),ramp(i%2?K.lilac:K.pink2,K.pink3,1.3))
 }
 flush(P)
}

export default function build(){
 hover();water();flight()
}

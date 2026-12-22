// Art Room (#45) seat: art-skyway. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Opus walkthrough seat B, "Skyway Racer Loop": a miniature die-cast racer circuit in S8 Skyway (level 0, x 26..35.5, z 40..52, ceiling 4.4).
//
//  Launch table (SW pocket, user side south)  two decks: low 0.60 m (kid lane) and high 0.85 m (adult lane), start gates, LAP counter
//  Loop pad (x 26.7..29.0, z 45.5..48.6)      the lanes merge and run through ONE vertical loop, 1.7 m across, hung on a pad at 0.85 m
//  Climb viaduct (NW niche)                   solid ribbon-on-wall climb to the entrance gantry; nobody walks under the part below 2.4 m
//  Entrance gantry (z 51.4)                   the track crosses the open front of the room at 2.8..3.1 m, hung from the lid, lit sign above
//  Banked overhead lap                        NE corner, down the east side above the S8/W wall run, SE corner, west along z 43 (2.8 m)
//  Dive                                       back down the west edge on a viaduct wall to a catch bowl at kid height (the finish pit)
//  Night                                      edge lights on every ribbon and a lit floor lane strip from the entrance to the table
//
// The ribbon is 0.5 m wide (the brief says about 0.25 m); at 0.25 m the racers cannot be read from the corridor, so the racers are
// miniatures scaled to about 0.42 m. Clear heights above every walk route are 2.7 m or more. The old 13-hoop oval and the three orange ceiling rails
// (fittings.mjs) tangled with the lap, so fixpass cut them to three gate hoops on the z 43 straight (x 29.65, 31.5, 33.55, centre y 3.3, radius 0.7).
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
import skywayRubberBase from './materials/m09-skyway-tuggle/m09-skyway-rubber-base-256.webp?inline'
import skywayRubberNormal from './materials/m09-skyway-tuggle/m09-skyway-rubber-normal-gl-256.png?inline'

const PI=Math.PI
const C={road:'#46406e',roadD:'#2a2548',wall:'#3a3163',wallL:'#8a6fd1',wallM:'#514284',orange:'#ff8a2a',orangeH:'#ff6919',
 yellow:'#ffd23f',amber:'#ffb338',lime:'#c9f23a',pink:'#f23d9d',coral:'#ff478a',cream:'#fff1c4',ink:'#16141f',inkL:'#241e3c',
 shadow:'#1a1533',shadowD:'#120e24',blue:'#2f78ff',cyan:'#4fd3ff',cyanH:'#24e4ff',silver:'#cfd5e2',steel:'#8d97b2',
 red:'#e0261f',mint:'#5be3b0',teal:'#2bb7b0',white:'#f6f2ea'}
const HW=.25            // ribbon half width

// ---- small vector kit in plan space (x east, y up, z north) ----------------------------------------------------------------
const v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const norm=a=>a.clone().normalize()
const UP=v3(0,1,0)

function lineP(a,b,step=.14){const L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.ceil(L/step));return Array.from({length:n},(_,i)=>{const t=(i+1)/n;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]})}
// clockwise (cw=true) or anticlockwise arc round (cx,cz); angles are plan angles from +x towards +z
function arcP(cx,cz,R,a0,a1,y0,y1,step=.12){const n=Math.max(2,Math.ceil(Math.abs(a1-a0)*R/step));return Array.from({length:n},(_,i)=>{const t=(i+1)/n,a=a0+(a1-a0)*t;return [cx+R*cos(a),y0+(y1-y0)*t,cz+R*sin(a)]})}
function splP(pts,step=.13){const c=new T.CatmullRomCurve3(pts.map(p=>v3(...p)),false,'centripetal');const L=c.getLength(),n=Math.ceil(L/step);return Array.from({length:n},(_,i)=>{const p=c.getPoint((i+1)/n);return [p.x,p.y,p.z]})}

// ---- the circuit centreline --------------------------------------------------------------------------------------------------
// x0 is the loop's entry lane, LD the lateral drift that separates the strands, Z0 the loop's base-line, R its radius
const X0=27.55, LD=.65, Z0=47.25, R=.85, YB=.92
export function circuit(){
 const P=[], U=[], seg={}
 const push=(arr,tag)=>{if(tag)seg[tag]=[P.length];for(const p of arr){P.push(p);U.push(null)}if(tag)seg[tag].push(P.length-1)}
 // merge: the kid lane (0.66) and the adult lane (0.91) join at the loop entry. The main path starts at the loop lead-in.
 P.push([X0,YB,46.2]);U.push(null)
 push(lineP([X0,YB,46.2],[X0,YB,Z0]),'lead')
 // vertical loop: forward = north, drifting east by LD over the turn; U points to the loop centre
 {seg.loop=[P.length]
  const n=Math.ceil(2*PI*R/.1)
  for(let i=1;i<=n;i++){const t=2*PI*i/n
   P.push([X0+LD*t/(2*PI),YB+R*(1-cos(t)),Z0+R*sin(t)]);U.push([0,cos(t),-sin(t)])}
  seg.loop.push(P.length-1)}
 // climb out of the loop and round the north-west niche up to the gantry
 push(splP([[X0+LD,YB,Z0],[28.3,.98,47.95],[28.65,1.14,48.85],[29.05,1.48,49.7],[29.65,1.95,50.5],[30.55,2.5,51.1],[31.7,2.84,51.4]]),'climb')
 push(lineP([31.7,2.84,51.4],[33.6,3.1,51.4]),'gantry')
 push(arcP(33.6,50.2,1.2,PI/2,0,3.1,3.08),'ne')
 push(lineP([34.8,3.08,50.2],[34.8,2.8,44.2]),'east')
 push(arcP(33.6,44.2,1.2,0,-PI/2,2.8,2.82),'se')
 push(lineP([33.6,2.82,43.0],[27.2,2.86,43.0]),'south')
 push(arcP(27.2,43.9,.9,-PI/2,-PI,2.86,2.84),'sw')
 push([...lineP([26.3,2.84,43.9],[26.3,.64,49.6],.16),
       ...splP([[26.3,.64,49.6],[26.32,.57,49.9],[26.53,.55,50.28]])],'dive')
 return {P,U,seg}
}

// ---- frames: tangent f, surface normal u, lateral axis r (arithmetic cross, = to the right of travel) ---------------------------
function frames({P,U}){
 const n=P.length, F=[]
 for(let i=0;i<n;i++){
  const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)]
  const f=norm(v3(b[0]-a[0],b[1]-a[1],b[2]-a[2]))
  F.push({p:v3(...P[i]),f,u:U[i]?norm(v3(...U[i])):null,k:0})
 }
 // signed horizontal curvature, smoothed
 const k=F.map((q,i)=>{
  if(q.u)return 0
  const a=F[Math.max(0,i-2)].f,b=F[Math.min(n-1,i+2)].f,ds=F[Math.max(0,i-2)].p.distanceTo(F[Math.min(n-1,i+2)].p)||1
  let d=Math.atan2(b.z,b.x)-Math.atan2(a.z,a.x);while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI
  return d/ds
 })
 const ks=k.map((_,i)=>{let s=0,c=0;for(let j=-6;j<=6;j++){const q=k[i+j];if(q!==undefined){s+=q;c++}}return s/c})
 for(let i=0;i<n;i++){
  const q=F[i]
  if(!q.u){
   const R0=norm(new T.Vector3().crossVectors(UP,q.f)),U0=new T.Vector3().crossVectors(q.f,R0).normalize()
   const phi=Math.max(-.38,Math.min(.38,ks[i]*.55))
   q.u=U0.clone().multiplyScalar(cos(phi)).addScaledVector(R0,-sin(phi)).normalize()
  }
  q.r=norm(new T.Vector3().crossVectors(q.u,q.f))
 }
 return F
}

// ---- ribbon meshes -----------------------------------------------------------------------------------------------------------
function sweep(g,F,prof,color,{lit=false,mask=null,from=0,to=F.length-1}={}){
 const pos=[],idx=[]
 const m=prof.length
 for(let i=from;i<=to;i++){const q=F[i];for(const [lat,vert] of prof){const p=q.p.clone().addScaledVector(q.r,lat).addScaledVector(q.u,vert);pos.push(p.x,p.y,-p.z)}}
 for(let i=0;i<to-from;i++){
  if(mask&&!mask(i+from))continue
  for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;idx.push(a,b,c,b,d,c)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
 const mat=lit?new T.MeshBasicMaterial({color,side:T.DoubleSide}):new T.MeshStandardMaterial({color,roughness:.88,flatShading:true,side:T.DoubleSide})
 const o=new T.Mesh(geo,mat);g.add(o);return o
}
// Painted surfaces share one opaque buffer. Coordinates remain in plan space until the final write.
function bodywork(g,name='Skyway • painted metal and racing silks'){
 const pos=[],rgb=[],idx=[],colors=new Map()
 function ink(c){
  if(typeof c!=='string')return c
  if(!colors.has(c))colors.set(c,new T.Color(c))
  return colors.get(c)
 }
 const tint=(c,f)=>ink(c).clone().multiplyScalar(f)
 function face(points,...swatches){
  const n=pos.length/3
  points.forEach(([x,y,z],i)=>{
   pos.push(x,y,-z)
   const {r,g,b}=ink(swatches[i%swatches.length]);rgb.push(r,g,b)
   if(i>=2)idx.push(n,n+i-1,n+i)
  })
 }
 const around=(n,f)=>Array.from({length:n},(_,i)=>f(i*2*PI/n,i))
 function band(a,b,c,d=c,shade=0){
  a.forEach((p,i)=>{
   const j=(i+1)%a.length,k=1-shade*(.5-.5*cos(2*PI*(i+1)/a.length))
   const l=tint(c,k),h=tint(d,k)
   face([p,a[j],b[j],b[i]],l,l,h,h)
  })
 }
 function rod(a,b,r,c,R=r,d=c,n=7,caps=true,shade=.56){
  const axis=norm(v3(...b).sub(v3(...a))),u=norm(v3().crossVectors(axis,Math.abs(axis.y)<.94?UP:v3(0,0,1))),v=v3().crossVectors(u,axis)
  const ring=(p,w)=>around(n,t=>v3(...p).addScaledVector(u,w*sin(t)).addScaledVector(v,w*cos(t)).toArray())
  const m=ring(a,r),l=ring(b,R)
  band(m,l,c,d,shade)
  if(caps){face(m,c);face(l,d)}
 }
 function oval(x,y,z,w,d,c,n=10){
  face(around(n,t=>[x+w*cos(t),y,z+d*sin(t)]),c)
 }
 function orb(x,y,z,w,h,d,c,top=c,n=8,shade=.43){
  const ring=(v,s)=>around(n,t=>[x+w*s*cos(t),y+v*h,z+d*s*sin(t)])
  const a=ring(-.68,.73),b=ring(0,1),e=ring(.7,.72)
  band(a,b,shade>0?tint(c,1-shade*1.35):c,c,shade);band(b,e,c,top,shade*.75)
  for(let i=0;i<n;i++){
   face([a[i],a[(i+1)%n],[x,y-h,z]],shade>0?tint(c,1-shade*1.48):c)
   face([e[i],e[(i+1)%n],[x,y+h,z]],top)
  }
 }
 // Tapered double-sided luminous energy ribbon along a 3D polyline (zero extra draw calls).
 function glowRibbon(pts,w0,w1,c0,c1,up=UP){
  const n=pts.length
  if(n<2)return
  const side=i=>{
   const a=v3(...pts[Math.max(0,i-1)]),b=v3(...pts[Math.min(n-1,i+1)])
   const dir=b.sub(a),s=v3().crossVectors(dir,up)
   return s.lengthSq()<1e-5?v3(1,0,0):s.normalize()
  }
  const col=t=>ink(c0).clone().lerp(ink(c1),t)
  let pL,pR,pC
  for(let i=0;i<n;i++){
   const t=i/(n-1),w=w0+(w1-w0)*t,s=side(i),p=v3(...pts[i])
   const L=p.clone().addScaledVector(s,-w).toArray(),R=p.clone().addScaledVector(s,w).toArray(),cc=col(t)
   if(i>0)face([pL,pR,R,L],pC,pC,cc,cc)
   pL=L;pR=R;pC=cc
  }
 }
 // Clipped corners wrap around to the back, including the shadow edge along the underside.
 function plate(x,y,z,w,h,d,c,r=.026,bevel=.012){
  const ring=(a,b,depth)=>[[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]].map(([u,v])=>[x+u,y+v,z+depth])
  const a=ring(w/2,h/2,d/2),b=ring(w/2,h/2,-d/2+bevel),f=ring(w/2-bevel,h/2-bevel,-d/2)
  face(a,tint(c,.67));band(a,b,tint(c,.5),c,.24);band(b,f,c,tint(c,1.45),.55)
  face(f,...f.map(p=>tint(c,.82+(p[1]-y)/h*.48)))
 }
 function finish(){
  const m=new T.BufferGeometry()
  m.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  m.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  m.setIndex(idx)
  const mesh=new T.Mesh(m,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.name=name
  g.add(mesh)
 }
 return {face,band,around,rod,orb,oval,plate,glowRibbon,tint,finish}
}

// A single chamfered section replaces overlapping guardrails and the coplanar underside.
// It follows the original bank normals even on the inverted part of the loop.
function ribbonFull({face},F){
 const section=[[-.184,0],[-.184,.062],[-.218,.085],[-HW,.085],[-HW,.055],[-HW,-.081],[-HW,-.11],[-.078,-.11],[-.052,-.144],[0,-.144]]
 const edge=['#19132f','#ffa228','#ffcd54','#ff6512','#272043','#fc6b14','#342358','#1b1639','#14122b']
 function run(a,b,c,d=c,skip=()=>false){
  const pt=(q,[r,y])=>q.p.clone().addScaledVector(q.r,r).addScaledVector(q.u,y).toArray()
  let A=pt(F[0],a),B=pt(F[0],b)
  for(let i=1;i<F.length;i++){
   const D=pt(F[i],a),E=pt(F[i],b)
   if(!skip(i))face([A,B,E,D],c,d,d,c)
   A=D;B=E
  }
 }
 run([-.184,0],[.184,0],'#19152c','#3f345a')
 run([-.012,.004],[.012,.004],C.lime,C.lime,i=>(i>>2)%3===2)
 for(const s of [-1,1]){
  const profile=section.map(([x,y])=>[x*s,y])
  edge.forEach((c,i)=>run(profile[i],profile[i+1],c,i===4?'#100e2c':i===6?'#171236':c))
 }
}

// ---- minimal model frame for the racers ------------------------------------------------------------------------------------------
// place(P,f,u,s) -> K(kind, lx,ly,lz, w,h,d, colour, lit, rx,ry,rz) with x forward, y up, z to the right
function place(P,f,u,s){
 const r=norm(new T.Vector3().crossVectors(u,f))
 const fs=v3(f.x,f.y,-f.z),us=v3(u.x,u.y,-u.z),ws=new T.Vector3().crossVectors(fs,us).normalize()
 const q0=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(fs,us,ws))
 const K=(kind,lx,ly,lz,w,h,d,col,lit=false,rx=0,ry=0,rz=0)=>{
  const p=P.clone().addScaledVector(f,lx*s).addScaledVector(u,ly*s).addScaledVector(r,lz*s)
  const ql=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))
  // K takes overall dimensions. The shared radial primitives use unit radii.
  if(kind==='post'||kind==='spire'||kind==='round'||kind==='seed'||kind==='dome'){
   w/=2;d/=2
   if(kind==='round'||kind==='seed')h/=2
  }
  ctx.put(kind,p.x,p.y,p.z,w*s,h*s,d*s,col,q0.clone().multiply(ql),0,0,lit)
 }
 K.point=(x,y,z)=>P.clone().addScaledVector(f,x*s).addScaledVector(u,y*s).addScaledVector(r,z*s).toArray()
 return K
}

// ---- racers (original miniatures of the kept vehicles) -----------------------------------------------------------------------------
// The silver compressor has a red iris and a tapered stack of cream exhaust ribs.
function puff(K,p,edition=0){
 const at=K.point,{rod,face}=p
 const paint=['#ff7214','#fd4825','#ffc01e','#fe8d18'][edition]
 K('box',0,.059,0,.36,.036,.186,C.ink)
 K('round',.01,.119,0,.416,.191,.238,paint)
 K('box',.055,.186,0,.22,.012,.042,C.cream,true,0,0,-.18)              // crisp cream hood racing stripe
 K('round',.069,.172,0,.235,.125,.211,'#230f22')
 K('box',.123,.219,0,.019,.009,.126,'#d9f9ff',true,0,0,-.38)
 K('box',.098,.208,0,.012,.007,.096,'#68efff',true,0,0,-.42)           // secondary cyan canopy specular glint
 for(const side of [-1,1]){
  K('round',-.098,.141,.093*side,.21,.082,.064,paint)
  K('box',.185,.111,.065*side,.026,.024,.049,C.cream,true,0,.23*side)
  K('box',-.195,.102,.072*side,.018,.018,.034,'#ff3814',true)          // glowing amber-red rear tail pips
  for(const x of [-.119,.119]){
   const r=x<0?.071:.06
   rod(at(x,r,side*.073),at(x,r,side*.142),r,'#221727',r,'#302541',10)
   rod(at(x,r,side*.142),at(x,r,side*.15),r*.67,'#624153',r*.56,C.silver)
   const star=(t,r0)=>at(x+cos(t)*r*r0,r+sin(t)*r*r0,side*.151)
   for(let j=0;j<5;j++)face([star(j*1.257,.52),star(j*1.257-2,.19),star(j*1.257+2,.19)],'#ffba37')
  }
 }
 const tail=(x,r=0,t=0)=>at(x,.195+r*cos(t),r*sin(t))
 rod(tail(-.082),tail(-.202),.076,C.steel,.088,'#ffebdf',12)
 rod(tail(-.186),tail(-.204),.091,C.silver,.091,C.white,12,false,.3)   // crisp chrome compressor collar ring
 rod(tail(-.202),tail(-.21),.071,C.ink,.067,'#791122',12)
 for(let i=0;i<9;i++){
  const t=i*PI/4.5
  face([tail(-.212,.022,t),tail(-.212,.063,t+.26),tail(-.212,.064,t+.62)],'#ff4631','#db132a','#ffc47d')
 }
 for(let j=0;j<5;j++){
  const a=-.206-j*.025,r=.048-j*.008
  rod(tail(a),tail(a-.026),r,'#ffdda2',r*.86,'#fff6cf',8,true,j>2?0:.35)
 }
 rod(tail(-.212),tail(-.352),.022,'#ff8c1a',.005,'#fff7a8',6,true,0)   // blazing inner exhaust jet core
 if(edition)K('box',-.136,.269,0,.041,.018,.23,[null,C.red,C.cream,C.teal][edition],false,0,0,-.14)
}

// Zoomkin hover scooter: black deck with pointed nose, orange edge lines, blue glow rings, T stem, blue grips.
function scooter(K){
 K('box',0,.085,0,.34,.03,.1,C.ink)
 K('box',.19,.085,0,.075,.03,.075,C.ink,false,0,PI/4,0)
 for(const sz of [-1,1])K('box',-.005,.103,sz*.047,.36,.008,.012,C.orange,false)
 K('post',.2,.108,0,.025,.016,.025,C.white,true)
 for(const sx of [-1,1])K('post',sx*.1,.055,0,.14,.012,.14,C.cyan,true)
 for(const sx of [-1,1])K('post',sx*.1,.068,0,.07,.018,.07,'#1a4fb0',false)
 K('post',.13,.26,0,.036,.32,.036,C.ink,false,0,0,.1)
 K('box',.146,.26,0,.014,.2,.036,C.orange,false,0,0,.1)
 K('round',.126,.341,0,.095,.112,.145,C.blue)
 K('box',.17,.34,0,.02,.036,.093,C.cyan,true)
 K('post',.095,.42,0,.02,.19,.02,C.ink,false,PI/2)
 for(const sz of [-1,1])K('post',.095,.42,sz*.1,.03,.045,.03,C.blue,false,PI/2)
}
// Cloud Racers jet: white fuselage, blue canopy, orange tail and wing tips, hovering on a thin pin above the ribbon.
function jet(K){
 K('round',0,.2,0,.36,.08,.08,C.white)
 K('spire',.2,.2,0,.075,.14,.075,C.orange,false,0,0,-PI/2)
 K('round',.04,.245,0,.149,.085,.084,C.blue)
 for(const sz of [-1,1]){
  K('box',-.035,.2,sz*.095,.14,.022,.145,C.white,false,0,sz*.65,0)
  K('box',-.085,.216,sz*.161,.085,.069,.019,C.orange,false,0,sz*.65,0)
  K('box',-.15,.215,sz*.05,.09,.012,.06,C.white,false,0,sz*.5,0)
 }
 K('box',-.15,.255,0,.09,.125,.019,C.orange,false,0,0,.55)
 K('post',-.19,.2,0,.055,.025,.055,'#ff5a1c',true,0,0,PI/2)
 K('post',.0,.1,0,.012,.2,.012,C.silver)
}
// Dirt Angel #14 has treaded rollers on the outer edges of its two original hover pads.
function angel(K,p,road=false){
 const {rod,face}=p,pt=K.point,c=road?'#df3aff':'#ff258c'
 K('box',0,.105,0,.38,.05,.092,C.silver)
 for(const sx of [-1,1]){
  K('post',sx*.126,.053,0,.112,.035,.112,C.ink)
  K('post',sx*.126,.03,0,.124,.013,.124,c,true)
  K('round',sx*.14,.167,0,.16,.076,.18,c)
  for(const s of [-1,1]){
   const x=sx*.131,y=.078,z=.117*s
   rod(pt(x,y,.08*s),pt(x,y,.154*s),.078,C.ink,.074,'#302342',10)
   rod(pt(x,y,.154*s),pt(x,y,.16*s),.048,C.steel,.042,c)
   for(let j=0;j<8;j++){
    const t=PI*j/4
    K('box',x+.076*cos(t),y+.076*sin(t),z,.012,.035,.065,'#342944',false,0,0,t)
   }
   K('round',x,.17,z,.166,.049,.085,c)
   rod(pt(x,.067,z),pt(x*.8,.16,z*.44),.012,C.steel,.015,C.white)
   // Crisp metallic coil-over spring collars on each suspension strut
   for(let k=0;k<2;k++){
    const f=.32+k*.34
    rod(pt(x*(1-.2*f),.067+.093*f,z*(1-.56*f)),pt(x*(1-.2*(f+.12)),.067+.093*(f+.12),z*(1-.56*(f+.12))),.022,C.silver,.022,C.yellow,6,false,.2)
   }
  }
 }
 // Glowing nose headlamps and twin magenta rear thruster pips
 for(const s of [-1,1]){
  K('box',.205,.156,.056*s,.022,.024,.036,C.cream,true)
  K('post',-.195,.156,.055*s,.028,.02,.028,'#ff6ae0',true,0,0,PI/2)
 }
 K('round',-.045,.208,0,.115,.135,.113,c,false,0,0,-.5)
 K('round',0,.297,0,.154,.157,.16,C.white)
 K('round',.042,.288,0,.123,.112,.157,C.mint)
 K('post',.082,.209,0,.018,.176,.018,C.ink,false,PI/2)
 for(const s of [-1,1]){
  K('round',.087,.29,s*.043,.022,.039,.03,C.ink)
  K('round',.096,.301,s*.046,.009,.012,.009,C.white,true)               // glossy white pilot eye catchlight
  rod(pt(-.026,.241,s*.049),pt(.08,.204,s*.082),.018,C.mint,.02,C.mint)
  rod(pt(-.015,.344,s*.036),pt(-.019,.41,s*.072),.006,C.teal,.004,C.lime)
  K('round',-.019,.411,s*.072,.028,.028,.028,C.yellow,true)
  for(let i=0;i<3;i++){
   const y=.209+i*.025
   face([pt(-.105,y,s*.052),pt(-.078,y+.024,s*.061),pt(-.145,y+.045+i*.011,s*(.148+.016*i)),pt(-.13,y+.011,s*.118)],'#ff9fce',C.white,C.cream,C.white)
  }
  for(let i=0;i<3;i++)K('box',-.18,.081+i*.028,s*(.089-.014*i),.021,.013,.042,i%2?C.white:C.red)
 }
 for(let j=0;j<5;j++){
  const star=(t,r)=>pt(-.079,.303+r*cos(t),r*sin(t)),t=j*PI*.4
  face([star(t,.047),star(t-2,.021),star(t+2,.021)],C.pink)
 }
}

// ---- collectible shelf racers: each has its own silhouette and palette (body, accent) ---------------------------------------------
// Wedge dragster: long needle nose, oversize rear slicks, tall split wing.
function wedge(K,c,a){
 K('box',0,.05,0,.46,.03,.12,C.ink)
 K('box',-.02,.098,0,.4,.07,.15,c,false,0,0,-.06)
 K('spire',.255,.09,0,.1,.26,.1,c,false,0,0,-PI/2)
 K('round',-.08,.15,0,.16,.07,.09,C.cream)
 K('box',-.235,.235,0,.045,.015,.22,a,true)
 for(const z of [-.07,.07])K('box',-.235,.19,z,.016,.1,.016,C.silver)
 for(const z of [-.1,.1]){K('post',-.14,.075,z,.15,.06,.15,C.ink,false,PI/2);K('post',-.14,.075,z*1.12,.08,.03,.08,a,false,PI/2)}
 for(const z of [-.085,.085])K('post',.17,.04,z,.08,.04,.08,C.ink,false,PI/2)
}
// Bubble bug: round shell with two dome headlight eyes, spots, antennae and four chunky wheels.
function bug(K,c,a){
 K('round',0,.115,0,.36,.22,.24,c)
 K('round',.06,.17,0,.2,.12,.2,'#bff6ff')
 for(const z of [-1,1]){K('dome',.17,.16,z*.07,.09,.07,.09,C.cream,false);K('seed',.205,.16,z*.07,.03,.04,.04,C.ink)}
 for(const [x,z] of [[-.08,.05],[-.02,-.07],[.07,.03]])K('post',x,.226,z,.045,.012,.045,a,false)
 for(const z of [-1,1])K('post',.22,.26,z*.04,.01,.09,.01,C.ink,false,0,0,.25*z)
 for(const x of [-.12,.12])for(const z of [-.115,.115])K('post',x,.06,z,.11,.05,.11,C.ink,false,PI/2)
 K('box',0,.035,0,.34,.03,.18,a)
}
// Rocket sled: striped cylinder body, nose cone, three tail fins, exposed side wheels, flame tail.
function sled(K,c,a){
 K('post',0,.115,0,.14,.4,.14,c,false,0,0,PI/2)
 K('post',-.04,.115,0,.145,.07,.145,a,false,0,0,PI/2)
 K('post',.07,.115,0,.145,.05,.145,C.white,false,0,0,PI/2)
 K('spire',.25,.115,0,.14,.18,.14,a,false,0,0,-PI/2)
 for(const z of [-1,1])K('box',-.15,.16,z*.07,.12,.09,.015,a,false,0,0,.5)
 K('box',-.15,.2,0,.12,.1,.015,a,false,0,0,.5)
 K('spire',-.27,.115,0,.07,.12,.07,C.yellow,true,0,0,PI/2)
 for(const z of [-.11,.11])for(const x of [-.1,.12])K('post',x,.06,z,.1,.03,.1,C.ink,false,PI/2)
}
// Cab-over coupe (the original shelf racer): body, glass canopy, swept fin.
function coupe(K,c,a){
 K('box',0,.048,0,.42,.034,.175,C.ink)
 K('round',0,.09,0,.47,.148,.204,c)
 K('box',.205,.058,0,.055,.022,.192,C.ink)
 K('box',.225,.085,0,.018,.024,.138,C.cyanH,true)
 K('box',-.22,.085,0,.02,.026,.115,'#ff5a1c',true)
 K('round',-.025,.144,0,.25,.106,.168,'#95eaff')
 K('tri',-.14,.122,0,.12,.142,.04,a,false,0,0,.43)
 for(const x of [-.133,.132]){K('post',x,.055,0,.108,.236,.108,C.ink,false,PI/2);K('post',x,.055,0,.062,.248,.062,C.silver,false,PI/2)}
}
const RACERS=[[coupe,C.pink,C.yellow],[wedge,C.lime,C.coral],[bug,C.cyan,C.pink],[sled,C.orange,C.blue]]

// The same arrow stencil appears on the deck fascia and the two outward
// faces of the rail. Local X follows the racer, including through the banks.
function arrows(K,side,s,col=C.cyanH){
 for(let i=-1;i<=1;i++)for(const dir of [-1,1])
   K('box',i*.112*s,dir*.033*s,side,.037*s,.095*s,.012,col,true,0,0,dir*.62)
}

// Flat forward-pointing recessed speed-chevron inlay on the track roadbed (local +X forward, +Y up).
function deckChevrons(K,col=C.cyanH,count=2,s=1){
 K('box',0,.0035,0,(.15*count+.08)*s,.005,.25*s,C.ink)
 for(let i=0;i<count;i++){
   const ox=(i-(count-1)/2)*.145*s
   for(const dir of [-1,1])
     K('box',ox,.0085,dir*.05*s,.032*s,.006,.122*s,col,true,0,dir*.62,0)
 }
}

const CEIL=4.42         // seated cleanly into S8 ceiling lid0 (y 4.40..4.59)

function raceDetails(F,S,at,paint){
 const {box,put}=ctx,orange='#ff6616'
 const beam=(a,b,r,c)=>paint.rod(a,b,r,c,r,c,5,false)
 const glowBeam=(a,b,r,c)=>paint.rod(a,b,r,c,r,c,6,false,0)
 // Side fascia cyan speed arrows with subtle recessed dark backing pads (bolder on high overhead sweeps)
 for(const [tag,locations,sc] of [
   ['climb',[.17,.49,.76],1],['east',[.23,.47,.79],1.06],['dive',[.16,.38],1.14],
   ['south',[.28,.58,.86],1.18],['sw',[.48],1.16],['ne',[.44],1.08],['gantry',[.34,.72],1.12]
 ])for(const t of locations){
   const {p,f,u}=F[at(tag,t)]
   const K=place(p,f,u,1)
   for(const dir of [-1,1]){
     K('box',0,0,dir*.253,.41*sc,.142*sc,.01,C.ink)
     K('box',0,.068*sc,dir*.256,.41*sc,.012,.01,C.orange,true)
     arrows(K,dir*.261,sc)
   }
 }
 // Segmented glowing cyan/amber speed-chevron inlays along visible track roadbed runs
 for(const [tag,locations] of [
   ['climb',[.14,.32,.62,.82]],['gantry',[.2,.52,.82]],['east',[.2,.52,.8]],
   ['south',[.18,.42,.7,.88]],['dive',[.22,.56]]
 ])for(let k=0;k<locations.length;k++){
   const {p,f,u}=F[at(tag,locations[k])]
   deckChevrons(place(p,f,u,1),k%2?C.amber:C.cyanH,2,.94)
 }
 // Overhead transverse orange/cobalt truss ribs & glowing cyan under-deck speed panels (headroom >= 2.25 m)
 const ribSpan=(i0,i1)=>{
   for(let i=i0;i<i1;i+=5){
     const {p,f,u}=F[i]
     if(p.y<2.42)continue
     const K=place(p,f,u,1)
     K('box',0,-.142,0,.118,.072,.62,orange)
     K('box',0,-.176,0,.094,.018,.46,C.inkL)
     K('box',0,-.184,0,.076,.016,.40,'#da4710')
     // Stepped orange/cobalt side clamp cheeks gripping the track outer rails like 09.png
     for(const s of [-1,1]){
       K('box',0,-.082,s*.296,.122,.168,.062,orange)
       K('box',0,-.118,s*.312,.072,.088,.024,'#3c3478')
       K('box',0,-.02,s*.312,.034,.028,.028,C.silver)
     }
     K('box',.279,-.145,0,.38,.018,.122,'#1ae6ff',true)
     K('box',.279,-.155,0,.34,.008,.052,'#b8ffff',true)                // white-hot cyan light bar core
   }
 }
 ribSpan(S.climb[0],S.sw[1])
 ribSpan(S.dive[0],S.dive[1])
 // Luminous hovering neon-gold / cyan / magenta speed-boost rings anchored cleanly into lid0 (y=4.42)
 for(const [x,y,z,r,core,halo] of [
   [28.86,3.84,47.05,.62,'#ff9e1c','#fff099'],
   [30.25,3.60,46.94,.78,'#15ecff','#d4ffff'],
   [31.70,3.74,47.45,.60,'#ff3898','#ffc4e6']
 ]){
   const N=8
   const pt=(i,rad,dy=0)=>{
     const a=i*2*PI/N
     return [x+rad*cos(a),y+dy+rad*(.24*cos(a)-.15*sin(a)),z+rad*.82*sin(a)]
   }
   for(let i=0;i<N;i++){
     beam(pt(i,r*1.06,.032),pt(i+1,r*1.06,.032),.044,C.inkL)           // outer dark bevel chassis ring
     glowBeam(pt(i,r,0),pt(i+1,r,0),.038,core)                         // pure unshaded blazing neon ring
     glowBeam(pt(i,r*.87,-.024),pt(i+1,r*.87,-.024),.018,halo)         // concentric white-hot inner filament
     if(i%2===0)beam(pt(i,r*1.06,.032),pt(i,r*.87,-.024),.013,C.silver) // radial bridge clip joining rings
     if(i===1||i===5){
       const [u,h,v]=pt(i,r*1.04,.018)
       box(u,h,v,.068,.062,.068,C.ink)                                 // U-shackle clamp housing
       box(u,h+.01,v,.042,.038,.082,C.silver)                          // chrome shackle pin collar
       beam([u,h+.02,v],[u,CEIL,v],.016,C.silver)                      // hanger rod seated into lid0 at 4.42
       put('post',u,4.39,v,.052,.042,.052,C.ink)                       // ceiling rosette anchor puck
       put('post',u,4.365,v,.034,.022,.034,C.silver)                   // ceiling trim flange
     }
   }
 }
 // Ribbed apron stops above the floor and follows the existing pad edge; framed recessed cyan chevron channel on east launch face.
 box(28.935,.44,44.71,.109,.61,1.55,C.wall)
 box(28.997,.814,46.25,.044,.054,4.69,orange,0,0,0,true)
 box(28.995,.778,46.25,.036,.02,4.66,C.ink)                            // dark shadow reveal under orange rail
 box(28.98,.11,47.05,.08,.06,3.1,C.ink)                                // grounded plinth kick along loop pad base
 for(let j=0;j<9;j++)box(29.006,.455,45.54+j*.37,.047,.654,.117,C.wallM)
 // Recessed dark panel housing framing the bold glowing cyan triple-chevron on the high-lane east apron
 box(28.996,.46,44.66,.032,.41,1.38,C.ink)
 for(const dy of [-.205,.205])box(29.002,.46+dy,44.66,.042,.024,1.42,C.wallM)
 arrows(place(v3(29.016,.46,44.66),v3(0,0,1),UP,2.65),0,1)
 for(const t of [.25,.75]){
   const {p}=F[at('loop',t)]
   for(const dir of [-1,1]){
     const u=p.x+dir*.295
     box(u,p.y,p.z,.084,.141,.122,C.silver)
     beam([u,p.y,p.z],[u+dir*.21,.86,p.z+(t<.5?-.28:.28)],.027,C.silver)
     put('post',u+dir*.05,p.y,p.z,.034,.033,.034,C.ink,0,0,PI/2)
   }
 }
 // Loop frame: twin orange rim hoops either side of the ribbon with dark cross-ties, so the loop reads from the launch gates
 {
  const cx=X0+LD/2, cy=YB+R, N=28
  for(const side of [-1,1]){
   const x=cx+side*.33, pt=(i,r)=>[x,cy-r*cos(i*2*PI/N),Z0+r*sin(i*2*PI/N)]
   for(let i=0;i<N;i++){
    const a=pt(i,R+.2),b=pt(i+1,R+.2)
    if(a[1]<.9||b[1]<.9)continue
    beam(a,b,.06,C.orangeH)
    beam(pt(i,R+.25),pt(i+1,R+.25),.03,C.inkL)
   }
  }
  for(let i=0;i<N;i+=2){
   const a=[cx-.33,cy-(R+.2)*cos(i*2*PI/N),Z0+(R+.2)*sin(i*2*PI/N)]
   if(a[1]<.9)continue
   beam(a,[cx+.33,a[1],a[2]],.03,C.inkL)
   put('box',cx-.33,a[1],a[2],.08,.08,.08,C.amber,0,0,0,true)
   put('box',cx+.33,a[1],a[2],.08,.08,.08,C.amber,0,0,0,true)
  }
 }
 // Borrow the original R2 canvas materials and the approved Dirt Angel cutout from R1.
 // These already exist by the time Skyway builds. Share them, including the pending PNG decode.
 const {rod,face,orb,plate}=paint
 const marks=ctx.groups.vehicles0?.children??[]
 function logo(name,x,y,z,w,h,yaw=0){
  const original=marks.find(o=>o.material?.map&&(name==='Dirt Angel'?o.name==='logo'&&o.position.z< -70:
   o.geometry.parameters?.width===(name==='Radbug'?3.5:2.95)&&o.position.z< -80))
  if(!original){ctx.sign(name,x,y,z,w,h,C.ink,yaw,C.cream);return}
  const o=new T.Mesh(new T.PlaneGeometry(w,h),original.material)
  o.position.copy(V(x,y,z));o.rotation.y=yaw;o.name='Skyway • '+name;ctx.groups.skyway0.add(o)
 }
 // Flame cards in two depths. The tiny car, hubs and turbine stand proud of the die cut.
 function blister(x,y,z,side=false,edition=0){
  const a=side?-PI/2:0
  const pt=(u,v,d=0)=>[x+cos(a)*u+sin(a)*d,y+v,z+sin(a)*u-cos(a)*d]
  const K=(u,v,d,w,h,l,c)=>box(...pt(u,v,d),w,h,l,c,0,a,0)
  const disc=(u,v,d,r,c)=>rod(pt(u,v,d),pt(u,v,d+.011),r,c,r*.9,c,8)
  K(0,0,0,.356,.431,.031,'#ad092e')
  for(const s of [-1,1]){
   face([pt(-.182,.124*s,.017),pt(-.122,.236*s,.017),pt(.079,.218*s,.017),pt(.174,.198*s,.017),pt(.169,.123*s,.017)],'#ff600e','#f2162b')
   face([pt(-.186,.061*s,.018),pt(-.116,.128*s,.018),pt(.126,.072*s,.018)],C.yellow,'#ff380c')
  }
  disc(.016,.202,.017,.017,C.ink)
  logo('Turbo Puff',...pt(.001,.085,.022),.348,.19,a)
  K(0,-.113,.021,.326,.154,.017,'#65172a')
  const color=['#ff7813','#ff5310','#ffa915'][edition%3]
  const shape=(u,v,d,w,h,l,c)=>orb(...pt(u,v,d),side?l:w,h,side?w:l,c,c,6)
  shape(.028,-.113,.055,.119,.048,.041,color)
  shape(.063,-.082,.057,.056,.035,.035,'#1e1626')
  disc(-.036,-.074,.072,.043,C.silver);disc(-.036,-.074,.084,.03,'#e01c15')
  rod(pt(-.047,-.074,.066),pt(-.144,-.074,.066),.028,'#ffca8f',.006,C.cream)
  for(const dx of [-.052,.1]){
   disc(dx,-.149,.073,.038,C.ink);disc(dx,-.149,.084,.02,C.silver)
  }
  face([pt(-.151,-.181,.096),pt(-.121,-.034,.094),pt(-.088,-.024,.095),pt(-.114,-.046,.094)],'#ab625a',C.white)
  face([pt(.034,-.034,.096),pt(.099,-.055,.098),pt(.126,-.104,.096)],'#fff5dc','#aad9ff')
 }
 const ix=30.75
 box(ix,.097,46.358,.854,.026,.329,C.shadow)
 box(ix,.173,46.349,.793,.124,.316,C.inkL)
 box(ix,.835,46.434,.836,1.228,.054,'#2a1737')
 for(const y of [.254,.855,1.329]){
  box(ix,y,46.337,.846,.054,.311,'#622973')
  box(ix,y+.007,46.185,.794,.024,.019,y>.8?C.cyanH:C.amber,0,0,0,true)
 }
 for(const s of [-1,1]){
  box(ix+s*.414,.811,46.356,.046,1.105,.256,'#79468e')
  box(ix+s*.422,.811,46.224,.014,1.06,.016,C.amber,0,0,0,true)          // crisp glowing amber cheek pinstripe
  blister(ix+s*.192,.565,46.297,false,s+1)
  rod([ix+s*.192,.768,46.415],[ix+s*.192,.768,46.224],.01,C.steel)
 }
 // West rail carries a second run plus colorful lit upper starter-pack shelf. Vary height and leave one open peg.
 box(30.44,1.05,47.78,.28,.044,2.56,'#622973')
 box(30.296,1.05,47.78,.016,.022,2.52,C.amber,0,0,0,true)
 for(let j=0;j<6;j++){
  const z=46.715+.425*j,h=.71+.035*(j%3)
  box(30.511,.606,z,.052,.745,.424,'#442350')
  rod([30.518,h+.202,z],[30.312,h+.202,z],.01,C.silver)
  if(j!==4)blister(30.418,h,z,true,j)
  // Upper west market shelf: colorful boxed miniature starter sets with visible faceted cars & glowing price tabs
  const boxCol=['#ff6a18','#1d59f0','#e62e8a','#30b898','#ff9b1c','#7a3be6'][j]
  box(30.44,1.22,z,.21,.28,.34,boxCol)
  box(30.33,1.21,z,.018,.18,.26,C.ink)
  orb(30.365,1.19,z,.032,.042,.088,['#ffd028','#28ecff','#ff5aa0','#ff8424','#c8f232','#ff6028'][j],C.cream,6)
  box(30.296,1.045,z,.02,.034,.11,C.cream,0,0,0,true)
 }
 // Splayed crawler wheels, twin-stick handset and coil-over springs in a cutaway box.
 plate(ix,1.102,46.403,.802,.423,.069,'#151423')
 plate(ix,1.478,46.274,.783,.213,.107,'#181021',.061)
 // Knobby sculpted tire-tread crown hugging the RADBUG header (clear of the Radbug wordmark)
 for(let k=-4;k<=4;k++){
  const tx=ix+k*.084,ty=1.608-Math.abs(k)*.008
  box(tx,ty,46.268,.058,.044,.076,'#241b36',0,0,-k*.05)
  box(tx,ty+.02,46.24,.044,.012,.028,k%2?C.orangeH:C.cyanH,0,0,-k*.05,true)
 }
 logo('Radbug',ix,1.48,46.214,.739,.206)
 const lime='#ccf522',blue='#184aef'
 for(const s of [-1,1]){
  const x=ix+s*.371
  for(let i=0;i<5;i++)box(x,1.399+i*.031,46.246,.053,.016,.061,C.steel,0,0,s*.25)
  face([[x,1.304,46.191],[x,1.23,46.191],[x-s*.087,1.304,46.191]],s<0?lime:C.pink)
 }
 // Glowing lime/cyan interior showcase strip inside the RADBUG crawler window
 box(ix,1.298,46.34,.74,.016,.024,C.cyanH,0,0,0,true)
 const crawler=place(v3(30.608,1.071,46.375),norm(v3(-.91,0,-.414)),UP,.806)
 const wheel=crawler.point
 crawler('box',0,.132,0,.382,.078,.156,blue)
 crawler('box',-.03,.224,0,.176,.096,.164,C.ink)
 crawler('box',-.03,.277,0,.146,.024,.177,lime)
 crawler('box',.211,.129,0,.023,.05,.181,lime)
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=t*.142
  rod(wheel(x,.089,s*.068),wheel(x,.089,s*.154),.089,C.ink,.091,'#2c2432',10)
  rod(wheel(x,.089,s*.155),wheel(x,.089,s*.162),.055,C.orangeH,.047,C.amber)
  rod(wheel(x,.089,s*.16),wheel(x,.089,s*.17),.022,C.ink)
  rod(wheel(x,.176,s*.085),wheel(t*.053-.028,.278,s*.087),.012,C.steel)
  rod(wheel(x*1.28,.12,s*.09),wheel(x,.208,s*.084),.018,C.red)
  for(let i=0;i<3;i++)crawler('box',x*(1.25-.08*i),.134+.023*i,s*.093,.049,.011,.039,'#ff4923')
 }
 plate(30.998,1.153,46.306,.244,.309,.088,blue)
 for(const d of [-1,1]){
  const x=30.998+d*.055
  rod([x,1.197,46.26],[x,1.197,46.218],.051,C.ink,.045,C.orangeH)
  rod([x,1.197,46.217],[x,1.197,46.195],.033,C.steel,.031,C.ink)
  rod([x,1.134,46.251],[x+.024*d,1.08,46.23],.026,C.ink,.023,lime)
 }
 // Turn the top of the west peg rail into a lit parade for the four castings.
 // S8/I is 900 mm wide. Leave the lower pick faces and branded cards intact.
 box(30.523,1.006,47.779,.333,.06,2.39,C.inkL)
 box(30.354,1.017,47.779,.009,.025,2.39,C.amber,0,0,0,true)
 for(let i=0;i<4;i++){
   const z=46.91+i*.573,[shape,body,accent]=RACERS[i]
   box(30.52,1.042,z,.284,.012,.511,'#492971')
   shape(place(v3(30.52,1.048,z),v3(0,0,-1),UP,.73),body,accent)
 }
 // A fitted trophy and halo over the existing Radbug crawler. Keep the
 // burst inside the width of the gondola and let the launch logo read.
 box(ix,1.609,46.359,.77,.053,.314,C.inkL)
 box(ix,1.644,46.359,.746,.017,.312,C.amber,0,0,0,true)
 puff(place(v3(ix,1.655,46.359),v3(-1,0,0),UP,1.05),paint,2)
 const halo=t=>[ix+.372*cos(t),1.955+.323*sin(t),46.538]
 for(let i=0;i<16;i++){
    const a=i*PI/8
    beam(halo(a),halo(a+PI/8),.022,C.coral)
    if(i<10||i>14)put('spire',ix+.399*cos(a),1.955+.36*sin(a),46.538,.032,.084,.032,i%2?C.yellow:C.cyanH,0,0,a-PI/2,true)
 }
 // Dirt Angel occupies the northern bay. Twin boxes, a freestanding prototype and a service rail.
 const wz=48.402
 box(34.797,1.771,wz,.382,.468,1.265,'#261632')
 box(34.595,2.012,wz,.038,.026,1.28,C.pink,0,0,0,true)                // glowing pink header canopy valance
 box(34.595,1.535,wz,.034,.02,1.28,C.yellow,0,0,0,true)                // warm gold under-sign light strip
 // Faceted white-and-pink wing flourishes flanking the Dirt Angel sign (clear of the logo)
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const z0=wz+s*(.455+i*.045),y0=1.74+i*.055
  face([[34.602,y0,z0],[34.602,y0+.044,z0],[34.602,y0+.075,z0+s*.11],[34.602,y0+.022,z0+s*.08]],C.white,'#ff94d4',C.cream)
 }
 logo('Dirt Angel',34.599,1.772,wz,.829,.446,-PI/2)
 for(const h of [.306,.731,1.12,1.532]){
  box(34.803,h,wz,.475,.051,1.289,'#873062')
  box(34.565,h,wz,.012,.018,1.272,'#ffcf53',0,0,0,true)
 }
 // Crisp checkered pink-and-white display ramp under the freestanding Dirt Angel prototype
 for(let i=0;i<6;i++)box(34.73,1.148,wz-.275+i*.11,.28,.012,.105,i%2?C.pink:C.white)
 for(const s of [-1,1]){
  const z=wz+s*.303
  box(34.824,.925,z,.29,.318,.566,s===1?'#bc1675':'#813e91')
  box(34.672,.917,z,.019,.249,.524,C.ink)
  logo('Dirt Angel',34.661,.937,z+.132,.246,.133,-PI/2)
  const K=place(v3(34.622,.813,z-.112),v3(0,0,-1),UP,.6)
  K('round',0,.105,0,.376,.108,.122,s===1?C.pink:C.coral)
  K('round',-.016,.204,0,.148,.16,.143,s===1?C.white:C.mint)
  for(const t of [-1,1]){
   rod(K.point(.129*t,.064,0),K.point(.129*t,.064,.105),.043,C.ink,.042,C.pink)
   K('box',t*.119,.17,0,.083,.026,.123,C.cream,false,0,0,t*.36)
  }
  box(34.824,.524,wz+s*.426,.246,.29,.331,'#501c50')
 }
 for(const s of [-1,1])for(const dy of [-.068,.072]){
  const z=wz+.432+s*.074
  rod([34.695,.521+dy,z],[34.631,.521+dy,z],.056,C.ink)
  rod([34.631,.521+dy,z],[34.625,.521+dy,z],.032,C.silver)
 }
 for(let i=0;i<5;i++)box(34.666,.524,wz-.514+i*.045,.051,.214,.03,C.orangeH)
 rod([34.986,.639,wz],[34.585,.639,wz],.011,C.silver)
 angel(place(v3(34.72,1.155,wz),norm(v3(-.43,0,-.903)),UP,.879),paint)
}

function launchDeck(p){
 const {box,sign}=ctx,{rod,face,plate,oval}=p
 // Apricot sidelight on the west edge, deep cobalt/peacock falloff under the island.
 const edge=[26.19,27.38,28.68,29.93,31.35,32.66,34.04,35.31]
 const color=['#a46266','#824f76','#57457a','#3d3875','#293768','#384184','#29345e','#352350']
 for(let i=0;i<7;i++)for(let j=0;j<13;j++){
  const a=edge[i]+.007,b=edge[i+1]-.007,z=40.19+j*.893,t=.74+.18*sin(2.71*i+1.342*j)
  face([[a,.081,z],[b,.081,z],[b,.081,z+.883],[a,.081,z+.883]],p.tint(color[i],t),p.tint(color[i+1],t),color[i+1],color[i])
 }
 // Dark perforated anti-slip rubber launch mat with crisp cream perimeter frame under the twin launch decks (flush, clear of aisle x>=29.35)
 {
  const mx0=26.62,mx1=29.08,mz0=43.76,mz1=45.62,yM=.084,bw=.055
  face([[mx0-bw,yM,mz0-bw],[mx1+bw,yM,mz0-bw],[mx1+bw,yM,mz1+bw],[mx0-bw,yM,mz1+bw]],'#f5e6c4')
  {
   const y=yM+.0015,u1=(mx1-mx0)/.62,v1=(mz1-mz0)/.62
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute([
    mx0,y,-mz0, mx1,y,-mz0, mx1,y,-mz1, mx0,y,-mz1
   ],3))
   geo.setAttribute('uv',new T.Float32BufferAttribute([
    0,0, u1,0, u1,v1, 0,v1
   ],2))
   geo.setIndex([0,1,2, 0,2,3])
   geo.computeVertexNormals()
   const loader=new T.TextureLoader(),redraw=()=>globalThis.study?.draw?.()
   const map=loader.load(skywayRubberBase,redraw)
   map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
   const normalMap=loader.load(skywayRubberNormal,redraw)
   normalMap.colorSpace=T.NoColorSpace;normalMap.wrapS=normalMap.wrapT=T.RepeatWrapping;normalMap.anisotropy=4
   const mat=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.7,.7),roughness:.86,metalness:0})
   const rubberMat=new T.Mesh(geo,mat)
   rubberMat.name='Skyway • launch rubber mat'
   ctx.groups.skyway0.add(rubberMat)
  }
  // Soft cyan louver-light bounce pools on the front of the launch mat + subtle pale pit-box corner ticks ahead of mat
  for(const lx of [27.275,28.425]){
   // Fade each reflection into the rubber at the edge of the vent throw.
   for(let k=0;k<10;k++){
    const u=(k-5)*.063,l=1-Math.abs((k-4.5)/5)
    face([[lx+u,.0878,43.77],[lx+u+.063,.0878,43.77],[lx+u+.063,.0878,44.01],[lx+u,.0878,44.01]],
         '#1a152a','#1a152a',p.tint('#26adcc',l),p.tint('#26adcc',l))
   }
  }
  for(const [tx,tz,tw,td] of [[26.62,43.58,.24,.032],[28.84,43.58,.24,.032],[29.34,43.82,.032,.26]]){
   face([[tx,yM,tz],[tx+tw,yM,tz],[tx+tw,yM,tz+td],[tx,yM,tz+td]],'#d9f858')
  }
 }
 const front=(x,y,z,r,c,shade=.42)=>rod([x,y,z],[x,y,z-.019],r,c,r*.93,c,10,true,shade)
 const check=(x,y,z,size)=>{for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  const a=x+(i-2)*size,b=y+j*size
  face([[a,b,z],[a+size,b,z],[a+size,b+size,z],[a,b+size,z]],(i+j)%2?C.ink:C.cream)
 }}
 // Each launcher stands on its own four rubber-booted shoes with chunky beveled indigo/steel/orange console housing.
 for(const [x,y,s] of [[27.275,.6,-1],[28.425,.85,1]]){
  const h=y-.08
  for(const u of [-.45,.45])for(const z of [44.026,45.383]){
   oval(x+u,.089,z,.145,.142,'#100b1e')
   rod([x+u,.089,z],[x+u,.188,z],.118,C.ink,.092,'#4c364e',8)
   rod([x+u,.182,z],[x+u,h,z],.078,'#512354',.094,'#824676',8)
   rod([x+u,.178,z],[x+u,.202,z],.093,'#e08955',.082,C.cream,8)
  }
  plate(x,(h+.2)/2,44.74,.895,h-.176,1.42,'#472556',.044)
  plate(x,h-.064,44.674,1.135,.209,1.55,'#65285f',.048,.02)
  plate(x,y-.048,44.688,1.154,.094,1.6,'#ff6814',.029,.014)
  box(x,y+.002,44.735,1.053,.006,1.523,'#35203e')
  // Finned radiator cassette between the boots, tucked below the enamel nameplate.
  const lo=s<0,base=lo?.193:.197,step=lo?.046:.067,count=lo?3:4
  const v=base+step*(count-1)/2,w=step*count
  plate(x,v,43.983,.677,w+.064,.156,'#512749',.038,.016)
  plate(x,v,43.901,.599,w+.038,.032,'#9d6671',.034,.011)
  plate(x,v,43.882,.575,w+.018,.024,'#100e25',.032,.008)
  for(let i=0;i<count;i++){
   const Y=base+i*step
   rod([x-.211,Y,43.866],[x+.211,Y,43.866],.014,'#00bacd',.014,'#99ffff',6,true,0)
   face([[x-.234,Y+.015,43.856],[x+.234,Y+.015,43.856],[x+.212,Y+.026,43.871],[x-.212,Y+.026,43.871]],
        '#4ec7e8','#6fd6ff','#383853','#26243a')
  }
  for(const side of [-1,1]){
   const col=x+side*.454
   // Sloping kick braces and a continuous bronze return into the shoulder.
   rod([col,.194,43.963],[col-side*.048,h-.08,43.952],.051,'#311631',.066,'#ab5575',6)
   rod([col+side*.047,.204,43.925],[col+side*.009,h-.083,43.906],.012,'#e84b27',.013,'#ffbe4c',5)
   plate(col,h-.128,43.91,.191,.186,.123,'#ac3d32',.033,.015)
  }
  // Sculpted glowing round fascia tail-light housing with blazing core
  const X=x+s*.47
  front(X,h-.134,43.85,.097,C.ink,.4)
  front(X,h-.134,43.837,.088,C.silver,.25)
  front(X,h-.134,43.822,.078,'#ff5814',0)
  front(X,h-.134,43.806,.056,'#ff1a1a',0)
  front(X,h-.134,43.79,.034,'#fff058',0)
  check(X,h-.037,43.844,.044)
  // Crisp illuminated LOW LANE / HIGH LANE front enamel plates (marks preserved unobstructed)
  const lx=x-s*.068
  plate(lx,y-.157,43.876,.867,.212,.052,'#27142f',.021,.007)
  box(lx,y-.056,43.856,.82,.011,.014,s<0?C.cyanH:C.amber,0,0,0,true)
  box(lx,y-.258,43.856,.82,.011,.014,C.amber,0,0,0,true)
  sign(s<0?'LOW LANE':'HIGH LANE',lx,y-.157,43.848,.806,.193,'#28172f',0,'#ffecb0')
  for(const u of [-.412,.412])for(const t of [-.076,.076])front(lx+u,y-.157+t,43.85,.012,C.silver,.2)
  for(const dx of [-.34,.34]){
   box(x+dx,.237,43.991,.069,.071,.027,C.steel)
   box(x+dx,.254,43.975,.035,.024,.017,C.cream)
  }
  // Milk-white wheel-arch pinstripe & bright orange deck edge trim
  for(const side of [-1,1]){
   box(x+side*.573,y-.077,44.739,.012,.024,1.422,C.cream)
   box(x+side*.562,y+.004,44.735,.022,.012,1.52,C.amber,0,0,0,true)
  }
  // Big tactile aqua / rose jewel launch buttons with luminous base halo and white launch arrow
  const Xb=x+.417,z=44.035,button=s<0?'#00f0ff':'#ff2d96',halo=s<0?'#9efffe':'#ff9cd4'
  // Faceted raised palm rest with concentric polished bezel and scalloped grip.
  oval(Xb,y+.007,z,.15,.14,'#10091f',14)
  rod([Xb,y+.01,z],[Xb,y+.046,z],.145,'#351530',.131,C.silver,14)
  for(let j=0;j<7;j++){
   const a=PI*(j+.2)/7
   rod([Xb+.13*cos(a),y+.043,z+.13*sin(a)],[Xb+.149*cos(a),y+.015,z+.149*sin(a)],.009,halo,.012,button,5)
  }
  rod([Xb,y,z],[Xb,y+.042,z],.138,C.ink,.124,'#584257',12)
  rod([Xb,y+.038,z],[Xb,y+.048,z],.124,halo,.118,button,12,false,0)
  rod([Xb,y+.042,z],[Xb,y+.10,z],.112,button,.091,button,12,true,0)
  const arrow=(u,v)=>[Xb+u,y+.103,z+v]
  face([arrow(-.066,.006),arrow(0,.074),arrow(.066,.006)],C.white)
  box(Xb,y+.103,z-.02,.048,.005,.069,C.white,0,0,0,true)
  // Covered spring-loaded starter slider channel + orange-gold T-bar handle
  const xp=x-.462
  box(xp,y+.034,44.243,.106,.062,.636,C.ink)
  box(xp,y+.066,44.243,.052,.008,.568,C.yellow,0,0,0,true)
  for(let k=0;k<4;k++)box(xp,y+.068,44.04+k*.14,.082,.006,.014,C.amber,0,0,0,true)
  rod([xp,y+.05,44.066],[xp,y+.144,43.997],.024,C.silver,.022,C.white,8,true,.3)
  rod([xp-.052,y+.144,43.997],[xp+.052,y+.144,43.997],.038,C.orange,.038,C.amber,8,true,.2)
 }
 // Both front and reverse LAP 13 timing faces have a chunky beveled gantry hood, checkered trim, and side race-light LEDs.
 const x=27.88,z=44.45
 rod([x,.85,z],[x,1.346,z],.042,'#413455',.03,C.silver)
 rod([x,.85,z],[x,.91,z],.068,C.ink,.058,C.steel,8)
 for(const s of [-1,1]){
  rod([x,1.303,z],[x+s*.245,1.517,z],.025,C.steel,.022,C.white)
  // Forked mast stays inside the gap between chutes. Both arms terminate in the clock case.
  rod([x,1.117,z],[x+s*.387,1.513,z],.042,'#572445',.054,'#fd7427',8)
  rod([x,1.117,z-.042],[x+s*.387,1.513,z-.042],.012,'#ff6e3d',.014,C.cream,6)
  plate(x+s*.49,1.712,z+.034,.19,.362,.202,'#692338',.034,.013)
  for(let j=0;j<5;j++)plate(x+s*.551,1.587+j*.061,z,.096,.039,.174,'#bc8690',.011,.007)
 }
 plate(x,1.714,z,1.084,.462,.146,'#ff8113',.052,.019)
 for(const s of [-1,1]){
  const Z=z+s*.082
  box(x,1.714,Z,.96,.372,.03,C.ink)
  sign('LAP 13',x,1.714,Z+s*.017,.948,.365,'#0c1118',s<0?0:PI,'#ceff22')
  for(const u of [-.486,.486])for(const t of [-.182,.182])front(x+u,1.714+t,Z,.018,C.steel,.25)
  // Crisp checkered racing trim tabs flanking the outer vertical rim of the LAP 13 bezel (clear of text)
  for(const side of [-1,1])for(let j=0;j<4;j++){
   const y0=1.57+j*.072,x0=x+side*.516
   face([[x0-.018,y0,Z+s*.014],[x0+.018,y0,Z+s*.014],[x0+.018,y0+.068,Z+s*.014],[x0-.018,y0+.068,Z+s*.014]],(j+(side>0?1:0))%2?C.ink:C.cream)
  }
 }
 box(x,1.95,z,.86,.018,.15,C.amber,0,0,0,true)
 // Twin glowing top gantry beacon pips
 for(const s of [-1,1]){
  box(x+s*.38,1.982,z,.075,.046,.08,C.ink)
  box(x+s*.38,1.986,z-.042,.048,.024,.014,s<0?C.cyanH:C.orangeH,0,0,0,true)
 }
 // Compact 4-LED race-status light pod on east shoulder of LAP 13 (cleanly above high-lane start tree)
 {
  const px=28.65,py=1.718,pz=44.45
  rod([28.41,py,pz],[px-.11,py,pz],.018,C.silver,.018,C.steel)
  plate(px,py,pz,.39,.154,.134,C.ink,.025,.012)
  box(px,py+.08,pz,.39,.018,.144,C.orangeH,0,0,0,true)
  for(const [k,col] of ['#ff2b2b','#ffb81c','#5cff2b','#22f0ff'].entries()){
   const lx=px+(k-1.5)*.088
   front(lx,py,pz-.068,.039,C.steel)
   front(lx,py,pz-.086,.032,col,0)
   front(lx,py,pz+.084,.032,col,0)
  }
 }
}
// Enthusiastic turquoise checkered-flag steward alien (placed in people0 so the People toggle hides/shows cleanly).
// Both feet land on the raised room pad; right hand grips the low-lane launch paddle, left hand waves the flag high.
function marshal({rod,orb,oval,face,around}){
 const navy='#392456',dark='#19132c',cream='#ffddad',aqua='#11d4c8',gold='#ffa115',red='#ff5517'
 for(const s of [-1,1]){
  const x=26.39+s*.137,z=43.84+s*.164
  oval(x+.03,.085,z-.025,.186,.158,'#2d203f')
  oval(x+.018,.086,z-.033,.139,.13,'#18142d')
  const knee=[x+.07,.44,z-.055]
  rod([26.38+s*.073,.607,43.847],knee,.098,navy,.072,'#603777')
  rod(knee,[x,.218,z],.075,navy,.06,dark)
  orb(x+.103,.428,z-.095,.076,.088,.062,red,gold)
  rod([x,.227,z],[x+.02,.312,z],.091,'#523348',.103,'#967072')
  orb(x+.032,.183,z-.037,.142,.099,.12,red,cream)
  rod([x+.04,.086,z-.036],[x+.04,.136,z-.036],.146,dark,.148,'#433149',9)
  rod([x+.04,.134,z-.036],[x+.04,.148,z-.036],.148,C.cream,.142,gold,9,false,.2)
 }
 // Dynamic forward-leaning torso in high-vis cream, orange, and indigo racer mechanic vest
 const waist=[26.365,.63,43.846],neck=[26.485,.952,43.861]
 rod(waist,neck,.148,'#d98d6d',.174,'#fff2c8',9)
 // High-vis orange racing vest trim & shoulder epaulettes
 for(const s of [-1,1]){
  rod([26.425+s*.075,.67,43.725],[26.50+s*.095,.93,43.745],.024,red,.022,gold,6,true,.15)
  orb(26.465+s*.128,.915,43.82+s*.04,.055,.032,.065,red,gold,6)
  // Folded cream-and-indigo collar lapels
  face([[26.475,.955,43.725],[26.475+s*.075,.965,43.74],[26.475+s*.055,.895,43.70]],navy,'#64438f',cream)
 }
 rod([26.354,.577,43.845],[26.386,.666,43.845],.158,'#a62516',.163,red,10)
 rod([26.426,.678,43.716],[26.536,.936,43.717],.032,navy)
 orb(26.427,.621,43.692,.05,.038,.022,gold,cream,8,0)                  // bright brass belt buckle
 // Hip-mounted tire-pressure dial gauge (white face, dark rim, red needle) + spare orange canister
 rod([26.315,.579,43.715],[26.315,.579,43.641],.078,dark,.081,navy,10)
 rod([26.315,.579,43.64],[26.315,.579,43.628],.06,C.white,.058,cream,10,true,0)
 rod([26.315,.579,43.622],[26.345,.624,43.622],.008,C.red,.006,C.red,5,true,0)
 rod([26.252,.595,43.79],[26.252,.595,43.72],.052,red,.048,gold,8)
 for(const s of [-1,1])face([[26.498,.84,43.69],[26.498+s*.058,.888,43.69],[26.498+s*.014,.876,43.69]],C.silver,C.white,C.cream)
 // Checkered sleeve bands, gauntlets, and gripping 3-fingered gloves
 const near=[26.813,.748,43.998],far=[26.105,1.025,43.639]
 for(const [a,b,h] of [[[26.55,.877,43.897],[26.658,.786,43.94],near],[[26.372,.877,43.742],[26.191,.918,43.655],far]]){
  rod(a,b,.09,'#ffbb85',.083,cream)
  const to=t=>v3(...a).lerp(v3(...b),t).toArray()
  const ring=t=>around(10,u=>v3(...to(t)).addScaledVector(norm(v3(...b).sub(v3(...a)).cross(UP)),.092*sin(u)).addScaledVector(UP,.094*cos(u)).toArray())
  for(let j=0;j<2;j++){
   const m=ring(.49+.22*j),l=ring(.71+.22*j)
   m.forEach((v,i)=>face([v,m[(i+1)%10],l[(i+1)%10],l[i]],(i+j)%2?cream:dark))
  }
  rod(b,h,.074,navy,.046,'#69448c')
  orb(...h,.067,.076,.061,'#db9776',C.cream)
  for(let j=-1;j<=1;j++)orb(h[0]+(h===near?j*.033:0),h[1]+(h===far?j*.031:0),h[2]-.043,.031,.026,.026,'#ffbc94',C.white,6)
 }
 // Crisp faceted black-and-white checkered starting flag held high and clear of LOW LANE & LAP 13
 const flag=(i,j)=>[26.149-.034*j-.092*i,.921+.112*j+.042*i,43.631+.034*sin(i*1.42+.5*j)-.033*i]
 rod(flag(0,0),flag(0,5.35),.015,navy,.011,gold,7)
 orb(...flag(0,5.42),.024,.024,.024,gold,'#fff3a0',6,0)
 for(let j=1;j<5;j++)for(let i=0;i<5;i++)
  face([flag(i,j),flag(i+1,j),flag(i+1,j+1),flag(i,j+1)],(i+j)%2?'#141022':'#fff7dc',(i+j)%2?'#2c1d38':'#ffffff')
 // Tilted turquoise alien head with swept ear-fins, 3 glossy eyes, sporty checkered helmet, goggles, and glowing antenna
 const pt=(u,v,w)=>[26.496+.87*u+.493*w,1.145+v-.095*u,43.828+.493*u-.87*w]
 for(const s of [-1,1])for(let i=0;i<2;i++){
  const a=pt(s*.113,.01+i*.069,-.043),b=pt(s*(.278+i*.042),.032+i*.102,-.145),c=pt(s*(.368+i*.028),.058+i*.142,-.182)
  rod(a,b,.096,'#027a97',.048,aqua,6)
  rod(b,c,.048,'#c8f81c',.003,'#faff94',6,true,0)
 }
 orb(...pt(0,0,0),.226,.202,.197,'#0cc4c0','#7effdb',12)
 for(let i=-1;i<=1;i++){
  const u=i*.108,v=.02-.025*i*i,w=.192-.026*i*i
  orb(...pt(u,v,w),.036,.066,.036,'#141026','#322042')
  orb(...pt(u-.005,v+.024,w+.034),.012,.017,.012,C.white,C.white,6,0)
  if(i)orb(...pt(i*.164,-.049,.132),.039,.015,.02,'#ff7d42',C.yellow,6,0)
 }
 face([pt(-.078,-.065,.191),pt(.061,-.074,.193),pt(.024,-.13,.165),pt(-.036,-.125,.165)],'#271525')
 face([pt(-.053,-.109,.179),pt(.018,-.103,.182),pt(.023,-.13,.172),pt(-.035,-.125,.172)],'#ff4974')
 // Sporty orange-and-indigo racing helmet with checkered cap band and glossy cyan-amber racing goggles
 rod(pt(0,.126,0),pt(0,.198,0),.198,navy,.164,'#ff8735',10)
 orb(...pt(0,.198,0),.166,.056,.162,red,gold,10)
 {
  const bandRing=(v,r)=>around(12,t=>pt(r*cos(t),v,r*sin(t)))
  const lo=bandRing(.136,.202),hi=bandRing(.176,.188)
  lo.forEach((p0,i)=>{
   const j=(i+1)%12
   face([p0,lo[j],hi[j],hi[i]],i%2?'#181224':'#fff4d2')
  })
 }
 // Twin sporty aviator racing goggles resting on the helmet brow
 for(const s of [-1,1]){
  const gx=s*.078,gy=.178,gz=.176
  rod(pt(gx,gy,gz-.014),pt(gx,gy,gz+.018),.048,navy,.044,C.steel,8)
  rod(pt(gx,gy,gz+.015),pt(gx,gy,gz+.024),.036,'#1aefff',.032,'#c8ffff',8,true,0)
 }
 rod(pt(-.036,.178,.182),pt(.036,.178,.182),.011,C.silver,.011,C.white,5)
 orb(...pt(0,.182,.122),.222,.032,.152,red,'#ffba21')
 const ant=[[0,.185,0],[-.038,.275,-.009],[-.094,.335,-.018],[-.174,.345,-.016],[-.226,.325,-.015]]
 ant.slice(1).forEach((b,i)=>rod(pt(...ant[i]),pt(...b),.012,i%2?gold:C.cream,.01,C.cream,5))
 orb(...pt(...ant.at(-1)),.042,.042,.042,'#ff6614','#fff46e',8,0)
}
// Split meteor with glowing amber honeycomb bore + blazing sculpted neon-orange/magenta launching speeder & comet-streak arc.
function meteor({around,rod,face,band,glowRibbon}){
 const x=27.31,y=3.052,z=45.382
 const shape=(i,r,d)=>[x+r*cos(i*PI/8),y+r*sin(i*PI/8),z+d]
 const bore=(r,d)=>around(16,(_,i)=>shape(i,r,d))
 face(bore(.361,0),'#ff9818','#ffe848')
 let rock
 for(const s of [-1,1]){
  const outer=around(16,(t,i)=>shape(i,.59+.07*sin(i*7.4),s*(.208+.067*cos(t*4))))
  const lip=bore(.376,s*.273)
  band(outer,lip,'#62306f','#ff8436',.55)
  band(lip,bore(.36,s*.225),'#ffd026','#fff8a6')
  band(bore(.36,s*.225),bore(.36,0),'#ff9f14','#ff6111',.18)
  band(bore(.361,s*.032),bore(.352,0),'#ffdf44','#fffbb8')
  if(rock)band(outer,rock,'#8645bf','#3e2162',.36)
  rock=outer
  for(let i=0;i<16;i++){
   const r=(u,v)=>shape(i+u,.352,s*v)
   for(const [a,b,c,d] of [[0,0,0,.088],[0,.088,.5,.156],[.5,.156,1,.088]])
    rod(r(a,b),r(c,d),.005,'#ffe066',.005,'#fff89a',3,false,0)
  }
 }
 for(const [u,v,r] of [[-.89,-.04,.122],[-.722,.274,.056],[.55,.434,.05],[1.52,-.12,.081],[-.76,-.326,.078],[-.48,.48,.048]]){
  ctx.put('stone',x+u,y+v,z-.04,r*1.4,r,r,'#9547ac',0,.6,.4)
 }
 const shelf=[[-.65,-.23,-.34,.1],[-.272,-.38,-.556,.27],[.28,-.357,-.645,.36],[.72,-.258,-.514,.324],[1.237,-.14,-.392,.232],[1.62,-.043,-.16,.093]]
 const rings=shelf.map(([u,h,l,r])=>around(8,t=>[x+u,y+(h+l)/2+(h-l)*.5*cos(t),z-.13+r*sin(t)]))
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],b=rings[i]
  for(let j=0;j<8;j++){
   const k=(j+1)%8
   face([a[j],b[j],a[k]],['#ffa74d','#9e4880','#56306d','#ff7033','#de4121','#4e215f','#934190','#ff9360'][j],'#612967','#421d58')
   face([b[j],a[k],b[k]],j===4?'#ff9329':'#381945',j===7?'#ee8175':'#8e4193','#603070')
  }
 }
 face(rings[0],'#53255e');face(rings.at(-1),'#773082')
 for(const u of [-.35,1.14])rod([x+u,y+(u>0?-.162:.33),z],[x+u,CEIL,z],.011,C.steel)
 // Blazing sculpted neon-orange/magenta/electric-cyan launching speeder bursting out of the bore (double-sided for artSkyway too)
 const p=(u,v,d)=>[x+u,y+v,z-.595+d]
 const hull=[[-.134,-.171],[.38,.234],[.41,.17],[.775,.334],[1.166,.436],[.82,.135],[1.31,.226],[.742,-.058],[.659,-.042],[.48,-.184],[.009,-.285]]
 for(const s of [-1,1]){
  const pt=(u,v,r=0)=>p(u,v,s*(.098+r))
  hull.forEach(([a,b],i)=>{
   const [c,d]=hull[(i+1)%hull.length]
   const blue=i>=3&&i<=7
   const fire=i<=2||i>=9
   face([pt(a,b),pt(c,d),pt(.49,.039,.068)],
    blue?'#9b18ff':fire?'#ff4818':'#ff1498',
    blue?'#14f4ff':fire?'#ff9e24':'#ff79c4',
    blue?'#3517c9':fire?'#ff1e88':'#c70868')
   if(s<0)face([pt(a,b),pt(c,d),p(c,d,.098),p(a,b,.098)],'#571c97','#3d116f')
  })
  const mark=(a,c,d=c,h=.074)=>face(a.map(([u,v])=>pt(u,v,h)),c,d)
  mark([[.039,-.066],[.373,.206],[.321,.108],[.712,.167],[.508,.016],[.198,-.031]],'#3b0f42')
  mark([[.194,.022],[.327,.128],[.298,.074],[.604,.117],[.472,.053],[.269,.021]],'#ffff4a','#ff9819',.079)
  mark([[-.076,-.166],[.642,-.028],[.475,-.16],[.01,-.267]],'#22102d')
  for(let j=0;j<5;j++){
   const a=.012+.107*j,b=-.163+.021*j
   mark([[a,b],[a+.095,b+.018],[a+.033,b-.076]],'#9cf2ff',C.white,.08)
  }
  // Glowing golden speed-dart nose shooting ahead toward the overhead circuit
  mark([[1.278,.35],[1.66,.51],[1.44,.24],[1.445,.365]],'#ffaa00','#fff9a0',.055)
  mark([[.79,.272],[1.445,.355],[1.415,.375]],'#ff4b20','#ffee44',.058)
 }
 // Glowing curved neon-orange -> blazing gold -> hot-magenta comet-streak arc rocketing from meteor bore up toward overhead circuit
 const arcPts=Array.from({length:10},(_,i)=>{
  const t=i/9
  return [x-.12+t*1.76,y-.06+t*.56+.11*sin(t*PI),z-.16-t*.44]
 })
 glowRibbon(arcPts,.13,.014,'#ff4018','#fff67a',v3(0,0,1))
 glowRibbon(arcPts.map(([ax,ay,az],i)=>[ax,ay-.045*(1-i/9),az-.025]),.095,.01,'#ff1e9c','#ffaa1c',UP)
 for(let i=0;i<arcPts.length-1;i++){
  const r0=.036*(1-i/arcPts.length)+.006,r1=.036*(1-(i+1)/arcPts.length)+.006
  rod(arcPts[i],arcPts[i+1],r0,'#ff8c1a',r1,'#fff6a0',5,false,0)
 }
 // Secondary electric-cyan swept plasma spark streaks trailing off the speeder's upper wing tips
 const wingPts=[[x+.42,y+.17,z-.58],[x+.86,y+.31,z-.59],[x+1.34,y+.41,z-.60]]
 glowRibbon(wingPts,.052,.008,'#18f0ff','#d6ffff',v3(0,0,1))
 for(let j=0;j<8;j++)ctx.box(26.57+j*1.18,4.362,46,.114,.075,11.25,'#312044')
}

export default function build(){
 const {put,box,beam,sign,group}=ctx
 const peoplePaint=bodywork(group('people0'),'Skyway • race marshal')
 marshal(peoplePaint);peoplePaint.finish()
 const sk=group('skyway0'),paint=bodywork(sk)
 const body=circuit(), F=frames(body), S=body.seg
 const nearest=(x,z,lo=0,hi=F.length-1)=>{let b=lo,d=1e9;for(let i=lo;i<=hi;i++){const q=F[i].p,e=(q.x-x)**2+(q.z-z)**2;if(e<d){d=e;b=i}}return b}
 const at=(tag,t)=>S[tag][0]+Math.round((S[tag][1]-S[tag][0])*t)

 // ribbon
 ribbonFull(paint,F)
 launchDeck(paint);meteor(paint)
 raceDetails(F,S,at,paint)

 // -- the launch table (SW pocket): low deck 0.60, high deck 0.85, both z 43.9..45.5 ----------------------------------------------------
 const TX0=26.7, TX1=29.0, TXM=27.85, TZ0=43.9, TZ1=45.5, PZ1=48.6
 // Painted dark contact shadow skirt grounded cleanly under the rear loop pad (flush at y=0.0825, clear of anti-slip mat & aisle x>=29.4)
 box((TX0+TX1)/2,.0825,(TZ1+PZ1)/2,TX1-TX0+.16,.004,PZ1-TZ1+.12,'#231c42')

 // Keep the low lane above the leading edge of the solid loop pad.
 box((TX0+TX1)/2,.4,(TZ1+PZ1)/2,TX1-TX0,.8,PZ1-TZ1,C.wall)
 box((TX0+TX1)/2,.835,(TZ1+PZ1)/2,TX1-TX0+.04,.06,PZ1-TZ1+.04,C.wallL)
 box((TX0+TX1)/2,.8,PZ1+.02,TX1-TX0,.018,.02,C.orange,0,0,0,true)
 box(TX1+.02,.8,(TZ1+PZ1)/2,.02,.018,PZ1-TZ1,C.orange,0,0,0,true)
 // kid lane ramps up onto the pad; the adult lane runs straight in. Both are short ribbons laid in the same road kit.
 {
  const lane=(pts)=>{const P=pts,Fq=frames({P,U:P.map(()=>null)});ribbonFull(paint,Fq)}
  const kid=[...lineP([27.3,.66,43.95],[27.3,.66,44.76]),...splP([[27.3,.66,44.76],[27.3,.78,45.1],[27.32,.92,45.48],[27.42,.92,45.85],[X0,YB,46.2]])]
  const adult=[...lineP([28.45,.91,43.95],[28.45,.91,45.1]),...splP([[28.45,.91,45.1],[28.2,.915,45.6],[27.8,.92,46.0],[X0,YB,46.3]])]
  lane([[27.3,.66,43.9],...kid]);lane([[28.45,.91,43.9],...adult])
  // ramp risers grounding the rising kid lane cleanly onto the low launch deck (y 0.60)
  box(27.3,.65,45.18,.3,.1,.12,C.wall)
  box(27.31,.695,45.39,.3,.19,.14,C.wall)
 }
 // Sculpted bevelled metallic launch-chute rails with glowing neon-cyan/amber guide strips & magnetic launch cradles
 for(const [x,deckY,roadY,z1,chevCol,railGlow,cradleZ] of [
   [27.3,.6,.66,44.96,C.cyanH,'#18f0ff',44.568],
   [28.45,.85,.91,45.06,C.cyanH,'#ffb824',44.692]
 ]){
  const z0=43.92, len=z1-z0, zc=(z0+z1)/2
  for(const s of [-1,1]){
   const rx=x+s*.258
   box(rx,roadY+.036,zc,.044,.082,len,C.inkL)                          // dark gunmetal chute rail body
   put('box',x+s*.236,roadY+.056,zc,.016,.032,len,C.silver,0,0,s*.45)  // bevelled metallic inner guide rail
   box(x+s*.218,roadY+.022,zc,.014,.016,len-.06,railGlow,0,0,0,true)   // continuous glowing neon-cyan / amber inner lane guide strip
   box(rx,roadY+.082,zc,.048,.022,len,C.orangeH,0,0,0,true)            // crisp glowing orange top cap lip
   for(let k=0;k<4;k++)box(rx,roadY+.042,z0+.06+k*(len-.12)/3,.058,.094,.036,C.ink) // rail stanchion clamps
   box(rx,roadY+.042,z0-.005,.06,.09,.04,C.steel)                      // front metallic entry bumper cap
   box(rx,roadY+.062,z0-.027,.034,.022,.012,railGlow,0,0,0,true)       // front entry LED pip
  }
  // Energized magnetic launch cradle coil bars seated beneath each queued miniature speeder
  for(let k=-1;k<=1;k++){
   box(x,roadY+.005,cradleZ+k*.145,.32,.008,.032,C.ink)
   box(x,roadY+.01,cradleZ+k*.145,.28,.006,.016,railGlow,0,0,0,true)
  }
  // Recessed glowing cyan/amber lane chevron inlays ahead of the timing mat (clear of racers)
  deckChevrons(place(v3(x,roadY,44.08),v3(0,0,1),UP,1),chevCol,2,.82)
 }
 // Additional clear chute deck chevrons leading into the merge
 deckChevrons(place(v3(27.3,.66,44.89),v3(0,0,1),UP,1),C.cyanH,1,.85)
 deckChevrons(place(v3(28.45,.91,45.22),v3(0,0,1),UP,1),C.amber,2,.85)
 // start gates and hooded starting-tree light housings over both lanes (all 3 GO green lamps blazing as flag drops)
 for(const [x,y,team,lamps] of [
   [27.3,.6,C.orange,['#4aff22','#66ff38','#8dff4a']],
   [28.45,.85,C.pink,['#4aff22','#66ff38','#8dff4a']]
 ]){
  // A green start. Each racer has just crossed the chequered timing mat.
  for(const side of [-1,1]){
   const px=x+side*.307
   box(px,y+.355,45.09,.068,.71,.088,C.ink)
   box(px,y+.35,45.042,.064,.62,.022,team,0,0,0,true)
   box(px-side*.036,y+.355,45.09,.016,.66,.056,C.steel)                // inner metallic gantry rail trim
   box(px,y+.02,45.09,.112,.034,.122,C.silver)                         // bolted metallic deck anchor collar
  }
  // Sculpted starting-tree light bar housing with overhanging hooded visor & individual lamp baffles
  box(x,y+.72,45.09,.72,.20,.108,C.ink)
  box(x,y+.828,45.09,.74,.024,.124,team,0,0,0,true)                    // glowing team top header cap
  box(x,y+.616,45.09,.70,.016,.116,C.silver)                           // lower metallic bezel sill
  box(x,y+.806,45.016,.49,.02,.072,C.inkL)                             // continuous hooded top brow visor
  for(let m=0;m<4;m++)box(x+(m-1.5)*.142,y+.72,45.02,.016,.145,.062,C.inkL) // vertical glare baffles
  for(let k=0;k<3;k++){
   const lx=x+(k-1)*.142
   put('post',lx,y+.72,45.036,.064,.028,.064,C.inkL,PI/2)              // recessed circular bezel ring
   put('post',lx,y+.72,45.024,.052,.024,.052,lamps[k],PI/2,0,0,true)   // blazing green GO lamp lens
   put('post',lx,y+.72,45.014,.024,.012,.024,'#e6ffbf',PI/2,0,0,true)  // white-hot LED pinpoint core
   box(lx,y+.778,45.002,.108,.015,.04,C.ink)                           // individual hooded eyebrow cap
  }
  // Tidy compact chequered racing badges flanking the outer corners (clear of the 3 hooded lamps)
  for(const side of [-1,1])for(let i=0;i<2;i++)for(let j=0;j<2;j++)
   box(x+side*(.285+.036*i),y+.70+j*.036,45.032,.034,.034,.014,(i+j)%2?team:C.white)
  for(let i=0;i<6;i++)for(let j=0;j<2;j++)
   box(x+(i-2.5)*.062,y+.069,44.26+j*.062,.062,.006,.062,(i+j)%2?C.ink:C.white)
 }

 // -- the racers, frozen mid-lap -------------------------------------------------------------------------------------------------------
 const mount=(i,fn,s=1,lift=.05,roll=0)=>{const q=F[i];fn(place(q.p.clone().addScaledVector(q.u,lift),q.f,q.u,s),paint,1)}
 const mountXZ=(x,z,lo,hi,fn,s=1,lift=.05)=>mount(nearest(x,z,lo,hi),fn,s,lift)
 mount(at('loop',.5),puff,1.08,.038)                       // Turbo Puff upside down at the loop apex
 // on the table: Dirt Angel takes a half-length lead over Pitlane Puff
 puff(place(v3(27.3,.647,44.568),v3(0,0,1),UP,1.24),paint)
 angel(place(v3(28.45,.898,44.692),v3(0,0,1),UP,1.19),paint)
 mount(at('climb',.45),angel,1.15,.04)                        // Dirt Angel on the climb
 mountXZ(32.4,51.4,S.gantry[0],S.gantry[1],scooter,1.2,.04)   // Zoomkin on the gantry crown
 mountXZ(33.0,51.4,S.gantry[0],S.gantry[1],jet,1.15,.0)       // Cloud Racers jet over the entrance
 mount(at('east',.85),jet,1.1,0)                            // second jet down the east side
 mount(at('south',.55),scooter,1.2,.04)                       // Zoomkin on the south leg
 mount(at('dive',.5),(K,p)=>puff(K,p,2),1.08,.008)                           // Turbo Puff dives to the pit

 // Luminous kinetic speed-streak wake ribbons hugging the track behind launching & climbing racers (0 extra draw calls)
 {
  const wake=(i0,len,c0,c1)=>{
   const pts=[]
   for(let k=0;k<len;k++){
    const q=F[Math.max(0,i0-k)]
    pts.push(q.p.clone().addScaledVector(q.u,.12).toArray())
   }
   if(pts.length>2)paint.glowRibbon(pts,.055,.006,c0,c1,F[i0].u)
  }
  wake(at('loop',.5),8,'#ffe866','#ff4818')
  wake(at('climb',.45),9,'#ff66c8','#ffb81c')
  wake(at('climb',.864),9,'#24f0ff','#ffe866')
 }

 // A low finned sprinter on the reverse curve, and a long streamliner on the climb.
 for(const [i,color,long] of [[at('south',.925),C.lime,false],[at('climb',.864),'#2656ef',true]]){
  const {p,f,u}=F[i],K=place(p,f,u,1),pt=K.point
  K('round',0,.112,0,long?.56:.46,.145,.246,color)
  K('round',-.022,.162,0,.243,.126,.211,'#142041')
  for(const side of [-1,1]){
   if(long)paint.rod(pt(-.182,.114,.079*side),pt(-.68,.114,.079*side),.018,'#fff275',.002,'#ff6a18',5,true,0)
   else K('tri',-.156,.141,.096*side,.142,.092,.02,C.amber,false,0,0,.44)
   for(const u of [-.14,.141]){
    paint.rod(pt(u,.063,side*.094),pt(u,.063,side*.141),.062,C.ink)
    paint.rod(pt(u,.063,side*.142),pt(u,.063,side*.148),.034,C.silver)
   }
  }
 }

 // -- the viaduct under the low parts of the climb and the dive (solid, so nobody walks under it) -------------------------------------
 {
  const colA=[C.wall,'#4a3f7d']
  const slab=(i0,i1)=>{
   let acc=0,last=F[i0].p,n=0
   for(let i=i0;i<=i1;i++){
    acc+=F[i].p.distanceTo(last);last=F[i].p
    if(acc<.45&&i!==i0)continue
    acc=0
    const q=F[i],h=q.p.y-.12;if(h<.12||h>2.45)continue
    const yaw=Math.atan2(q.f.x,-q.f.z)
    put('box',q.p.x+q.r.x*.15,h/2,q.p.z+q.r.z*.15,.074,h,.118,'#584890',0,yaw,0)
    put('box',q.p.x,h/2,q.p.z,.3,h,.5,colA[(n++)%2],0,yaw,0)
   }
  }
  slab(S.climb[0]+4,S.climb[1]-6);slab(S.dive[0],S.dive[1]-4)
  // loop pad A-frame / portal strut collars gripping the outer underside, grounded on the loop pad (y 0.865)
  {
   // North flank (t=0.25): angled A-frame grounded on the loop pad, clear of the climb ribbon
   const qN=F[at('loop',.25)], sN=qN.p.clone().addScaledVector(qN.u,-.125)
   let [aN,bN]=[-1,1].map(s=>sN.clone().addScaledVector(qN.r,s*(HW+.055)))
   if(aN.x>bN.x)[aN,bN]=[bN,aN]
   beam(aN.toArray(),bN.toArray(),.024,C.silver)
   box(sN.x,sN.y,sN.z,.56,.09,.05,C.ink)
   const fN=[[27.18,.865,48.46],[28.08,.865,48.46]]
   beam(fN[0],aN.toArray(),.022,C.silver);beam(fN[1],bN.toArray(),.022,C.silver)
   beam([(fN[0][0]+aN.x)/2,(fN[0][1]+aN.y)/2,(fN[0][2]+aN.z)/2],[(fN[1][0]+bN.x)/2,(fN[1][1]+bN.y)/2,(fN[1][2]+bN.z)/2],.018,C.silver)
   for(const [fx,fy,fz] of fN)box(fx,fy+.015,fz,.12,.03,.12,C.ink)
   // South flank (t=0.75): splayed portal frame straddling the merging lanes on the loop pad
   const qS=F[at('loop',.75)], sS=qS.p.clone().addScaledVector(qS.u,-.125)
   const topW=[27.22,sS.y,sS.z], topE=[28.42,sS.y,sS.z]
   const fS=[[27.05,.865,46.08],[28.55,.865,46.08]]
   beam(topW,topE,.024,C.silver)
   box(sS.x,sS.y,sS.z,.56,.09,.05,C.ink)
   beam(fS[0],topW,.022,C.silver);beam(fS[1],topE,.022,C.silver)
   for(const [fx,fy,fz] of fS)box(fx,fy+.015,fz,.12,.03,.12,C.ink)
  }
  const PIT=[26.62,50.55]
  box(PIT[0],.22,PIT[1],1.0,.44,.9,C.wall);box(PIT[0],.455,PIT[1],1.06,.05,.96,C.wallL)
  put('half',PIT[0],.47,PIT[1],.78,.22,.7,C.orange,0,0,PI)
  put('half',PIT[0],.455,PIT[1],.62,.1,.56,C.ink)
  sign('Pit',PIT[0]+.51,.26,PIT[1],.65,.18,C.wall,PI/2,C.yellow)
  puff(place(v3(PIT[0],.56,PIT[1]),v3(1,0,0),UP,1.05),paint,3)
 }

 // -- hangers, posts and the entrance sign -----------------------------------------------------------------------------------------------
 // Paired ceiling hangers embed cleanly into the S8 ceiling lid (y 4.40), stepping clear of banked walls before rising.
 const hang=i=>{
  const {p,r,u}=F[i],saddle=p.clone().addScaledVector(u,-.125)
  const [a,b]=[-1,1].map(side=>saddle.clone().addScaledVector(r,side*(HW+.055)))
  place(p,F[i].f,u,1)('box',0,-.15,0,.162,.084,.695,'#ff6415')
  beam(a.toArray(),b.toArray(),.024,C.silver)
  for(const side of [-1,1]){
   const edge=side<0?a:b
   const lug=u.y>0?p.clone().addScaledVector(u,.15).addScaledVector(r,side*(HW+.055)):edge
   if(u.y>0)beam(edge.toArray(),lug.toArray(),.018,C.silver)
   const tx=Math.max(26.14,Math.min(35.36,lug.x)),tz=Math.max(40.14,Math.min(51.86,lug.z))
   beam(lug.toArray(),[tx,CEIL,tz],.018,C.silver)
   put('post',tx,4.39,tz,.042,.04,.042,C.ink)
  }
 }
 hang(at('loop',.5))
 for(const x of [31.8,33.55])hang(nearest(x,51.4,S.gantry[0],S.gantry[1]))
 hang(at('climb',.86));hang(at('climb',.96))
 hang(at('ne',.5))
 hang(at('se',.5))
 for(const x of [32.6,30.4,28.9,27.45])hang(nearest(x,43.0,S.south[0],S.south[1]))
 hang(at('sw',.5))
 hang(nearest(26.3,44.35,S.dive[0],S.dive[1]))
 for(const z of [50.0,48.1,46.2,44.3]){   // slim tapered cantilever pylons in the free perimeter strip behind S8/W
  const q=F[nearest(34.8,z,S.east[0],S.east[1])],armY=q.p.y-.125,h=armY-.16
  box(35.32,.12,q.p.z,.16,.08,.22,C.wall)
  put('flute',35.32,.16+h/2,q.p.z,.062,h,.062,C.ink)
  beam([35.32,armY,q.p.z],[34.56,armY,q.p.z],.038,C.ink)
  box(34.8,armY+.012,q.p.z,.54,.026,.1,C.silver)
  beam([35.32,armY-.44,q.p.z],[34.84,armY-.02,q.p.z],.024,C.silver)
  // Crisp bright-orange cantilever knee-brace accent echoing 09.png's right-side coaster brackets (y >= 2.25 m, over S8/W)
  beam([35.28,armY-.46,q.p.z],[34.78,armY-.04,q.p.z],.028,C.orangeH)
  box(34.8,armY-.032,q.p.z,.58,.038,.125,C.orangeH)
 }

 // maintenance access: a cage-free service ladder up the rear of the east pylon at z 50.24, landing on the cantilever arm, with a hatch plate and lamp
 {
  const q=F[nearest(34.8,50.0,S.east[0],S.east[1])],top=q.p.y-.125
  for(const x of [35.2,35.34])box(x,top/2,50.24,.03,top,.03,C.steel)
  for(let y=.3;y<top-.1;y+=.26)box(35.27,y,50.24,.16,.026,.026,C.silver)
  box(35.2,top+.012,50.1,.3,.026,.4,C.orangeH,0,0,0,true)
  box(35.27,top+.5,50.24,.3,.07,.07,C.yellow,0,0,0,true)
  box(35.2,.085,50.24,.3,.005,.3,C.shadowD)
 }
 // entrance sign hung above the gantry, readable from the corridor and from the room
 for(const x of [32.0,34.0]){
  beam([x,3.55,51.62],[x,CEIL,51.62],.022,C.silver)
  put('post',x,4.39,51.62,.048,.04,.048,C.ink)
  box(x,4.11,51.62,.09,.042,.092,C.silver)                             // upper shackle bracket on sign header
 }
 box(33.0,3.82,51.62,2.68,.62,.054,C.inkL)                             // stepped outer dark architectural rim
 box(33.0,3.82,51.62,2.58,.554,.072,'#ff6815',0,0,0,true)              // glowing orange bevelled neon border
 sign('Skyway circuit',33.0,3.82,51.662,2.4,.44,C.wall,PI,C.yellow)
 sign('Skyway circuit',33.0,3.82,51.578,2.4,.44,C.wall,0,C.yellow)
 box(33.0,3.54,51.62,2.5,.025,.08,C.orange,0,0,0,true)

 // -- the floor pit-lane strip: luminous yellow-green dashes by day & brighter at night (flush, walkable) -------------------------------
 const STRIP=[[31.75,52.0],[31.75,44.4],[29.4,44.4]]
 const stripBoxes=(lit,g)=>{
  const bx=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/.45);for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;
    const alongZ=Math.abs(z1-z0)>Math.abs(x1-x0);
    if(!lit)put('box',x,.085,z,alongZ?.24:.34,.008,alongZ?.34:.24,'#1c1736',0,0,0,false)
    put('box',x,lit?.092:.089,z,alongZ?.2:.3,.01,alongZ?.3:.2,lit?'#d8ff3a':'#c4f022',0,0,0,true)}}
  for(let k=0;k<STRIP.length-1;k++)bx(...STRIP[k],...STRIP[k+1])
 }
 stripBoxes(false)
 paint.finish()
 // night layer
 const night=group('night0')
 stripBoxes(true)
 // lit lane strips: a continuous orange and cyan edge light the whole way round, dashed lime centre line, glowing underside on the gantry
 for(const sg of [1,-1])sweep(night,F,[[sg*(HW-.065),.072],[sg*(HW-.015),.072]],sg>0?C.orange:C.cyan,{lit:true})
 sweep(night,F,[[-.02,.012],[.02,.012]],C.lime,{lit:true,mask:i=>(i>>2)%3!==2})
 {
  let acc=0,last=F[0].p
  for(let i=0;i<F.length;i++){
   acc+=F[i].p.distanceTo(last);last=F[i].p
   if(acc<.7)continue;acc=0
   const q=F[i]
   if(q.p.y<2.5)continue
   const p=q.p.clone().addScaledVector(q.u,-.14);put('box',p.x,p.y,p.z,.34,.03,.2,C.cyan,0,Math.atan2(q.f.x,-q.f.z),0,true)
  }
 }
 for(const [x,y,z,c,pw,range] of [[33.2,2.4,51.0,'#ffd7a0',3.2,6],[28.3,1.4,46.0,'#c8b2ff',2.6,4],[28.0,.7,43.6,'#ffd7a0',1.6,3.2]]){
  const l=new T.PointLight(c,pw,range,2);l.position.copy(V(x,y,z));night.add(l)
 }
 box(33.0,3.54,51.62,2.5,.03,.08,C.yellow,0,0,0,true)
}

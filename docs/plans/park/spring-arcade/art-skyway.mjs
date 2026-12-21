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

const PI=Math.PI
const C={road:'#46406e',roadD:'#2a2548',wall:'#3a3163',wallL:'#8a6fd1',orange:'#ff8a2a',yellow:'#ffd23f',lime:'#c9f23a',pink:'#f23d9d',
 cream:'#fff1c4',ink:'#16141f',blue:'#2f78ff',cyan:'#4fd3ff',silver:'#cfd5e2',red:'#e0261f',mint:'#5be3b0',teal:'#2bb7b0',white:'#f6f2ea'}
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
function circuit(){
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
const BEAM=[[-HW,0],[HW,0],[HW,-.11],[-HW,-.11],[-HW,0]]
const KERB=(s)=>[[s*HW,0],[s*(HW-.06),0],[s*(HW-.06),.06],[s*HW,.06],[s*HW,0]]
const LINE=[[-.012,.004],[.012,.004]]
const WALL=(s)=>[[s*(HW-.012),.03],[s*(HW-.012),.14]]

function ribbonFull(g,F,from,to,lit=false){
 sweep(g,F,BEAM,C.road,{from,to})
 sweep(g,F,[[-HW+.01,-.11],[HW-.01,-.11]],C.roadD,{from,to})
 for(const s of [-1,1]){
  sweep(g,F,KERB(s),C.orange,{from,to})
  sweep(g,F,[[s*(HW+.001),-.086],[s*(HW+.001),.085]],C.roadD,{from,to})
  for(const y of [-.111,.084])sweep(g,F,[[s*(HW+.003),y],[s*(HW+.003),y+.036],[s*(HW-.03),y+.036]],'#ff6919',{from,to,lit:true})
 }
 sweep(g,F,[[-.012,.006],[.012,.006]],C.lime,{from,to,mask:i=>(i>>2)%3!==2})
}

// ---- minimal model frame for the racers ------------------------------------------------------------------------------------------
// place(P,f,u,s) -> K(kind, lx,ly,lz, w,h,d, colour, lit, rx,ry,rz) with x forward, y up, z to the right
function place(P,f,u,s){
 const r=norm(new T.Vector3().crossVectors(u,f))
 const fs=v3(f.x,f.y,-f.z),us=v3(u.x,u.y,-u.z),ws=new T.Vector3().crossVectors(fs,us).normalize()
 const q0=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(fs,us,ws))
 return (kind,lx,ly,lz,w,h,d,col,lit=false,rx=0,ry=0,rz=0)=>{
  const p=P.clone().addScaledVector(f,lx*s).addScaledVector(u,ly*s).addScaledVector(r,lz*s)
  const ql=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))
  // K takes overall dimensions. The shared radial primitives use unit radii.
  if(kind==='post'||kind==='spire'||kind==='round'||kind==='seed'||kind==='dome'){
   w/=2;d/=2
   if(kind==='round'||kind==='seed')h/=2
  }
  ctx.put(kind,p.x,p.y,p.z,w*s,h*s,d*s,col,q0.clone().multiply(ql),0,0,lit)
 }
}

// ---- racers (original miniatures of the kept vehicles) -----------------------------------------------------------------------------
// Turbo Puff (Pitlane Puff #2): chubby orange hover car, bubble cabin, black visor, white bolt, snail turbo with red fans, cream cone.
function puff(K){
 K('box',0,.07,0,.4,.045,.21,C.ink)
 K('round',.015,.13,0,.41,.18,.245,C.orange)
 K('round',-.01,.206,0,.245,.17,.204,C.cream)
 K('round',.038,.211,0,.19,.126,.208,C.ink)
 K('box',.113,.234,0,.015,.022,.123,C.cyan,true,0,0,.42)
 K('box',.192,.078,0,.053,.024,.24,C.red)
 for(const side of [-1,1]){
  K('box',.18,.132,side*.065,.032,.033,.054,C.white,true,0,side*.29)
  K('box',0,.121,side*.12,.092,.031,.015,C.cream,false,0,0,.41)
  K('box',-.144,.207,side*.09,.026,.123,.02,C.red,false,0,0,.3)
  for(const x of [-.131,.127]){
   const dia=x<0?.154:.123
   K('post',x,dia/2,side*.128,dia,.056,dia,C.ink,false,PI/2)
   K('post',x,dia/2,side*.157,dia*.64,.009,dia*.64,C.silver,false,PI/2)
   K('post',x,dia/2,side*.163,dia*.36,.006,dia*.36,C.red,false,PI/2)
  }
 }
 K('box',-.173,.27,0,.078,.025,.304,C.red,false,0,0,-.17)
 K('post',-.19,.165,0,.119,.08,.119,C.silver,false,0,0,PI/2)
 K('spire',-.266,.165,0,.085,.105,.085,C.cream,true,0,0,PI/2)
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
// Dirt Angel: low chrome hover bike on two inline pads, pink fenders and cowl, checker band, mint alien rider with antennae.
function angel(K){
 K('box',0,.105,0,.38,.045,.08,C.silver)
 for(const sx of [-1,1]){
  K('round',sx*.14,.125,0,.12,.06,.1,C.pink)
  K('post',sx*.13,.045,0,.115,.04,.115,C.ink)
  K('post',sx*.13,.022,0,.13,.014,.13,C.pink,true)
 }
 K('round',-.19,.16,0,.12,.08,.1,C.pink)
 K('dome',.07,.125,0,.12,.08,.085,'#bfeaf5')
 K('post',.2,.12,0,.03,.03,.03,C.pink,true,0,0,PI/2)
 for(let i=0;i<7;i++)for(const sz of [-1,1])K('box',-.126+i*.042,.111,sz*.044,.042,.026,.009,i%2?C.white:C.ink)
 for(const side of [-1,1]){
  K('box',-.048,.15,side*.053,.062,.104,.039,C.pink,false,0,0,-.55)
  K('box',.006,.208,side*.048,.136,.038,.035,C.mint,false,0,0,-.27)
  K('box',.069,.185,side*.048,.045,.047,.049,C.ink)
 }
 K('post',.069,.184,0,.021,.143,.021,C.silver,false,PI/2)
 // rider: mint skin, pink suit, big dark eyes, antennae with star bulbs, helmet band
 K('round',-.051,.204,0,.115,.13,.102,C.pink,false,0,0,-.5)
 K('seed',.0,.285,0,.121,.12,.133,C.mint)
 K('box',-.002,.318,0,.115,.026,.124,C.pink)
 for(const sz of [-1,1]){
  K('seed',.052,.285,sz*.029,.024,.041,.031,C.ink)
  K('post',.0,.354,sz*.034,.012,.075,.012,C.mint,false,sz*.3)
  K('seed',.0,.38,sz*.045,.036,.036,.036,C.yellow,true)
  K('tri',-.04,.285,sz*.045,.03,.045,.01,C.teal,false,0,sz*PI/2)
 }
}

// The same arrow stencil appears on the deck fascia and the two outward
// faces of the rail. Local X follows the racer, including through the banks.
function arrows(K,side,s){
 for(let i=-1;i<=1;i++)for(const dir of [-1,1])
   K('box',i*.112*s,dir*.033*s,side,.037*s,.095*s,.011,'#24e4ff',true,0,0,dir*.62)
}

function raceDetails(F,S,at){
 const {box,put,beam}=ctx,orange='#ff6616'
 for(const [tag,locations] of [
   ['climb',[.17,.49,.76]],['east',[.23,.47,.79]],['dive',[.16,.38]],
   ['south',[.28,.58,.86]],['ne',[.44]],['gantry',[.34]]
 ])for(const t of locations){
   const {p,f,u}=F[at(tag,t)]
   const K=place(p,f,u,1)
   for(const dir of [-1,1])arrows(K,dir*.257,1)
 }
 for(let i=S.ne[0];i<S.sw[1];i+=5){
   const {p,f,u}=F[i],K=place(p,f,u,1)
   K('box',0,-.139,0,.11,.066,.57,orange)
   K('box',.26,-.116,0,.4,.016,.128,'#139bc7',true)
 }
 // Faceted pendants tilt about the diagonal of the ceiling bay.
 for(const [x,y,z,r,c] of [[28.53,3.82,47.05,.69,orange],[29.99,3.6,46.94,.8,C.cyan],[31.51,3.72,47.45,.62,C.pink]]){
   const pt=i=>{
     const a=i*PI/5
     return [x+r*cos(a),y+r*(.25*cos(a)-.16*sin(a)),z+r*.83*sin(a)]
   }
   for(let i=0;i<10;i++){
     beam(pt(i),pt(i+1),.031,c,true)
     if(i===1||i===6){
       const [u,h,v]=pt(i)
       beam(pt(i),[u,4.39,v],.012,C.silver)
     }
   }
 }
 // Ribbed apron stops above the floor and follows the existing pad edge.
 box(28.935,.44,44.71,.109,.61,1.55,C.wall)
 box(28.997,.814,46.25,.044,.054,4.69,orange,0,0,0,true)
 for(let j=0;j<9;j++)box(29.006,.455,45.54+j*.37,.047,.654,.117,'#514284')
 arrows(place(v3(29.007,.46,44.66),v3(0,0,1),UP,2.65),0,1)
 for(const t of [.25,.75]){
   const {p}=F[at('loop',t)]
   for(const dir of [-1,1]){
     const u=p.x+dir*.295
     box(u,p.y,p.z,.084,.141,.122,C.silver)
     beam([u,p.y,p.z],[u+dir*.21,.86,p.z+(t<.5?-.28:.28)],.027,C.silver)
     put('post',u+dir*.05,p.y,p.z,.034,.033,.034,C.ink,0,0,PI/2)
   }
 }
 // End display and pegboard extension. The swept fin is shared by all
 // three sample colours and the boxes carry a two-tone lightning flash.
 function racer(K,c){
   K('round',0,.085,0,.47,.15,.204,c)
   K('round',-.03,.14,0,.25,.107,.169,'#95eaff')
   K('tri',-.14,.12,0,.12,.141,.04,C.yellow,false,0,0,.43)
   for(const x of [-.133,.132])K('post',x,.055,0,.106,.236,.106,C.ink,false,PI/2)
 }
 function pack(K){
   K('box',0,.14,0,.292,.28,.22,'#923bd2')
   for(const dir of [-1,1]){
     K('box',dir*.04,.14+dir*.042,.113,.167,.052,.009,dir>0?C.yellow:orange,true,0,0,.61)
   }
 }
 for(const y of [.45,.74,1.06,1.41])box(30.75,y,46.345,.72,.036,.316,orange)
 for(const d of [-1,1])pack(place(v3(30.84+d*.14,.466,46.337),v3(1,0,0),UP,.87))
 for(const [y,c] of [[.758,C.pink],[1.078,C.cyan]])racer(place(v3(30.83,y,46.35),v3(-1,0,0),UP,.99),c)
 for(let j=0;j<3;j++){
   const h=.422+j*.374
   box(34.79,h,48.412,.44,.039,1.236,orange)
   for(const d of [-1,0,1]){
     if(j===1&&d===1)continue
     const K=place(v3(34.741,h+.021,48.407+d*.392),v3(0,0,1),UP,d===j-1?.78:1.12)
     if(d===j-1)racer(K,[C.orange,C.pink,C.cyan][j])
     else pack(K)
   }
 }
}

// ---- the build --------------------------------------------------------------------------------------------------------------------
export default function build(){
 const {put,box,beam,sign,group}=ctx
 const sk=group('skyway0')
 const body=circuit(), F=frames(body), S=body.seg
 const nearest=(x,z,lo=0,hi=F.length-1)=>{let b=lo,d=1e9;for(let i=lo;i<=hi;i++){const q=F[i].p,e=(q.x-x)**2+(q.z-z)**2;if(e<d){d=e;b=i}}return b}
 const at=(tag,t)=>S[tag][0]+Math.round((S[tag][1]-S[tag][0])*t)

 // ribbon
 ribbonFull(sk,F,0,F.length-1)
 raceDetails(F,S,at)

 // -- the launch table (SW pocket): low deck 0.60, high deck 0.85, both z 43.9..45.5 ----------------------------------------------------
 const TX0=26.7, TX1=29.0, TXM=27.85, TZ0=43.9, TZ1=45.5, PZ1=48.6
 const deck=(x0,x1,z0,z1,top,legs=true)=>{
  box((x0+x1)/2,top-.03,(z0+z1)/2,x1-x0,.06,z1-z0,C.wallL)
  box((x0+x1)/2,top-.1,(z0+z1)/2,x1-x0-.1,.1,z1-z0-.1,C.wall)
  box((x0+x1)/2,top-.062,z0+.004,x1-x0,.045,.027,C.orange,0,0,0,true)
  if(legs)for(const sx of [x0+.1,x1-.1])for(const sz of [z0+.1,z1-.1])box(sx,(top-.12)/2,sz,.09,top-.12,.09,C.wall)
 }
 deck(TX0,TXM,TZ0,TZ1,.6)
 deck(TXM,TX1,TZ0,TZ1,.85)
 // Keep the low lane above the leading edge of the solid loop pad.
 box((TX0+TX1)/2,.4,(TZ1+PZ1)/2,TX1-TX0,.8,PZ1-TZ1,C.wall)
 box((TX0+TX1)/2,.835,(TZ1+PZ1)/2,TX1-TX0+.04,.06,PZ1-TZ1+.04,C.wallL)
 box((TX0+TX1)/2,.8,PZ1+.02,TX1-TX0,.018,.02,C.orange,0,0,0,true)
 box(TX1+.02,.8,(TZ1+PZ1)/2,.02,.018,PZ1-TZ1,C.orange,0,0,0,true)
 // kid lane ramps up onto the pad; the adult lane runs straight in. Both are short ribbons laid in the same road kit.
 {
  const lane=(pts)=>{const P=pts,Fq=frames({P,U:P.map(()=>null)});ribbonFull(sk,Fq,0,Fq.length-1)}
  const kid=[...lineP([27.3,.66,43.95],[27.3,.66,44.76]),...splP([[27.3,.66,44.76],[27.3,.78,45.1],[27.32,.92,45.48],[27.42,.92,45.85],[X0,YB,46.2]])]
  const adult=[...lineP([28.45,.91,43.95],[28.45,.91,45.1]),...splP([[28.45,.91,45.1],[28.2,.915,45.6],[27.8,.92,46.0],[X0,YB,46.3]])]
  lane([[27.3,.66,43.9],...kid]);lane([[28.45,.91,43.9],...adult])
  // ramp risers grounding the rising kid lane cleanly onto the low launch deck (y 0.60)
  box(27.3,.65,45.18,.3,.1,.12,C.wall)
  box(27.31,.695,45.39,.3,.19,.14,C.wall)
 }
 // start gates and lights over both lanes
 for(const [x,y,team] of [[27.3,.6,C.orange],[28.45,.85,C.pink]]){
  // A green start. Each racer has just crossed the chequered timing mat.
  for(const side of [-1,1]){
   box(x+side*.307,y+.355,45.09,.068,.71,.085,C.ink)
   box(x+side*.307,y+.35,45.04,.064,.62,.022,team,0,0,0,true)
  }
  box(x,y+.72,45.09,.72,.195,.09,C.ink)
  for(let k=0;k<3;k++)put('post',x-.124+k*.124,y+.72,45.019,.057,.064,.057,k===2&&team===C.pink?C.red:C.lime,PI/2,0,0,true)
  for(const side of [-1,1])for(let i=0;i<2;i++)for(let j=0;j<2;j++)
   box(x+side*(.226+.08*i),y+.68+j*.08,45.04,.08,.08,.015,(i+j)%2?team:C.white)
  for(let i=0;i<6;i++)for(let j=0;j<2;j++)
   box(x+(i-2.5)*.062,y+.069,44.26+j*.062,.062,.006,.062,(i+j)%2?C.ink:C.white)
 }
 for(const [x,y] of [[27.3,.44],[28.45,.69]])box(x,y,TZ0+.016,.94,.225,.044,C.ink)
 sign('Low lane',27.3,.44,TZ0-.01,.9,.2,C.wall,0,C.yellow)
 sign('High lane',28.45,.69,TZ0-.01,.9,.2,C.wall,0,C.yellow)
 // LAP counter on a stalk between the lanes, facing the person at the table
 beam([27.88,.85,44.45],[27.88,1.5,44.45],.025,C.ink)
 box(27.88,1.7,44.45,1.0,.44,.08,C.ink);sign('Lap 03',27.88,1.7,44.405,.9,.34,'#14101f',0,C.lime)
 sign('Lap 03',27.88,1.7,44.495,.9,.34,'#14101f',PI,C.lime)

 // -- the racers, frozen mid-lap -------------------------------------------------------------------------------------------------------
 const mount=(i,fn,s=1,lift=.05,roll=0)=>{const q=F[i];fn(place(q.p.clone().addScaledVector(q.u,lift),q.f,q.u,s))}
 const mountXZ=(x,z,lo,hi,fn,s=1,lift=.05)=>mount(nearest(x,z,lo,hi),fn,s,lift)
 mount(at('loop',.5),puff,1.08,.038)                       // Turbo Puff upside down at the loop apex
 // on the table: Dirt Angel takes a half-length lead over Pitlane Puff
 puff(place(v3(27.3,.66,44.51),v3(0,0,1),UP,1.1))
 angel(place(v3(28.45,.91,44.73),v3(0,0,1),UP,1.15))
 mount(at('climb',.45),angel,1.15,.04)                        // Dirt Angel on the climb
 mountXZ(32.4,51.4,S.gantry[0],S.gantry[1],scooter,1.2,.04)   // Zoomkin on the gantry crown
 mountXZ(33.0,51.4,S.gantry[0],S.gantry[1],jet,1.15,.0)       // Cloud Racers jet over the entrance
 mount(at('east',.85),jet,1.1,0)                            // second jet down the east side
 mount(at('south',.55),scooter,1.2,.04)                       // Zoomkin on the south leg
 mount(at('dive',.5),puff,1.15,.03)                           // Turbo Puff dives to the pit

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
  puff(place(v3(PIT[0],.56,PIT[1]),v3(1,0,0),UP,1.05))
 }

 // -- hangers, posts and the entrance sign -----------------------------------------------------------------------------------------------
 // Paired ceiling hangers embed cleanly into the S8 ceiling lid (y 4.40), stepping clear of banked walls before rising.
 const CEIL=4.42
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
 }
 // entrance sign hung above the gantry, readable from the corridor and from the room
 for(const x of [32.0,34.0]){beam([x,3.55,51.62],[x,CEIL,51.62],.022,C.silver);put('post',x,4.39,51.62,.045,.04,.045,C.ink)}
 box(33.0,3.82,51.62,2.58,.554,.06,'#ff6815',0,0,0,true)
 sign('Skyway circuit',33.0,3.82,51.656,2.4,.44,C.wall,PI,C.yellow)
 sign('Skyway circuit',33.0,3.82,51.584,2.4,.44,C.wall,0,C.yellow)
 box(33.0,3.54,51.62,2.5,.025,.07,C.orange,0,0,0,true)

 // -- the lane strip: painted by day, lit at night --------------------------------------------------------------------------------------
 const STRIP=[[31.75,52.0],[31.75,44.4],[29.4,44.4]]
 const stripBoxes=(lit,g)=>{
  const bx=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/.45);for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;
    const alongZ=Math.abs(z1-z0)>Math.abs(x1-x0);put('box',x,lit?.092:.088,z,alongZ?.2:.3,.014,alongZ?.3:.2,lit?C.lime:'#6f8a24',0,0,0,lit)}}
  for(let k=0;k<STRIP.length-1;k++)bx(...STRIP[k],...STRIP[k+1])
 }
 stripBoxes(false)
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

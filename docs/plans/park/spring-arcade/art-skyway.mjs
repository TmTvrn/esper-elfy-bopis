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
const KERB=(s)=>[[s*HW,0],[s*(HW-.06),0],[s*(HW-.06),.062],[s*HW,.062],[s*HW,0]]
const LINE=[[-.012,.004],[.012,.004]]
const WALL=(s)=>[[s*(HW-.012),.03],[s*(HW-.012),.14]]

function ribbonFull(g,F,from,to,lit=false){
 sweep(g,F,BEAM,C.road,{from,to})
 sweep(g,F,[[-HW+.01,-.11],[HW-.01,-.11]],C.roadD,{from,to})
 // recessed dark central box-girder keel along the ribbon underside for overhead silhouette depth
 sweep(g,F,[[-.08,-.111],[.08,-.111],[.058,-.144],[-.058,-.144]],C.inkL,{from,to})
 for(const s of [-1,1]){
  sweep(g,F,KERB(s),C.orange,{from,to})
  // contrasting dark inner guardrail bevel & crisp warm upper trim lip
  sweep(g,F,[[s*(HW-.066),.002],[s*(HW-.066),.058],[s*(HW-.056),.066]],C.inkL,{from,to})
  sweep(g,F,[[s*(HW-.046),.066],[s*(HW+.002),.066]],C.amber,{from,to})
  sweep(g,F,[[s*(HW+.001),-.086],[s*(HW+.001),.085]],C.roadD,{from,to})
  for(const y of [-.111,.084])sweep(g,F,[[s*(HW+.003),y],[s*(HW+.003),y+.036],[s*(HW-.03),y+.036]],C.orangeH,{from,to,lit:true})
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
const RACERS=[[coupe,C.pink,C.yellow],[wedge,C.lime,C.coral],[bug,C.cyan,C.pink],[sled,C.orange,C.blue],
 [wedge,C.yellow,C.blue],[bug,C.mint,C.red],[sled,C.pink,C.cyan],[coupe,C.blue,C.lime]]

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

function raceDetails(F,S,at){
 const {box,put,beam}=ctx,orange='#ff6616'
 // Side fascia cyan speed arrows with subtle recessed dark backing pads
 for(const [tag,locations] of [
   ['climb',[.17,.49,.76]],['east',[.23,.47,.79]],['dive',[.16,.38]],
   ['south',[.28,.58,.86]],['ne',[.44]],['gantry',[.34]]
 ])for(const t of locations){
   const {p,f,u}=F[at(tag,t)]
   const K=place(p,f,u,1)
   for(const dir of [-1,1]){
     K('box',0,0,dir*.253,.39,.132,.008,C.ink)
     arrows(K,dir*.259,1)
   }
 }
 // Segmented glowing cyan/amber speed-chevron inlays along visible track roadbed runs
 for(const [tag,locations] of [
   ['climb',[.14,.32,.62,.82]],['gantry',[.2,.52,.82]],['east',[.2,.52,.8]],
   ['south',[.18,.42,.7,.88]],['dive',[.22,.56]]
 ])for(let k=0;k<locations.length;k++){
   const {p,f,u}=F[at(tag,locations[k])]
   deckChevrons(place(p,f,u,1),k%2?C.amber:C.cyanH,2,.92)
 }
 // Overhead transverse orange ribs & glowing cyan under-deck speed panels (headroom >= 2.25 m)
 const ribSpan=(i0,i1)=>{
   for(let i=i0;i<i1;i+=5){
     const {p,f,u}=F[i]
     if(p.y<2.42)continue
     const K=place(p,f,u,1)
     K('box',0,-.142,0,.114,.068,.58,orange)
     K('box',0,-.176,0,.09,.016,.44,C.inkL)
     K('box',.26,-.12,0,.38,.018,.134,'#18b9e6',true)
   }
 }
 ribSpan(S.climb[0],S.sw[1])
 ribSpan(S.dive[0],S.dive[1])
 // Multi-ring glowing neon gate hoops (gold / cyan / coral) with overhead hanger shackles anchored into lid0 (y=4.42)
 for(const [x,y,z,r,core,halo] of [
   [28.86,3.84,47.05,.62,'#ff9424','#ffe066'],
   [30.25,3.60,46.94,.78,C.cyanH,'#b8f8ff'],
   [31.70,3.74,47.45,.60,C.coral,'#ffa8ca']
 ]){
   const N=8
   const pt=(i,rad,dy=0)=>{
     const a=i*2*PI/N
     return [x+rad*cos(a),y+dy+rad*(.24*cos(a)-.15*sin(a)),z+rad*.82*sin(a)]
   }
   for(let i=0;i<N;i++){
     beam(pt(i,r*1.05,.028),pt(i+1,r*1.05,.028),.042,C.inkL)          // outer dark bevel chassis ring
     beam(pt(i,r,0),pt(i+1,r,0),.035,core,true)                        // primary glowing neon ring
     beam(pt(i,r*.86,-.024),pt(i+1,r*.86,-.024),.016,halo,true)        // concentric inner halo ring
     if(i%2===0)beam(pt(i,r*1.05,.028),pt(i,r*.86,-.024),.012,C.silver) // radial bridge clip joining rings
     if(i===1||i===5){
       const [u,h,v]=pt(i,r*1.03,.016)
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
    beam(a,b,.06,C.orangeH,true)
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
 // End display (S8/I) and wall shelving bay (S8/W). Crisper sculpted die-cast racers and window/lightning collector packs.
 const racer=(K,c,a)=>{const r=RACERS[c];r[0](K,r[1],r[2])}
 function pack(K){
   K('box',0,.14,0,.292,.28,.22,'#8235c9')                             // vibrant purple carton body
   for(const y of [.015,.268])K('box',0,y,0,.298,.028,.226,'#4d2080')  // bevelled top/bottom carton caps
   K('box',0,.142,.109,.242,.215,.008,'#2c1654')                       // recessed front window/graphic panel
   for(const dir of [-1,1]){
     K('box',dir*.038,.144+dir*.042,.115,.165,.048,.01,dir>0?C.yellow:orange,true,0,0,.61)
   }
   K('box',.055,.072,.115,.1,.028,.01,C.cyanH,true)                    // mini racer silhouette accent strip
 }
 // S8/I south-facing end display (strictly within S8/I x 30.3..31.2, z 46.18..49.18)
 box(30.75,.083,46.35,.82,.005,.42,C.shadow)                           // floor contact shadow pad
 box(30.75,.14,46.35,.76,.11,.33,C.inkL)                               // grounded plinth kick
 box(30.75,.82,46.505,.74,1.36,.028,'#2b224a')                         // dark recessed backing board
 for(const dx of [-.372,.372])box(30.75+dx,.82,46.35,.048,1.38,.34,'#6d56ab') // framed purple side cheeks
 for(const y of [.45,.74,1.06,1.41]){
   box(30.75,y,46.345,.72,.036,.316,orange)
   box(30.75,y+.012,46.186,.72,.016,.016,C.amber,0,0,0,true)           // glowing shelf front trim lip
   box(30.75,y-.024,46.345,.71,.014,.3,C.ink)                          // under-shelf shadow strip
 }
 for(const d of [-1,1])pack(place(v3(30.84+d*.14,.466,46.337),v3(1,0,0),UP,.87))
 // two collectible racers per shelf, nose to tail, each a different silhouette and palette
 {let k=0
  for(const y of [.758,1.078,1.428])for(const x of [31.0,30.58])racer(place(v3(x,y,46.35),v3(-1,0,0),UP,.62),(k++)%RACERS.length)}

 // Hero trophy on the S8/I display: a giant Turbo Puff on a podium under a pink halo ring and star bursts (on its own plinth, above the shelf)
 box(30.75,1.57,46.36,.8,.07,.34,C.inkL)
 box(30.75,1.61,46.36,.76,.016,.3,C.amber,0,0,0,true)
 puff(place(v3(30.95,1.66,46.36),v3(-1,0,0),UP,1.5))
 {const hc=[30.75,2.12,46.62],N=14
  for(let i=0;i<N;i++){const a=i*2*PI/N,b=(i+1)*2*PI/N
   beam([hc[0]+.62*cos(a),hc[1]+.52*sin(a),hc[2]],[hc[0]+.62*cos(b),hc[1]+.52*sin(b),hc[2]],.04,C.coral,true)}
  for(let i=0;i<8;i++){const a=i*PI/4
   put('spire',hc[0]+.78*cos(a),hc[1]+.68*sin(a),hc[2],.09,.2,.09,i%2?C.yellow:C.cyanH,0,0,a-PI/2,true)}}
 // S8/W east wall bay visible from artSkywayLaunch (strictly within S8/W x 34.55..35.15, z 42.9..49.1)
 box(34.81,1.535,48.412,.48,.062,1.32,'#6d56ab')                       // upper cabinet cornice header
 box(34.58,1.50,48.412,.024,.016,1.24,C.yellow,0,0,0,true)             // warm under-valence shelf glow strip
 for(const dz of [-.63,.63])box(34.81,.82,48.412+dz,.48,1.46,.052,'#6d56ab') // cabinet vertical side cheeks
 for(let j=0;j<3;j++){
   const h=.422+j*.374
   box(34.79,h,48.412,.44,.039,1.236,orange)
   box(34.57,h+.012,48.412,.018,.018,1.236,C.yellow,0,0,0,true)        // crisp gold shelf lip
   box(34.79,h-.026,48.412,.42,.014,1.22,C.ink)                        // under-shelf shadow bar
   for(const d of [-1,0,1]){
     if(j===1&&d===1)continue
     // Face local +r westward into the room (-x) so pack graphics & racer profiles face artSkywayLaunch
     const K=place(v3(34.741,h+.021,48.407+d*.392),v3(0,0,-1),UP,d===j-1?.82:1.12)
     if(d===j-1)racer(K,[3,1,2][j])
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
 // Painted dark contact shadow skirt grounded cleanly on the S8 floor pad (y=0.08), clear of the aisle lane strip (x>=29.4)
 box((TX0+TX1)/2,.0825,(TZ0+PZ1)/2,TX1-TX0+.18,.005,PZ1-TZ0+.18,'#231c42')
 box((TX0+TX1)/2,.0845,(TZ0+TZ1)/2,TX1-TX0-.04,.005,TZ1-TZ0-.04,C.shadow)
 const deck=(x0,x1,z0,z1,top,legs=true)=>{
  box((x0+x1)/2,top-.03,(z0+z1)/2,x1-x0,.06,z1-z0,C.wallL)
  box((x0+x1)/2,top-.1,(z0+z1)/2,x1-x0-.1,.1,z1-z0-.1,C.wall)
  // Crisp bright orange perimeter bevel rim + dark recessed shadow reveal under the deck overhang
  box((x0+x1)/2,top-.022,z0-.006,x1-x0+.02,.038,.034,C.orangeH,0,0,0,true)
  box((x0+x1)/2,top-.054,z0+.004,x1-x0,.022,.028,C.ink)
  box(x0-.004,top-.022,(z0+z1)/2,.028,.038,z1-z0,C.orangeH,0,0,0,true)
  if(legs)for(const sx of [x0+.1,x1-.1])for(const sz of [z0+.1,z1-.1]){
   box(sx,(top-.12)/2,sz,.09,top-.12,.09,C.wall)
   box(sx,(top-.12)/2,sz-.042,.064,top-.14,.014,C.wallM)               // sculpted front leg pilaster rib
   box(sx,.102,sz,.128,.044,.128,C.ink)                                // grounded dark base plinth shoe
   box(sx,.085,sz,.22,.006,.22,C.shadowD)                              // tight leg contact shadow pad
  }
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
 // Sculpted bevelled metallic launch-chute side rails, recessed glowing cyan/amber deck chevrons, and tactile launch triggers/levers
 for(const [x,deckY,roadY,z1,chevCol,team,trigX,btnCol,knobCol] of [
   [27.3,.6,.66,44.96,C.amber,C.orange,27.71,C.cyanH,C.yellow],
   [28.45,.85,.91,45.06,C.cyanH,C.pink,28.86,C.lime,C.orange]
 ]){
  const z0=43.92, len=z1-z0, zc=(z0+z1)/2
  for(const s of [-1,1]){
   const rx=x+s*.258
   box(rx,roadY+.036,zc,.044,.082,len,C.inkL)                          // dark gunmetal chute rail body
   put('box',x+s*.236,roadY+.056,zc,.016,.032,len,C.silver,0,0,s*.45)  // bevelled metallic inner guide rail
   box(rx,roadY+.082,zc,.048,.022,len,C.orangeH,0,0,0,true)            // crisp glowing orange top cap lip
   for(let k=0;k<4;k++)box(rx,roadY+.042,z0+.06+k*(len-.12)/3,.058,.094,.036,C.ink) // rail stanchion clamps
   box(rx,roadY+.042,z0-.005,.06,.09,.04,C.steel)                      // front metallic entry bumper cap
   box(rx,roadY+.062,z0-.027,.034,.022,.012,chevCol,0,0,0,true)        // front entry LED pip
  }
  // Recessed glowing cyan/amber lane chevron inlays ahead of the timing mat (clear of racers)
  deckChevrons(place(v3(x,roadY,44.08),v3(0,0,1),UP,1),chevCol,2,.82)
  // Tactile kid/adult arcade launch trigger pod & pull-back lever (strictly on launch deck, zero aisle intrusion)
  const tz=44.03
  box(trigX,deckY+.029,tz,.18,.058,.2,C.ink)                           // dark control pod base
  box(trigX,deckY+.055,tz,.186,.012,.206,team,0,0,0,true)              // glowing team trim rim
  put('box',trigX,deckY+.062,tz,.155,.014,.175,C.steel,-.16,0,0)       // angled metallic faceplate
  box(trigX-.038,deckY+.068,tz,.024,.014,.095,C.ink)                   // recessed lever track slot
  beam([trigX-.038,deckY+.062,tz+.018],[trigX-.038,deckY+.175,tz-.032],.011,C.silver) // chrome pull-back lever shaft
  put('round',trigX-.038,deckY+.185,tz-.036,.032,.032,.032,knobCol)    // tactile spherical lever handle grip
  put('post',trigX+.04,deckY+.064,tz+.01,.042,.016,.042,C.ink)         // slap-button bezel collar
  put('dome',trigX+.04,deckY+.071,tz+.01,.035,.032,.035,btnCol,0,0,0,true) // glowing slap-launch dome button
 }
 // Additional clear chute deck chevrons leading into the merge
 deckChevrons(place(v3(27.3,.66,44.89),v3(0,0,1),UP,1),C.cyanH,1,.85)
 deckChevrons(place(v3(28.45,.91,45.22),v3(0,0,1),UP,1),C.amber,2,.85)
 // start gates and hooded starting-tree light housings over both lanes
 for(const [x,y,team,lamps] of [
   [27.3,.6,C.orange,[C.lime,C.lime,C.lime]],
   [28.45,.85,C.pink,[C.lime,C.yellow,C.red]]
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
   put('post',lx,y+.72,45.036,.062,.028,.062,C.inkL,PI/2)              // recessed circular bezel ring
   put('post',lx,y+.72,45.024,.048,.024,.048,lamps[k],PI/2,0,0,true)   // glowing starting-tree lamp lens
   box(lx,y+.778,45.002,.108,.015,.04,C.ink)                           // individual hooded eyebrow cap
  }
  // Tidy compact chequered racing badges flanking the outer corners (clear of the 3 hooded lamps)
  for(const side of [-1,1])for(let i=0;i<2;i++)for(let j=0;j<2;j++)
   box(x+side*(.285+.036*i),y+.70+j*.036,45.032,.034,.034,.014,(i+j)%2?team:C.white)
  for(let i=0;i<6;i++)for(let j=0;j<2;j++)
   box(x+(i-2.5)*.062,y+.069,44.26+j*.062,.062,.006,.062,(i+j)%2?C.ink:C.white)
 }
 for(const [x,y] of [[27.3,.44],[28.45,.69]])box(x,y,TZ0+.016,.96,.22,.044,C.ink)
 sign('Low lane',27.3,.44,TZ0-.01,.9,.2,C.wall,0,C.yellow)
 sign('High lane',28.45,.69,TZ0-.01,.9,.2,C.wall,0,C.yellow)
 // LAP counter on a stalk between the lanes, with hooded telemetry bezel & chrome mounting yokes
 beam([27.88,.85,44.45],[27.88,1.5,44.45],.025,C.ink)
 put('post',27.88,.87,44.45,.058,.034,.058,C.silver)                   // base mounting flange
 put('post',27.88,1.47,44.45,.046,.042,.046,C.silver)                  // upper yoke collar
 box(27.88,1.7,44.45,1.0,.44,.08,C.ink)
 box(27.88,1.93,44.45,1.06,.032,.135,C.inkL)                           // overhanging hooded telemetry visor
 box(27.88,1.478,44.45,.96,.018,.094,C.cyanH,0,0,0,true)               // glowing cyan bottom accent trim
 for(const dx of [-.512,.512])box(27.88+dx,1.7,44.45,.026,.45,.096,C.steel) // metallic side end-caps
 sign('Lap 03',27.88,1.7,44.405,.9,.34,'#14101f',0,C.lime)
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

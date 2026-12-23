// Art Room (#45) seat: art-jewelry2. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Jewelry counter on the east wall of the Opal Atelier (A1, level 2, floor y 12.08), facing west into the aisle.
//   Glass Grove light tree (Products #111; the sign #112 is a design reference only and is not built), Virelight brooch with its
//   glow (#146; the sign #147 is retired and not built) and the Calyx Crystal Cradle that carries the Dawn, Tide and Dusk Prisms.
// The Plume Shard spinner (art-jewelry.mjs) and the Calyx Orbit demo (art-sound.mjs) were moved here by Steven's "one jewelry section"
// call. The atelier seat then pulled the whole section inside A1: see the "Atelier court" block at the end of this file (rug, turntable
// dais under the Calyx Orbit demo at (37.0, 31.7), Plume Shard pad at (39.4, 28.3), chandelier and sign).
// Counter x 39.1..40.0, z 28.9..33.4, bays from the north end: Glass Grove (z 32.65), Virelight (31.15), Calyx Crystal Cradle (29.65). Aisle in front: 2.1 m to the charm row end (x 37.0), 1.6 m to the island end (x 37.5).
import * as T from 'three'
import tideformDial from '../../../assets/logos/tideform-dial.jpg?inline'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
const PI=Math.PI
const qy=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
const GOLD='#d9a63a',GOLD2='#b98425',PLUM='#3b1f55',PLUM2='#2a1540',CREAM='#f3e9d2',OAK='#c9955a',OAK2='#e2b57c',ICE='#d4efff',WARM='#ffe9a8'
export default function build(){
 const {put,sign,group,beam}=ctx
 group('jewelry2')
 const FY=12.08,WALL=40,CZ=31.15,L=4.5          // counter centre z and length; origin plan x at the wall
 // Face frame: origin at the wall (WALL,CZ) at floor FY, outward normal heading th (PI = facing west). u runs left to right as seen
 // from the aisle (south at this heading), h is height above the floor, v is distance out from the wall.
 function frame(cx,fy,cz,th){
  const ry=th+PI/2,tx=-sin(th),tz=cos(th),nx=cos(th),nz=sin(th)
  const at=(u,h,v)=>[cx+u*tx+v*nx,fy+h,cz+u*tz+v*nz]
  const part=(k,u,h,v,w,hh,d,c,roll=0,tilt=0,lit=false)=>{
   const [X,Y,Z]=at(u,h,v)
   if(!roll&&!tilt)put(k,X,Y,Z,w,hh,d,c,0,ry,0,lit)
   else put(k,X,Y,Z,w,hh,d,c,qy(ry).multiply(qz(roll)).multiply(qx(tilt)),0,0,lit)
  }
  // A plane tilted about the u axis at (u0,h0,v0). a along u, b up the slope, c out of the surface. pre turns a post to face c.
  function plane(u0,h0,v0,tilt){
   const cs=cos(tilt),sn=sin(tilt)
   const P=(a,b,c)=>at(u0+a,h0+b*cs-c*sn,v0+b*sn+c*cs)
   const p=(k,a,b,c,w,hh,d,col,roll=0,lit=false,pre=0)=>{
    const [X,Y,Z]=P(a,b,c)
    const q=qy(ry).multiply(qx(tilt)).multiply(qz(roll))
    if(pre)q.multiply(qx(pre))
    put(k,X,Y,Z,w,hh,d,col,q,0,0,lit)
   }
   return {P,p}
  }
  return {at,part,plane,ry}
 }
 const f=frame(WALL,FY,CZ,PI)
 const BAY=[-1.5,0,1.5]                       // bay centres along u (Glass Grove, Virelight, Crystal Cradle), bays 1.5 m wide
 const DECK=.86                               // case floor
 // Sculpted tapered stanchion in a face frame: stepped brass foot, tapered fluted shaft, flared capital, optional finial bead.
 function stanchion(fr,u,h0,h1,v,r,col,cap=false){
  const foot=.022,neck=.026,shaft=Math.max(.02,h1-h0-foot-neck)
  fr.part('post',u,h0+foot/2,v,r*1.35,foot,r*1.35,GOLD2)
  fr.part('flute',u,h0+foot+shaft/2,v,r,shaft,r,col)
  fr.part('flute',u,h1-neck/2,v,r*1.05,neck,r*1.05,GOLD2,PI)
  if(cap)fr.part('seed',u,h1+.009,v,r*.9,r*.9,r*.9,col)
 }

 // ---- Counter, back panel and sign -----------------------------------------------------------------------------
 f.part('box',0,1.3,.05,L+.2,2.6,.1,PLUM2)                                    // back panel on the wall
 f.part('box',0,2.62,.07,L+.2,.05,.06,GOLD)
 f.part('box',0,2.28,.1,L-.1,.5,.03,'#1a0c2a')                                // dark header plate
 f.part('box',0,2.28,.12,L-.2,.02,.02,GOLD,0,0,true)
 sign('Jewelry',...f.at(0,2.3,.13),2.8,.42,'#1a0c2a',f.ry,'#ffd98a')
 // recessed gold-beveled gallery backings per bay so jewelry silhouettes pop off the plum wall
 for(const u of BAY){
  f.part('box',u,1.46,.103,1.34,1.12,.012,GOLD2)
  f.part('box',u,1.46,.107,1.28,1.06,.012,'#1f1035')
 }
 f.part('box',0,.425,.45,L,.85,.9,PLUM)                                       // counter body
 f.part('box',0,.12,.905,L-.1,.05,.01,'#ffcf6a',0,0,true)                      // lit gold trim at the toe
 f.part('box',0,.855,.45,L+.04,.04,.94,GOLD)                                  // gold top rim
 f.part('box',0,DECK+.005,.45,L-.06,.01,.84,CREAM)                            // cream felt deck
 // glass case frames: sculpted tapered gold stanchions at the bay joints and clean cross rails (front rail omitted for cart-height sightlines)
 for(let i=0;i<=3;i++){
  const u=-L/2+.03+i*(L-.06)/3
  for(const v of [.06,.86])stanchion(f,u,DECK,1.25,v,.017,GOLD,v>.5)
  f.part('box',u,1.25,.46,.024,.024,.8,GOLD)                                 // cross rails aligned to bay joints so displays stay unobstructed
 }
 f.part('box',0,1.25,.06,L,.028,.028,GOLD)                                    // back top rail only, so the front stays open at cart height
 // bay name plates on the counter front with brass backing bevels
 for(const [u,name,bg,fg] of [[BAY[0],'Glass Grove','#efe3c8','#7a5a1c'],[BAY[1],'Virelight','#0b2f33','#ffd98a'],[BAY[2],'Calyx Prisms','#2a1540','#ffd98a']]){
  f.part('box',u,.5,.904,1.15,.28,.012,GOLD2)
  f.part('box',u,.5,.907,1.12,.25,.01,GOLD)
  sign(name,...f.at(u,.5,.913),1.1,.24,bg,f.ry,fg)
 }

 // ---- Bay A: Glass Grove light tree (#111) ------------------------------------------------------------------------
 // Gold stem, gold branches and crystal leaves that glow (lit). The tree stands on the case top, as in the image, with the
 // wooden parts tray angled inside the case below. About 1.0 m tall, 1.8x the real light tree so it reads at cart height.
 {
  const u0=BAY[0],H0=1.27
  for(const v of [.28,.64])f.part('box',u0,1.245,v,1.46,.02,.02,GOLD2)       // twin bearer rails spanning Bay A joints under the pad
  f.part('box',u0,H0-.014,.46,.72,.016,.72,GOLD2)                             // brass bevel under the pad
  f.part('box',u0,H0-.01,.46,.7,.03,.7,CREAM)                                 // pad closing the case top under the tree
  f.part('box',u0,H0+.008,.46,.6,.012,.6,PLUM2)                               // dark velvet inlay so the gold foot pops cleanly
  // angled parts tray inside the case: oak tray with contrasting navy-velvet liner, physical standoffs, loose leaf crystals, tweezers and socket
  const tu=u0-.02,tv=.48
  f.part('box',tu,DECK+.025,tv+.06,.66,.05,.32,PLUM2)                         // low velvet cradle base
  f.part('box',tu,DECK+.006,tv+.06,.68,.012,.34,GOLD2)                        // brass base trim
  for(const du of [-.24,.24])stanchion(f,tu+du,DECK,DECK+.22,tv-.15,.016,GOLD2)   // twin tapered brass riser props behind the angled tray
  const tr=f.plane(tu,DECK+.155,tv,-1.08),tp=tr.p
  tp('box',0,0,0,.74,.48,.034,OAK)                                            // oak tray body
  for(const sb of [-1,1])tp('box',0,sb*.225,.022,.74,.03,.02,OAK2)            // top/bottom oak bevel rims
  for(const sa of [-1,1])tp('box',sa*.355,0,.022,.03,.42,.02,OAK2)            // left/right oak bevel rims
  tp('box',0,0,.017,.68,.42,.008,'#dfd0ae')                                   // champagne inner bevel
  tp('box',0,0,.021,.65,.39,.012,'#1b1738')                                   // contrasting dark navy-velvet liner
 }

 // ---- Bay B: Virelight brooch with its glow (#146) --------------------------------------------------------------
 // Round brooch: gold knurled rim, black lacquer face, a broken circuit of teal beads around a lit moonstone, and 24 fine gold
 // circuit spokes ending in beads. A gold triangle sits at the foot of the rim and a small gold loop at the side. It rests on dark
 // teal velvet in a beveled gold tray on a grounded brass easel tilted toward the shopper, lifted on a brass standoff over a lit teal pool.
 {
  const u0=BAY[1]
  // grounded easel base and twin tapered brass support struts under the tilted tray
  f.part('box',u0,DECK+.008,.55,.8,.014,.36,GOLD2)
  f.part('box',u0,DECK+.022,.55,.76,.032,.32,'#082c2e')
  for(const du of [-.26,.26])stanchion(f,u0+du,DECK,DECK+.29,.31,.017,GOLD2)
  f.part('box',u0,DECK+.15,.31,.52,.018,.018,GOLD)                            // horizontal brass stretcher bar
  const pl=f.plane(u0,DECK+.215,.49,-.94),p=pl.p
  p('box',0,0,0,.84,.64,.032,GOLD)                                            // gold tray base
  for(const sb of [-1,1])p('box',0,sb*.305,.022,.84,.03,.022,GOLD2)           // raised beveled gold gallery lip
  for(const sa of [-1,1])p('box',sa*.405,0,.022,.03,.58,.022,GOLD2)
  p('box',0,0,.018,.78,.58,.012,'#d8c89e')                                    // contrasting champagne inner bevel
  p('box',0,0,.024,.74,.54,.018,'#083c3e')                                    // deep teal velvet cushion
  p('flute',0,0,.049,.11,.026,.11,GOLD2,0,false,PI/2)                         // tapered brass physical standoff lifting brooch off the velvet
 }

 // ---- Bay C: Calyx Crystal Cradle with the Dawn, Tide and Dusk Prisms ------------------------------------------------
 // After the cradle display (studies/astra/production/store/cradle.webp): a plum plinth with gold trim, cream cartons with a
 // hinged enamel lid and matching diadem: Dawn amber, Tide teal, Dusk violet.
 {
  const u0=BAY[2],CRY=['Dawn','Tide','Dusk']
  f.part('box',u0,DECK+.04,.46,1.4,.07,.74,PLUM2)
  f.part('box',u0,DECK+.078,.46,1.42,.015,.76,GOLD)
  f.part('box',u0,DECK+.088,.61,1.34,.008,.32,'#261440')                      // velvet front deck runner
  f.part('box',u0,DECK+.162,.27,1.34,.155,.34,PLUM)                           // elevated velvet step so the back row reads clearly over the front
  f.part('box',u0,DECK+.162,.442,1.34,.15,.01,'#1d1033')                      // deep velvet front fascia on step
  f.part('box',u0,DECK+.243,.27,1.36,.014,.36,GOLD)                           // gold lip on step
  CRY.forEach((name,i)=>{
   const u=u0-.46+i*.46
   f.part('box',u,1.206,.408,.35,.368,.252,CREAM)
   f.part('box',u,1.323,.631,.406,.352,.042,PLUM2,0,-.144)
   f.part('box',u,DECK+.045,.829,.37,.092,.01,GOLD2)                          // brass backing bevel behind plinth sign
   sign(name,...f.at(u,DECK+.045,.836),.34,.07,'#2a1540',f.ry,'#ffd98a')
  })
 }

 // One vertex-painted case, in the same (u,h,v) coordinates as the counter.
 // The rear forms, diadem bands, sample wheels and lamps are in art-jewelry.mjs.
 function showcase(){
  const pos=[],rgb=[],colors=new Map(),tau=2*PI
  const white='#fffef4',ivory='#ffe4aa',gold='#ffbb51',wine='#410e34',ink='#160c25'
  const brass=['#79301c','#cb6022',gold,'#fff1aa'],ice=['#223873','#4975ee','#77edff','#fff9fe']
  const tide=['#053e67','#048db4','#2df3e3','#d8fffe'],dawn=['#aa241f','#ff5919','#ffbe37','#fff9c1']
  const dusk=['#44147e','#9a46ed','#ef97ff','#ffecff'],rose=['#8b1149','#f52664','#ff9193','#fff0cc']
  const silver=['#2a2347','#72517c','#d8cce9',white],pearl=['#592e72','#b28dd2','#ffd1ef','#cbffff']
  const opals=[rose,tide,dawn,dusk,ice],sides=[-1,1]
  const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n,i))
  const loop=(row,fn)=>row.forEach((a,i)=>fn(a,row[(i+1)%row.length],i))
  const flat=(a,b,c=0)=>[a,b,c]
  let place=flat
  function vertex(p,c){
   if(!colors.has(c))colors.set(c,new T.Color(c))
   const tint=colors.get(c)
   pos.push(...place(...p));rgb.push(tint.r,tint.g,tint.b)
  }
  function tri(a,b,c,A,B=A,C=A){vertex(a,A);vertex(b,B);vertex(c,C)}
  function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(a,c,d,A,C,D)}
  function panel(x,y,z,w,h,a,b,c=a,d=b){
   quad([x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],a,b,c,d)
  }
  // A crease carries a narrow specular plane along both stiff wires and soft folds.
  function wire(path,r,p=brass,closed=false){
   const n=path.length
   const sections=path.map(([x,y,z],i)=>{
    const a=path[i-1]||(closed?path[n-1]:path[0]),b=path[i+1]||(closed?path[0]:path[n-1])
    const t=Math.atan2(b[1]-a[1],b[0]-a[0]),w=Array.isArray(r)?r[i]:r
    return [[x+w*sin(t),y-w*cos(t),z],[x,y,z+w*.8],[x-w*sin(t),y+w*cos(t),z]]
   })
   for(let i=closed?0:1;i<n;i++){
    const [a,b,c]=sections[(i+n-1)%n],[d,e,g]=sections[i]
    quad(a,b,e,d,p[0],p[2],p[3],p[1]);quad(b,c,g,e,p[3],p[2],p[1],p[3])
    if((Array.isArray(r)?r[i]:r)>.01)quad(a,d,g,c,p[0],p[1],p[0],p[1])
   }
  }
  function hoop(x,y,z,w,h,r,p=brass,n=10){
   wire(ring(n,t=>[x+w*cos(t),y+h*sin(t),z]),r,p,true)
  }
  // Shallow rose cuts with dark pavilion facets opposite the window highlights.
  function shard(x,y,z,w,h,p,tilt=0,d=w*.66){
   const P=(u,v,b)=>[x+u*cos(tilt)+v*sin(tilt),y+v*cos(tilt)-u*sin(tilt),z+b]
   const top=P(0,h,0),base=P(0,-h,0),waist=ring(5,t=>P(w*sin(t),h*.13,d*cos(t)))
   loop(waist,(a,b,i)=>{
    tri(a,b,top,p[i%2?0:2],p[i%3?2:3],p[3])
    tri(a,b,base,p[i%2?2:1],p[i%3?0:2],p[2])
   })
   tri(P(0,.13*h,d),P(.65*w,.49*h,.37*d),P(.12*w,.74*h,.33*d),white,p[3],p[2])
  }
  function flash(x,y,z,r){
   loop(ring(8,(a,i)=>[x+r*cos(a)*(i%2?.2:1),y+r*sin(a)*(i%2?.2:1),z]),(a,b)=>tri([x,y,z+.003],a,b,white,white,ivory))
  }
  function plinth(x,y,z,w,d,h,p,n=10,scallop=0){
   const rim=t=>ring(n,(a,i)=>[x+w*cos(a)*(i%2?1-scallop:1),y+t,z+d*sin(a)*(i%2?1-scallop:1)])
   const bottom=rim(0),top=rim(h)
   loop(top,(a,b,i)=>{
    quad(bottom[i],bottom[(i+1)%n],b,a,p[0],p[1],p[2],p[i%3?2:3])
    tri(a,b,[x,y+h,z],p[3],p[2],p[0])
   })
  }
  const slope=(x,y,z,t)=>(a,b,c)=>[x+a,y+b*cos(t)-c*sin(t),z+b*sin(t)+c*cos(t)]
  // Polished garnet glass with the caustics of the three displays baked into the inlay.
  const cuts=['#542041','#b26057','#ffcca7','#76476c','#482244','#bd568e','#733452','#ffd3a6']
  for(let i=0;i<24;i++){
   const x=-2.25+i*.1875,c=cuts[i%8],a=cuts[(i+1)%8]
   quad([x,.876,.915],[x+.1875,.876,.915],[x+.1875,.876,.09],[x,.876,.09],c,a,wine,ink)
   quad([x,.836,.921],[x+.1875,.836,.921],[x+.1875,.875,.921],[x,.875,.921],brass[0],brass[1],i%4?gold:white,i%4===1?ivory:gold)
  }
  for(const u of BAY){
   quad([u-.68,.877,.38],[u+.62,.877,.38],[u+.51,.877,.79],[u-.56,.877,.77],ink,ink,wine,'#57233c')
   for(const s of sides)wire([[u-.57,.5+s*.139,.916],[u+.57,.5+s*.139,.916]],.006)
  }
  // Glass Grove. Seven forked lamp buds arranged around a curved champagne stem.
  place=(x,y,z)=>[x-1.5,1.284+y,.46+z]
  plinth(0,0,0,.216,.18,.027,brass,14)
  plinth(0,.027,0,.146,.124,.022,brass,12)
  wire([[0,.045,0],[-.024,.135,0],[-.03,.32,0],[.008,.53,0],[.026,.697,0],[.007,.88,0]],[.105,.046,.033,.027,.019,.013])
  const branch=[
   [[-.025,.305,0],[-.135,.485,.012],[-.29,.56,.019],[-.48,.574,.02],-1.33,dawn],
   [[-.135,.485,.012],[-.193,.625,0],[-.26,.676,-.033],[-.356,.727,-.026],-.88,dusk],
   [[.008,.53,0],[-.072,.65,0],[-.118,.746,.023],[-.168,.825,.028],-.47,tide],
   [[.026,.697,0],[.015,.79,0],[.007,.88,0],[.003,.952,0],-.08,dusk],
   [[.008,.53,0],[.128,.659,.024],[.185,.766,.028],[.211,.846,.017],.44,dawn],
   [[-.027,.335,0],[.11,.521,0],[.273,.644,0],[.361,.724,0],.86,tide],
   [[.273,.644,0],[.35,.645,-.01],[.412,.624,-.034],[.488,.625,-.044],1.35,dusk]
  ]
  for(const [a,b,c,e,t,p] of branch){
   wire([a,b,c,e],[.021,.018,.014,.011])
   const P=(u,h,v=0)=>[e[0]+u*cos(t)+h*sin(t),e[1]+h*cos(t)-u*sin(t),e[2]+v]
   const body=e[1]>.94?1.19:e[0]>.47?.72:1
   const cup=ring(8,a=>P(.044*cos(a),.047,.044*sin(a)))
   loop(cup,(l,r,i)=>{
    const B=k=>P(.019*cos(k*PI/4),0,.019*sin(k*PI/4))
    quad(B(i),B(i+1),r,l,brass[0],gold,i%3?gold:white,brass[1])
   })
   for(const s of sides){
    const R=(u,y,v=0)=>P(u*s*body,.045+y*body,v*body)
    const A=R(.034,0),B=R(.092,.074),C=R(.066,.234),D=R(.024,.256),E=R(.016,.112),F=R(0,.082,.067)
    const G=R(.048,.105,.071),H=R(.036,.231,.041),I=R(0,0,.033)
    tri(A,B,G,p[3],p[0],p[2]);tri(A,G,I,p[2],white,p[3]);tri(I,F,G,ivory,white,p[2])
    quad(B,C,H,G,p[0],p[2],p[3],p[1]);tri(C,H,D,white,p[1],p[3])
    quad(D,E,G,H,p[2],p[0],p[2],white);tri(E,F,G,p[1],white,p[2])
    const back=R(.035,.109,-.058)
    for(const [a,b] of [[A,B],[B,C],[C,D],[D,E],[E,A]])tri(a,b,back,p[2],p[3],p[0])
    wire([B,C,D],.003,[p[1],p[2],p[3],white])
    wire([R(.014,.012,.055),R(.006,.075,.073),R(.014,.103,.056)],.004)
   }
  }
  for(const [x,y,h,p] of [[-.43,.576,.236,tide],[-.333,.587,.16,dusk],[.414,.628,.137,dawn]]){
   wire([[x,y,.032],[x,y-h+.068,.03]],.004)
   hoop(x,y-h+.055,.03,.017,.019,.004)
   shard(x,y-h,.032,.032,.057,p)
  }
  place=slope(-1.52,DECK+.155,.48,-1.08)
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   const x=-.268+i*.09,y=.091-j*.18
   panel(x,y,.029,.043,.086,ink,'#593150',wine,ink)
   shard(x,y,.049,.036,.076,opals[(i+j)%5],.18,.023)
  }
  for(const s of sides)wire([[.162,.046,.037],[.203+s*.012,.08,.04],[.281+s*.017,.168,.038]],.008)
  hoop(.193,-.084,.045,.047,.056,.012)
  for(let i=0;i<5;i++){
   const x=.132+i*.009
   quad([x,-.19,.032],[x+.009,-.19,.032],[x+.086,-.031,.032],[x+.077,-.031,.032],ink,ink,opals[i][2],opals[i][2])
  }
  shard(.281,-.101,.052,.031,.072,dusk,-.1)
  // Virelight. A ridged pin on a swivel, with an actual loose loop on the velvet.
  place=slope(0,DECK+.215,.49,-.94)
  panel(0,0,.034,.369,.269,'#08232f','#067573','#042229','#137272')
  loop(ring(24,t=>[.281*cos(t),.24*sin(t)-.021,.035]),(a,b,i)=>{
   tri(a,b,[0,0,.035],i>12?'#523622':'#063738','#061921','#030d13')
  })
  const chain=new T.CatmullRomCurve3([[.11,.159,.057],[.274,.163,.044],[.272,.028,.044],[.328,-.134,.044],[.285,-.198,.044],[.172,-.143,.044],[.11,-.085,.047]].map(p=>new T.Vector3(...p)))
  const links=chain.getSpacedPoints(29)
  links.forEach(({x,y,z},i)=>{
   const tangent=chain.getTangentAt(i/29),h=i%2?.004:.009
   const edge=t=>[x+.016*cos(t)*tangent.x-h*sin(t)*tangent.y,y+.016*cos(t)*tangent.y+h*sin(t)*tangent.x,z]
   wire(ring(6,edge),.0034,brass,true)
  })
  // Slight turn about the bearing reveals the fluted edge. The pad stays fixed.
  const mount=place
  place=(x,y,z)=>mount(x*.996+z*.085,y,z*.996-x*.085)
  const radial=(a,r,z)=>[r*cos(a),r*sin(a),z]
  for(let i=0;i<72;i++){
   const t=i*tau/72,b=(i+1)*tau/72,r=i%2?.244:.237
   const a0=radial(t,r,.051),b0=radial(b,i%2?.237:.244,.051)
   const a1=radial(t+.018,r,.1),b1=radial(b+.018,i%2?.237:.244,.1)
   quad(a0,b0,b1,a1,i%2?brass[0]:gold,brass[0],i%2?brass[1]:ivory,i%2?gold:white)
   const mid=radial(t+.018,.222,.106),midB=radial(b+.018,.222,.106)
   quad(a1,b1,midB,mid,brass[1],i%4?gold:ivory,gold,ivory)
   tri(mid,midB,[0,0,.106],'#0a1021','#100917','#004a51')
  }
  for(let j=0;j<24;j++){
   const t=j*PI/12,a=t+(j%2?-.042:.042)
   wire([radial(t,.104,.109),radial(t,.14,.109),radial(a,.156,.109),radial(a,.204,.109)],.0035)
   if(j%6!==4)shard(...radial(t,.105,.113),.009,.011,tide)
   shard(...radial(a,.204,.112),.008,.008,brass)
  }
  for(let j=0;j<14;j++){
   const t=j*tau/14,a=t+tau/14
   const A=radial(t,.066,.11),B=radial(a,.066,.11)
   quad(A,B,radial(a,.104,.108),radial(t,.104,.108),'#00fbd6','#148a8f','#05202b','#042027')
   const C=radial(a,.047,.145),D=radial(t,.047,.145)
   quad(A,B,C,D,'#16cbd2',j%3?'#005785':'#31ffe8',j%2?'#4dffea':'#047593','#00fadd')
   tri(C,D,[0,0,.159],j<7?'#006091':'#5dfefa','#02c6cc','#20ffe6')
  }
  flash(-.029,.029,.153,.019)
  tri([0,-.23,.115],[-.026,-.261,.11],[.026,-.261,.11],white,brass[1],gold)
  place=flat

  // Hinged Calyx lids. Each different enamel profile is cut into the lid itself.
  for(let i=0;i<3;i++){
   const x=1.04+i*.46,p=[dawn,tide,dusk][i],face=[['#c44344','#ffa17a','#fff8ba'],['#20245e','#3f74ca','#62fbfb'],['#77207b','#d98deb','#ffe7ff']][i]
   const mirror=i===0?1:-1
   const P=(u,v,d=0)=>[x+u*mirror,1.344+v,.682-v*.145+d]
   const paint=(a,b,c,r,s=r,t=r)=>tri(P(...a),P(...b),P(...c),r,s,t)
   const frame=s=>[P(-s,-.179),P(s,-.179),P(s,.146),P(-s,.146)]
   quad(...frame(.195),wine,p[0],ink,p[0])
   wire(frame(.193),.009,brass,true)
   // Neck, pointed jaw and brow. Deeply shaded back edges and a lit cheek.
   const cheek=[.009,.023,.007]
   const outline=[[-.078,.052,.002],[-.006,.098,.002],[.062,.071,.002],[.106,.017,.002],[.128,.001,.002],[.095,-.003,.002],[.083,-.038,.002],[-.001,-.029,.002],[-.057,-.014,.002]]
   loop(outline,(a,b,j)=>paint(a,b,cheek,face[j>5?0:1],face[j<5?2:1],face[2]))
   paint([-.039,.006,.001],[.046,-.129,.001],[-.105,-.128,.001],face[1],face[2],p[0])
   paint([-.158,-.128,.004],[.061,-.054,.004],[.113,-.128,.004],p[0],gold,ivory)
   paint([-.013,.034,.011],[.084,.026,.011],[.047,.008,.011],ink,ink,p[0])
   shard(...P(.052,.023,.012),.009,.009,brass)
   paint([.064,-.011,.01],[.095,-.009,.01],[.084,-.018,.01],ink,rose[0],rose[1])
   if(i===0){
    for(let k=0;k<5;k++)paint([-.01,.069,.011],[-.174,.124-k*.067,.011],[-.073,.02-k*.033,.011],ivory,rose[1],dawn[0])
    flash(...P(-.147,.099,.012),.029)
   }else if(i===1){
    wire([[.083,.064],[-.004,.11],[-.112,.066],[-.142,-.029],[-.102,-.077],[-.07,-.036],[-.092,-.012]].map(a=>P(...a,.014)),[.005,.022,.043,.03,.016,.01,.002],tide)
    hoop(...P(.147,.103,.01),.021,.016,.004)
   }else{
    for(const s of sides)wire([[s*.045,.059],[s*.09,.086],[s*.092,.119],[s*.064,.135]].map(a=>P(...a,.011)),[.022,.018,.01,.002],[ink,'#4c146b','#993cbd','#fff0ff'])
    wire([P(.138,.123,.01),P(.149,.091,.01),P(.169,.094,.01)],[.002,.009,.002])
   }
   for(const s of sides)wire([P(.17*s,.145),P(.176*s,.145,-.029),P(.176*s,-.18,-.029),P(.168*s,-.18)],.012)
   for(let j=0;j<2;j++)shard(...P(-.045+j*.043,.081,.022),.017,.027+j*.008,p,(j-.5)*.51)
   wire([P(-.18,-.167,.005),P(.18,-.167,.005)],.014)
   // Low-cut side settings follow the existing central Calyx peaks.
   for(const s of sides){
    shard(x+s*.103,1.157,.836,.043,[.077,.094,.082][i],p,s*[.76,.38,.2][i])
    shard(x+s*.148,1.123,.775,.022,.056,[rose,ice,dusk][i],s*.56)
    wire([[x+s*.184,.96,.796],[x+s*.184,.975,.834],[x+s*.184,.941,.853]],.009,p)
   }
  }
  // Six separate settings on the existing strings of pearls. Their lowest
  // drops sit above the city and between the towers, not on the glazing.
  for(let j=0;j<6;j++){
   const x=-1.87+j*.751,p=[rose,tide,dawn,rose,ice,dawn][j]
   const P=(u,y,d=0)=>[x+u,1.592+y,.513+d-.18*Math.abs(u)]
   for(const s of sides){
    wire([P(s*.172,.212,-.12),P(s*.114,.158,-.065),P(s*.073,.098,-.029),P(0,.049)],.005,j===3?silver:brass)
    for(let k=0;k<3;k++){
     const a=P(s*(.052+k*.036),.08+k*.036,-k*.029)
     hoop(...a,.022,.018,.004,j===3?silver:brass,6)
     if(j===1||j===5)shard(...a,.023,.032,p,s*.21)
    }
   }
   if(!j){
    for(let k=0;k<3;k++){
     const y=.095-k*.065
     wire([P(.084,y+.031,.009),P(.045,y-.027,.018),P(-.024,y-.054,.023),P(-.146+k*.044,y-.04,.005)],[.022,.03,.021,.002],rose)
    }
   }else if(j===2){
    for(let k=0;k<8;k++){
     const t=k*PI/4
     shard(...P(.066*sin(t),.045+.065*cos(t),.018),.023,.057,dawn,t)
    }
    wire([P(0,.045,.029),P(.02,-.133,.029)],.004)
    shard(...P(.021,-.134,.027),.018,.035,dawn)
   }else if(j===3){
    for(const s of sides)shard(...P(.046*s,.026*s,.028),.044,.108,s===1?rose:dusk,.23)
   }else if(j===4){
    const spiral=Array.from({length:23},(_,k)=>P((.11-.0045*k)*cos(k*.55),.011+(.107-.0045*k)*sin(k*.55),.029))
    wire(spiral,.019,tide)
    for(let k=0;k<6;k++)shard(...P(.134*cos(k*1.047),.014+.112*sin(k*1.047)),.021,.021,pearl)
   }else{
    shard(...P(0,-.019,.014),.062,.113,p)
    if(j===5)for(const s of sides)for(let k=0;k<3;k++)shard(...P(s*(.061+.043*k),.016+.035*k,.018),.022,.066,rose,s*(.18+k*.37))
   }
   if(j!==4)shard(...P(0,.063,.064),.027,.033,brass)
   // Gold pendant clips on the footplates.
   for(const s of sides){
    const u=x+s*.117
    wire([[u,1.393,.435],[u,1.47,.435],[u+s*.026,1.47,.455]],.003)
    shard(u+s*.026,1.437,.455,.013,.032,p)
   }
  }

  // The little city is set into the front 9 cm of the rear ledge. Narrow
  // towers rise through the gaps and the wheel sightlines stay open.
  function tower(x,z,h,r,p){
   const y=1.366,foot=ring(6,t=>[x+r*cos(t),y,z+r*sin(t)])
   const roof=foot.map(([a,b,c])=>[a,b+h*.68,c])
   loop(foot,(a,b,i)=>{
    const A=roof[i],B=roof[(i+1)%6]
    quad(a,b,B,A,p[0],p[2],p[i%2?1:2],p[3])
    tri(A,B,[x+.006,y+h,z],p[i%2?1:2],p[i%2?3:0],white)
   })
   plinth(x,y+h*.655,z,r*1.13,r*1.13,.008,brass,6)
   for(let k=0;k<(h>.186?3:2);k++)for(const s of sides){
    const a=x+s*r*.35,b=y+.013+k*h*.19
    const win=([u,v])=>[a+u,b+v,z+.888*r]
    const col=(s+k)%2?'#ff9b2d':'#ffed94'
    tri(win([-.006,0]),win([.006,0]),win([0,h*.177]),col,col,white)
   }
  }
  for(const [i,x] of [-2.105,-1.516,-.758,.012,.739,1.48].entries()){
   const z=.447
   plinth(x,1.339,z,.173,.077,.027,pearl,18,.18)
   const tall=[.224,.262,.316,.156,.258,.214][i]
   tower(x-.054,z,tall,.041,i%2?dusk:ice)
   tower(x-.118,z+.008,tall*.53,.027,pearl)
   tower(x+.038,z+.019,tall*.635,.033,ice)
   tower(x+.102,z+.01,tall*.43,.026,dusk)
   wire([[x-.052,1.378+tall*.41,z],[x+.006,1.373+tall*.32,z+.01],[x+.045,1.378+tall*.32,z+.02]],.005)
   // Pendant gardens in miniature beneath the skyline
   for(let k=0;k<3;k++){
    const u=x-.021+k*.029,h=1.414-(k%2)*.016
    wire([[u,1.361,.492],[u,h,.492]],.004)
    for(const s of sides)shard(u+s*.009,h,.492,.017,.013,rose,s*.6)
   }
  }
  // A bead tram travels the catenary to a crescent observatory.
  const track=Array.from({length:13},(_,i)=>[-.804+.067*i,1.495-.083*sin(PI*i/12),.53])
  wire(track,.004)
  wire([track[7],[-.335,1.383,.535]],.004)
  plinth(-.335,1.37,.536,.049,.024,.026,brass,8)
  panel(-.335,1.387,.56,.027,.008,ivory,'#ff7423')
  for(const s of sides)wire([[.16+s*.036,1.338,.47],[.16+s*.059,1.522,.47]],.005)
  plinth(.16,1.506,.47,.111,.055,.022,brass,12)
  wire([[.209,1.632,.47],[.161,1.643,.47],[.122,1.609,.47],[.13,1.564,.47],[.175,1.544,.47],[.218,1.568,.47]],[.002,.014,.021,.02,.014,.002])
  flash(.191,1.593,.483,.018)
  for(const x of [-.12,1.38]){
   for(let j=0;j<8;j++){
    const a=j*PI/4
    wire([[x,1.56,.398],[x+.076*cos(a),1.56+.114*sin(a),.397]],.0027)
   }
   hoop(x,1.56,.398,.087,.122,.006,brass,16)
  }
  wire([[-2.212,1.341,.538],[2.213,1.341,.538]],.005,tide)
  for(const x of [-2.16,-.749,.762,1.518]){
   tri([x,1.397,.539],[x+.137,1.869,.539],[x+.02,1.438,.539],'#79ece1','#fff5db','#b0a7da')
  }

  // The folded glass valance has a dark return to silhouette the gold header.
  const spectral=['#573074','#b84298','#ff8c86','#ffda96','#73ddff','#6369cc','#cf70f0']
  for(let k=0;k<4;k++){
   const x=-2.37+k*1.185
   const tip=[x+.48,2.603,.102],fold=[x+.53,2.886,.29]
   for(let j=0;j<9;j++){
    const edge=a=>[x+1.185*a/9,3.21+.092*cos(a),.28+.23*sin(a*PI/9)]
    const a=edge(j),b=edge(j+1),p=spectral[(j+k)%7],q=spectral[(j+k+1)%7]
    const mid=[(a[0]+fold[0])*.5,2.842+.058*sin(j),.226+.069*cos(j)]
    tri(a,b,mid,p,q,spectral[(j+3)%7])
    tri(tip,a,mid,wine,p,q);tri(tip,mid,b,brass[1],p,q)
    if(j%4===0)wire([tip,a],.009)
   }
   const a=[x,2.604,.105],b=[x+1.185,2.604,.105]
   tri(a,tip,[x,3.21,.277],wine,brass[1],spectral[k])
   tri(b,tip,[x+1.185,3.12,.279],wine,brass[1],spectral[k+1])
   wire([a,b],.012)
  }
  // Opaline looks back along the counter. Her fingers and the crest are
  // turned into the space above the end case, clear of the spinner.
  place=(x,y,z)=>[2.131+.655*x-.756*z,1.744+y-.11*x,.649+.756*x+.655*z]
  function opalBody(rows,n){
   let last
   for(const [x,y,z,w,d] of rows){
    const row=ring(n,t=>[x+w*cos(t),y,z+d*sin(t)])
    if(last)loop(row,(a,b,i)=>{
     const l=last[i],r=last[(i+1)%n]
     const lit=i<n/2
     quad(l,r,b,a,lit?pearl[1]:pearl[0],pearl[1],lit?pearl[2]:pearl[1],lit?pearl[3]:pearl[2])
    })
    last=row
   }
  }
  opalBody([[0,-.383,-.039,.116,.055],[0,-.292,-.03,.137,.087],[0,-.175,-.02,.161,.073],[0,-.11,-.015,.086,.056]],10)
  opalBody([[.316,-.231,-.081,.005,.007],[.245,-.125,-.09,.057,.067],[.194,.062,-.088,.122,.121],[.141,.19,-.09,.138,.112],[.124,.236,-.094,.074,.071],[.109,.247,-.09,.004,.004]],11)
  opalBody([[-.025,-.123,0,.085,.085],[0,-.097,0,.184,.123],[0,-.027,0,.244,.157],[.006,.042,0,.222,.157],[.015,.122,-.01,.156,.107],[.032,.154,-.02,.082,.058],[.04,.161,-.02,.009,.004]],14)
  for(const s of sides){
   const P=(x,y,z)=>[s*x,y,z]
   const a=P(.037,-.018,.16),b=P(.169,.039,.132),c=P(.108,.041,.152),d=P(.124,-.017,.145)
   quad(a,c,b,d,'#52102c','#b11d25','#531345','#631139')
   quad(P(.051,-.011,.162),P(.104,.029,.157),P(.158,.032,.139),P(.117,-.01,.15),'#ffb811','#ea2810','#ff6811','#ffb233')
   shard(...P(.098,.007,.161),.008,.016,dawn,s*.26)
   flash(...P(.111,.018,.166),.007)
   for(let i=0;i<3;i++)shard(...P(.134+.021*i,-.04+.012*i,.129-.011*i),.006,.008,brass)
  }
  tri([-.051,-.04,.157],[.041,-.041,.157],[-.007,-.078,.147],ink,ink,'#165747')
  tri([-.031,-.054,.16],[.021,-.057,.159],[-.006,-.071,.159],'#19e1b4','#6aff7c','#73ffbb')
  for(let j=0;j<3;j++)shard(-.005,.028+j*.034,.161-j*.011,.008,.009,pearl)
  wire([[-.143,-.299,.044],[-.041,-.253,.088],[.063,-.188,.071],[.133,-.163,.028]],[.031,.039,.036,.019],silver)
  wire([[-.137,-.329,.034],[.003,-.307,.072],[.123,-.191,.053]],[.023,.029,.022],silver)
  shard(.11,-.177,.089,.022,.023,brass)
  wire([[.115,-.177,-.011],[.194,-.231,.005],[.214,-.107,.058],[.186,.009,.104]],[.043,.036,.024,.029],pearl)
  for(let j=0;j<3;j++)wire([[.193,.013,.11],[.16,.047+j*.012,.13],[.105,.06+j*.016,.144]],[.012,.009,.004],pearl)
  wire([[-.117,-.176,0],[-.166,-.24,.037],[-.219,-.182,.12],[-.219,-.054,.16]],[.049,.039,.026,.017],pearl)
  for(let j=0;j<4;j++){
   const a=j*.416-.63,x=-.219+.041*sin(a*2),y=-.009+.009*cos(a)
   wire([[-.219,-.055,.16],[x,-.029,.17],[x,y,.18]],[.019,.012,.007],pearl)
   shard(x+.066*sin(a),y+.067*cos(a),.18,.022,.08,[rose,dawn,tide,ice][j],a)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.position.copy(V(WALL,FY,CZ));mesh.rotation.y=f.ry
  mesh.name='Glass Grove · night market in crystal, Virelight, Calyx and Opaline'
  ctx.groups.jewelry2.add(mesh)
 }
 showcase()

 // =====================================================================================================================
 // TIDEFORM (Products #193, crop of the sign and the display base; #194 is reference only). Just north of the A1 doorway, centre (37.3, 36.3):
 // a wood and iron table with a sloped slate base edged in brass, three lit rune rings floating and stepping up above it (on interaction the
 // real display raises and rotates them; here they are static), and the black iron-arm sign with the lit teardrop swirl. Faces south.
 // Table x 36.7..37.9, z 35.9..36.7. 1.25 m of floor between the A1/W run face (z 34.65) and the table, 1.55 m of aisle to the west (x 35.15).
 // =====================================================================================================================
 {
  const TX=37.3,TZ=36.3,TY=FY,TB='#6a3f24',TB2='#8a5a34',IRON='#23262c',BRASS='#c9a24a',CY2='#38e6ff'
  const cv=document.createElement('canvas');cv.width=cv.height=256
  const c2=cv.getContext('2d');c2.fillStyle='#14171c';c2.fillRect(0,0,256,256)
  c2.strokeStyle='#38e6ff';c2.fillStyle='#38e6ff';c2.shadowColor='#38e6ff';c2.shadowBlur=10;c2.lineWidth=5;c2.lineCap='round'
  c2.beginPath();c2.moveTo(128,28);c2.bezierCurveTo(100,80,76,104,76,136);c2.bezierCurveTo(76,168,100,190,128,190);c2.bezierCurveTo(156,190,180,168,180,136);c2.bezierCurveTo(180,104,156,80,128,28);c2.stroke()
  c2.beginPath();for(let t=0;t<=4.6*PI;t+=.06){const r=4+t*5.2,x=128+Math.cos(t)*r*.92,y=140+Math.sin(t)*r*.92;t?c2.lineTo(x,y):c2.moveTo(x,y)};c2.stroke()
  c2.shadowBlur=6;c2.font='bold 34px Georgia,serif';c2.textAlign='center';c2.fillText('TIDEFORM',128,236)
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map:tx,side:T.DoubleSide})
  // table body: wood top, sculpted tapered iron corner legs with brass ferrules, an open lower shelf
  put('box',TX,TY+.77,TZ,1.2,.06,.8,TB2)
  put('box',TX,TY+.73,TZ,1.14,.04,.74,IRON)
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const lx=TX+sx*.56,lz=TZ+sz*.36
   put('flute',lx,TY+.39,lz,.028,.66,.028,IRON,0,0,PI)                        // tapered leg, wider at apron and slim toward floor
   put('post',lx,TY+.03,lz,.02,.06,.02,BRASS)                                 // brass foot ferrule
   put('post',lx,TY+.715,lz,.03,.025,.03,IRON)                                // top apron collar
  }
  put('box',TX,TY+.22,TZ,1.12,.04,.7,TB);put('box',TX,TY+.5,TZ,1.12,.03,.7,TB)
  put('box',TX,TY+.36,TZ-.35,1.1,.5,.02,'#2a1a10')
  // sloped slate base with brass corners, rising to the north (tilt t)
  const t=.42,ct=cos(t),st=sin(t),BY=TY+.86,e2=[0,st,ct],nrm=[0,ct,-st]
  const qn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),V(...nrm).normalize())
  put('box',TX,BY+.04,TZ,.98,.03,.66,'#1b1f26',new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),t),0,0)
  const P=(a,b,h)=>[TX+a,BY+.06+b*st+h*ct,TZ+b*ct-h*st]       // a along x, b up the slope, h along the surface normal
  for(const [a,b] of [[-.5,-.34],[.5,-.34],[-.5,.34],[.5,.34]])put('box',...P(a,b,.02),.07,.04,.07,BRASS,0,0,0)
  // N40 (preview): flat top-down dial engraving printed on the slate, natural 1:1 aspect (0.64 m square on the 0.66 m slate depth), sRGB
  {
   const dtx=new T.TextureLoader().load(tideformDial,()=>globalThis.study?.draw?.());dtx.colorSpace=T.SRGBColorSpace;dtx.anisotropy=4
   const dm=new T.Mesh(new T.PlaneGeometry(.64,.64),new T.MeshBasicMaterial({map:dtx}))
   dm.position.copy(V(TX,BY+.04+.0175*ct,TZ-.0175*st));dm.quaternion.setFromAxisAngle(new T.Vector3(1,0,0),t-PI/2)
   ctx.groups.jewelry2.add(dm)
  }
  // N33 (preview): physical ring merchandise on a brass-beveled plum pad with tapered velvet ring cone riser, east edge, clear of the slate
  put('box',TX+.545,TY+.804,TZ+.12,.112,.012,.112,BRASS)
  put('box',TX+.545,TY+.814,TZ+.12,.096,.016,.096,PLUM2)
  put('flute',TX+.545,TY+.838,TZ+.12,.018,.038,.018,CREAM)                    // contrasting tapered cream-velvet cone riser
  put('band',TX+.545,TY+.855,TZ+.12,.03,.03,.012,GOLD,0,PI/2,0)
  put('seed',TX+.545,TY+.888,TZ+.12,.016,.016,.016,CY2,0,0,0,true)
  // three floating lit rune rings, stepping up and shrinking, with rune ticks and a lit drop in the middle
  for(const [R,h,n] of [[.38,.14,18],[.28,.3,14],[.18,.46,9]]){
   const [cx,cy,cz]=P(0,0,h)
   put('band',cx,cy,cz,R,R,R,CY2,qn,0,0,true)
   put('band',cx,cy,cz,R*.9,R*.9,R*.9,BRASS,qn,0,0,false)
   for(let k=0;k<n;k++){const a=k*2*PI/n+h*3;const [x,y,z]=P(R*.95*cos(a),R*.95*sin(a),h);put('seed',x,y,z,.014,.014,.014,k%2?'#ffffff':CY2,0,0,0,true)}
  }
  {const [x,y,z]=P(0,0,.06);put('stone',x,y,z,.05,.09,.05,CY2,0,0,0,true)}
  // sculpted tapered iron sign stanchion on the west side with an arm over the table, and the hanging sign
  put('flute',TX-.66,TY+.1,TZ,.052,.2,.052,IRON)                              // flared iron base foot
  put('post',TX-.66,TY+.205,TZ,.036,.02,.036,BRASS)                           // brass base collar
  put('flute',TX-.66,TY+1.49,TZ,.032,2.56,.032,IRON)                          // tapered wrought-iron shaft
  put('post',TX-.66,TY+2.76,TZ,.03,.04,.03,BRASS)                             // upper brass collar
  put('seed',TX-.66,TY+2.81,TZ,.024,.03,.024,BRASS)                           // top brass finial
  put('box',TX-.2,TY+2.75,TZ,1.0,.042,.042,IRON)
  put('box',TX-.5,TY+2.6,TZ,.034,.28,.034,IRON,0,0,PI/4)
  for(const u of [-.42,.42])put('flute',TX+u,TY+2.66,TZ,.009,.18,.009,IRON)
  const sg=new T.Mesh(new T.PlaneGeometry(.88,.88),mat);sg.position.copy(V(TX,TY+2.15,TZ));ctx.groups.jewelry2.add(sg)
  put('box',TX,TY+2.15,TZ+.021,.94,.94,.03,'#14171c')
  for(const sx of [-1,1])for(const sy of [-1,1])put('seed',TX+sx*.43,TY+2.15+sy*.43,TZ-.04,.014,.014,.01,BRASS)
 }

 // =====================================================================================================================
 // ATELIER COURT (atelier seat). One jewelry cluster on the east side of A1 around the counter: the Calyx Orbit demo on a turntable
 // dais, the Plume Shard spinner as the south bookend of the counter, and the Static Bloom ear cuffs ending the charm row beside it
 // (art-curio.mjs, x 33.75..35.95). A plum rug with a gold border ties them together; a crystal chandelier and a hanging sign mark
 // the court from across the room. Aisles: dais to counter 1.2 m, dais to the knit-rail island 1.35 m, dais to the north run 1.45 m.
 // =====================================================================================================================
 {
  const DX=37.0,DZ=31.7,DH=.14,CY=15.35,CEIL=17.15
  const PINK='#ff8fd0',LILAC='#d9c2ff',ROSE='#ffc2e8'
  // rug under the court, x 33.55..39.1 (west end now under Aster and the Core Pulse counter, east end at the jewelry counter front), z 29.9..33.6
  put('box',36.325,FY+.01,31.75,5.55,.02,3.7,GOLD2)
  put('box',36.325,FY+.011,31.75,5.47,.02,3.62,PLUM2)
  put('box',36.325,FY+.012,31.75,5.3,.02,3.45,'#5a3a86')
  // runway lights: a ring of lit beads inlaid in the rug round the dais
  for(let k=0;k<28;k++){const a=k*PI/14;put('post',DX+1.04*cos(a),FY+.03,DZ+1.04*sin(a),.045,.012,.045,k%2?ROSE:WARM,0,0,0,true)}
  // turntable dais, 0.14 m high and 1.8 m across, with a lit gold top rim, a lit pink foot ring and marquee bulbs round the side
  put('post',DX,FY+DH/2,DZ,.9,DH,.9,PLUM2)
  put('post',DX,FY+DH+.006,DZ,.87,.012,.87,CREAM)
  put('band',DX,FY+DH,DZ,.9,.9,.9,'#ffd98a',PI/2,0,0,true)
  put('band',DX,FY+.03,DZ,.91,.91,.91,PINK,PI/2,0,0,true)
  for(let k=0;k<24;k++){const a=k*PI/12;put('seed',DX+.915*cos(a),FY+.085,DZ+.915*sin(a),.022,.022,.022,k%3?WARM:'#ffffff',0,0,0,true)}
  // Plume Shard pad: the spinner stands on a small lit round pad, the south bookend of the counter (spinner centre 39.4, 28.3)
  put('post',39.4,FY+.025,28.3,.6,.05,.6,PLUM2)
  put('post',39.4,FY+.052,28.3,.56,.012,.56,CREAM)
  put('band',39.4,FY+.05,28.3,.6,.6,.6,'#ffd98a',PI/2,0,0,true)
  put('band',39.4,FY+.012,28.3,.605,.605,.605,GOLD2,PI/2,0,0,false)            // low brass chamfer ring echoing the dais
  // crystal chandelier over the dais: two gold rings, 32 hanging crystals and a tall crown crystal, hung from the ceiling on three strands
  put('post',DX,CEIL-.03,DZ,.2,.06,.2,GOLD)
  put('band',DX,CY,DZ,1.1,1.1,1.1,GOLD,PI/2,0,0,false)
  put('band',DX,CY+.3,DZ,.55,.55,.55,GOLD,PI/2,0,0,false)
  for(const a of [PI/2,PI/2+2*PI/3,PI/2+4*PI/3]){
   beam([DX,CEIL-.05,DZ],[DX+1.1*cos(a),CY,DZ+1.1*sin(a)],.012,GOLD)
   beam([DX+1.1*cos(a),CY,DZ+1.1*sin(a)],[DX+.55*cos(a),CY+.3,DZ+.55*sin(a)],.008,GOLD)
  }
  const HUE=[ICE,WARM,ROSE,LILAC]
  for(let k=0;k<22;k++){
   const a=k*2*PI/22,x=DX+1.1*cos(a),z=DZ+1.1*sin(a),L=.2+.09*(k%3)
   beam([x,CY,z],[x,CY-L,z],.004,GOLD)
   put('stone',x,CY-L-.07,z,.05,.1,.05,HUE[k%4],0,a,0,true)
   if(k%2)put('seed',x,CY+.03,z,.022,.022,.022,'#ffffff',0,0,0,true)
  }
  for(let k=0;k<10;k++){
   const a=k*PI/5+.3,x=DX+.55*cos(a),z=DZ+.55*sin(a),L=.16+.06*(k%2)
   beam([x,CY+.3,z],[x,CY+.3-L,z],.004,GOLD)
   put('stone',x,CY+.3-L-.06,z,.04,.08,.04,HUE[(k+1)%4],0,a,0,true)
  }
  beam([DX,CEIL-.05,DZ],[DX,CY+.05,DZ],.012,GOLD)
  put('stone',DX,CY-.12,DZ,.13,.3,.13,'#ffffff',0,0,0,true)
  for(let k=0;k<6;k++){const a=k*PI/3,x=DX+.24*cos(a),z=DZ+.24*sin(a);put('stone',x,CY-.02-(k%2)*.06,z,.04,.1,.04,HUE[k%4],0,a,0,true)}
  // hanging sign over the south side of the court, two faces, on two gold rods with sculpted tapered collars
  // (jewelry3: widened to 3.4 m and centred on x 36.1 so it spans the Core Pulse counter and the Calyx dais)
  const SX=37.95
  for(const [ry,dz] of [[0,0],[PI,.02]])sign('Jewelry & Wands',SX,FY+2.2,30.2+dz,2.44,.5,'#2a1540',ry,'#ffd98a')
  for(const u of [-1.1,1.1]){
   beam([SX+u,FY+2.45,30.2],[SX+u,CEIL-.05,30.2],.01,GOLD)
   put('flute',SX+u,CEIL-.11,30.2,.032,.12,.032,GOLD2,0,0,PI)                 // tapered ceiling bell collar
   put('flute',SX+u,FY+2.52,30.2,.024,.09,.024,GOLD2)                         // tapered lower rod socket
  }
  put('box',SX,FY+2.47,30.2,2.52,.04,.06,GOLD)
  for(const s of [-1,1])put('seed',SX+s*1.27,FY+2.47,30.2,.032,.032,.032,GOLD2)
  // crystal mobile over the wand pair (jewelry3): a smaller sister of the chandelier at (34.65, 31.75), same height, with a lit crown drop,
  // and two garlands of lit beads that swag between the two rings, so Calyx, Core Pulse and Aster read as one lit canopy
  const MX=34.65,MZ=31.75,MR=.62
  put('post',MX,CEIL-.03,MZ,.14,.06,.14,GOLD)
  put('band',MX,CY,MZ,MR,MR,MR,GOLD,PI/2,0,0,false)
  put('band',MX,CY+.22,MZ,.3,.3,.3,GOLD,PI/2,0,0,false)
  for(const a of [PI/2,PI/2+2*PI/3,PI/2+4*PI/3]){
   beam([MX,CEIL-.05,MZ],[MX+MR*cos(a),CY,MZ+MR*sin(a)],.01,GOLD)
   beam([MX+MR*cos(a),CY,MZ+MR*sin(a)],[MX+.3*cos(a),CY+.22,MZ+.3*sin(a)],.007,GOLD)
  }
  beam([MX,CEIL-.05,MZ],[MX,CY+.25,MZ],.01,GOLD)
  for(let k=0;k<16;k++){
   const a=k*PI/8,x=MX+MR*cos(a),z=MZ+MR*sin(a),L=.16+.08*(k%3)
   beam([x,CY,z],[x,CY-L,z],.004,GOLD)
   put('stone',x,CY-L-.06,z,.04,.09,.04,HUE[k%4],0,a,0,true)
  }
  put('stone',MX,CY-.12,MZ,.1,.26,.1,'#ffffff',0,0,0,true)
  for(const [ma,ca] of [[.55,PI-.5],[-.55,PI+.5]]){
   const A=[MX+MR*cos(ma),CY,MZ+MR*sin(ma)],B=[DX+1.1*cos(ca),CY,DZ+1.1*sin(ca)]
   for(let k=1;k<12;k++){
    const t=k/12,sag=.16*sin(t*PI)
    put('seed',A[0]+(B[0]-A[0])*t,CY-sag,A[2]+(B[2]-A[2])*t,.024,.024,.024,k%3===0?'#ffffff':k%3===1?WARM:ROSE,0,0,0,true)
   }
  }
  // ---------------------------------------------------------------------------------------------------------------------
  // ECLIPSE ATELIER alcove (Products #368 keep; #369 poster retired; Steven: the cloak goes with the wands and wearable accessories go in jewelry).
  // After #368: an ivory hooded cloak, no wearer, hung on a slim open brass crescent from two near-invisible lines in a black arched alcove, three thin
  // hoops on the back wall (one large warm-white lit ring round two gold ones, one a smoked mirror), on a shallow dark stone plinth lettered ECLIPSE
  // ATELIER. Free-standing, facing north to the north aisle, backed on the blinkcase: centre (32.6, 32.0), x 31.8..33.4, z 31.98..32.67, 1.4 m of
  // aisle left to the north run. Accessories (jewelry): fan clasp, eclipse hoop pendant and crescent pin, on a velvet tray on the plinth at 2x.
  // ---------------------------------------------------------------------------------------------------------------------
  {
   const e=frame(32.6,FY,32.0,PI/2),OAK2='#1a1511',INK='#0b0a0d',STONE='#1a191e',STONE2='#2b2931',IVORY='#efe8d6',IVORY2='#e3dac4',BRASS='#d8b46a'
   for(const u of [-.8,.8])e.part('box',u,1.05,.1,.14,2.1,.3,OAK2)                         // oak jambs and arched header
   e.part('half',0,2.1,.1,1.74,.82,.3,OAK2)
   e.part('box',0,1.05,.0,1.5,2.1,.05,INK)                                                // black back wall and arch
   e.part('half',0,2.1,.02,1.5,.7,.05,INK)
   e.part('box',0,.14,.34,1.6,.28,.6,STONE)                                                // shallow dark stone plinth
   e.part('box',0,.285,.34,1.62,.025,.62,STONE2)
   sign('Eclipse Atelier',...e.at(0,.14,.645),1.1,.17,STONE,e.ry,BRASS)
   // three hoops: one large lit warm-white ring embracing two gold ones, the right a smoked fitting mirror
   e.part('band',0,1.72,.07,.58,.58,.6,'#fff0c8',0,0,true)
   e.part('band',-.32,1.6,.075,.34,.34,.5,BRASS)
   e.part('band',.32,1.6,.075,.34,.34,.5,BRASS)
   e.part('post',.32,1.6,.06,.33,.012,.33,'#23242d',0,PI/2)
   e.part('seed',.34,1.62,.075,.11,.2,.012,'#b8b2a6',-.5,0,false)                          // a sliver of the cloak back in the mirror
   // slim open brass crescent hanger on two near-invisible lines
   e.part('band',0,1.98,.24,.27,.27,.35,BRASS)
   for(const u of [-.26,.26])beam(e.at(u,1.98,.24),e.at(u*.9,2.7,.24),.0035,'#d9d2c0')
   // the cloak: hood turned right with a pale inner fold, tall crown, sweeping asymmetric bell hem, pearl satin flash in the open front
   e.part('seed',.04,1.84,.26,.22,.31,.21,IVORY)                                            // hood
   e.part('seed',.12,1.83,.36,.1,.2,.07,'#2c2a2e')                                          // hollow opening
   e.part('seed',.12,1.84,.34,.12,.22,.06,IVORY2)
   e.part('seed',0,1.55,.24,.36,.17,.23,IVORY)                                              // shoulders
   e.part('flute',.03,.98,.24,.52,1.3,.34,IVORY)                                            // main bell
   e.part('flute',-.2,.66,.26,.5,.78,.3,IVORY2,.2)                                          // sweeping low hem on the left (viewer's right)
   e.part('flute',.14,.9,.3,.3,1.0,.16,IVORY,-.05)
   e.part('tri',.14,.95,.42,.12,.9,.02,'#f8f1e2',0,0,false)                                 // pearl satin flash
   for(const u of [-.22,-.08,.2])e.part('box',u,.95,.46+Math.abs(u)*.1,.012,1.0,.02,'#d8cfb8')   // deep rolling pleats
   e.part('half',-.02,1.5,.43,.17,.12,.025,'#10302f')                                       // fan clasp: teal-black vanes round a rose jewel on a gold hook
   e.part('seed',-.02,1.5,.46,.025,.025,.02,'#ff8fb0',0,0,true)
   e.part('box',.06,1.5,.45,.12,.012,.012,GOLD)
   // accessories on a brass-beveled velvet tray with angled contrast risers and tapered stand (jewelry at 2x): fan clasp | eclipse hoop pendant | crescent pin
   e.part('box',0,.308,.36,1.34,.016,.46,BRASS)                                             // brass outer bevel frame
   e.part('box',0,.316,.36,1.28,.02,.4,'#1b1830')                                           // deep indigo-velvet tray
   for(const sv of [-1,1])e.part('box',0,.327,.36+sv*.215,1.34,.014,.022,GOLD2)             // front/back gallery lips
   for(const su of [-1,1])e.part('box',su*.655,.327,.36,.022,.014,.42,GOLD2)                // left/right gallery lips
   // 1. Fan clasp on angled ivory-linen velvet wedge easel (high contrast behind dark teal-black vanes)
   e.part('flute',-.42,.385,.41,.011,.125,.011,GOLD2,0,.35)                                 // tapered brass easel prop
   const e1=e.plane(-.42,.395,.47,-.62)
   e1.p('box',0,0,0,.28,.19,.014,BRASS); e1.p('box',0,0,.008,.25,.16,.012,IVORY)
   e1.p('post',0,-.01,.02,.01,.016,.01,GOLD2,0,false,PI/2)                                  // physical brass standoff peg
   e1.p('half',0,-.06,.032,.19,.13,.028,'#10302f')
   e1.p('seed',0,-.015,.046,.028,.028,.022,'#ff8fb0',0,true)
   e1.p('box',.055,-.02,.04,.13,.014,.014,GOLD)
   // 2. Eclipse hoop pendant on sculpted tapered brass necklace stand with angled plum contrast card
   e.part('post',0,.332,.495,.058,.016,.058,GOLD2)
   e.part('flute',0,.435,.495,.015,.195,.015,GOLD)                                          // tapered brass riser stem
   e.part('box',0,.535,.495,.1,.012,.012,BRASS)
   const e2=e.plane(0,.495,.46,-.16)
   e2.p('box',0,0,0,.25,.18,.01,BRASS); e2.p('box',0,0,.006,.225,.155,.008,'#e5d6b6'); e2.p('box',0,0,.011,.205,.135,.01,'#24143c')
   e.part('band',0,.505,.515,.105,.105,.5,'#fff0c8',0,0,true)
   e.part('band',-.065,.485,.52,.068,.068,.5,BRASS); e.part('band',.065,.485,.52,.068,.068,.5,BRASS)
   // 3. Crescent pin on angled plum velvet pin card with champagne bevel and physical standoffs
   e.part('flute',.42,.385,.41,.011,.125,.011,GOLD2,0,.35)                                  // tapered brass easel prop
   const e3=e.plane(.42,.395,.47,-.62)
   e3.p('box',0,0,0,.26,.19,.014,BRASS); e3.p('box',0,0,.007,.23,.16,.01,'#e5d6b6'); e3.p('box',0,0,.012,.205,.135,.012,'#1b1830')
   e3.p('post',-.025,0,.024,.007,.018,.007,GOLD2,0,false,PI/2)                              // physical brass standoff
   e3.p('band',-.01,0,.038,.085,.085,.6,BRASS)
   e3.p('post',.025,0,.042,.075,.022,.075,'#1b1830',0,false,PI/2)                           // crescent pin velvet bite
   // night: a warm-white wash on the plinth and wall from the lit hoop
   const pe=new T.PointLight('#ffe7c2',3,4,2);pe.position.copy(V(32.6,FY+1.7,32.6));group('night2');ctx.groups.night2.add(pe);group('jewelry2')
  }
  // night: a lilac-pink pool on the rug, an ice pool at the spinner pad and one soft light inside the chandelier
  group('night2')
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const a2=cv.getContext('2d'),gr=a2.createRadialGradient(64,64,0,64,64,64)
  gr.addColorStop(0,'rgba(255,170,230,0.7)');gr.addColorStop(.5,'rgba(215,160,255,0.3)');gr.addColorStop(1,'rgba(200,150,255,0)')
  a2.fillStyle=gr;a2.fillRect(0,0,128,128)
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
  const pm=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
  const disc=new T.CircleGeometry(1,24)
  for(const [x,z,r] of [[DX+.4,DZ,2.2],[39.4,28.3,1.3]]){
   const m=new T.Mesh(disc,pm);m.rotation.x=-PI/2;m.position.copy(V(x,FY+.06,z));m.scale.setScalar(r);ctx.groups.night2.add(m)
  }
  const pl=new T.PointLight('#ffe0f5',9,8,2);pl.position.copy(V(DX,CY-.5,DZ));ctx.groups.night2.add(pl)
  const pl2=new T.PointLight('#d4efff',4,4.5,2);pl2.position.copy(V(38.9,FY+2.4,28.3));ctx.groups.night2.add(pl2)
  const pl3=new T.PointLight('#ffeaf8',6,5,2);pl3.position.copy(V(MX,CY-.45,MZ));ctx.groups.night2.add(pl3)
  // sparkle: 46 star glints (three crossed lit bars) drifting through the court, seeded so every build is the same; night only
  {
   let sd=11;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647)
   const SP=['#ffffff',WARM,ROSE,ICE,LILAC]
   for(let k=0;k<46;k++){
    const x=33.7+rnd()*5.2,z=29.85+rnd()*3.6,y=FY+1.1+rnd()*2.3,r=.022+.02*rnd(),c=SP[k%5]
    if(x>38.9&&z<33.4)continue
    put('box',x,y,z,r*2.6,r*.3,r*.3,c,0,0,0,true);put('box',x,y,z,r*.3,r*2.6,r*.3,c,0,0,0,true);put('box',x,y,z,r*.3,r*.3,r*2.6,c,0,0,0,true)
    put('seed',x,y,z,r*.55,r*.55,r*.55,'#ffffff',0,0,0,true)
   }
   // a few more at the rug level, glinting among the runway beads
   for(let k=0;k<14;k++){const a=rnd()*2*PI,rr=1.2+rnd()*.9;put('seed',DX+rr*cos(a),FY+.05+rnd()*.12,DZ+rr*sin(a),.02,.02,.02,k%2?ROSE:'#ffffff',0,0,0,true)}
  }
  group('jewelry2')
 }

 // =====================================================================================================================
 // SCENT ROW OPT-IN BOUNDARY TRIM (N05b). Keeps the macabre/dark-pop scent zone (Chrome Fang, Odd Orchid, Velvet Chainsaw,
 // Velvet Comet at x 27.0..35.3, z 24.9..26.1, plus Bad Apple tucked at x 35.5..37.5, z 23.7..24.7) visually framed off
 // from the bright jewelry court and central aisle (z 26.16..28.55 remains 2.39 m wide; all east/west aisles stay 100% open).
 // =====================================================================================================================
 {
  const DARK='#1a0f22'
  scentSalon(FY)
  // Flush inlaid floor threshold mats (12 mm tall, fully rollable) delineating the opt-in scent bays & Bad Apple frontage corner
  put('box',31.16,FY+.005,25.49,8.36,.01,1.4,GOLD2)
  put('box',31.16,FY+.006,25.49,8.26,.012,1.3,DARK)
  put('box',36.5,FY+.005,24.2,2.08,.01,1.2,GOLD2)
  put('box',36.5,FY+.006,24.2,1.98,.012,1.1,DARK)
  // Low-profile architectural rear divider trim flush along the north back of the four scent pedestals (z 26.14, h 0.56 m)
  put('box',31.16,FY+.28,26.14,8.24,.54,.034,DARK)
  put('box',31.16,FY+.565,26.14,8.28,.028,.048,GOLD2)
  put('box',31.16,FY+.025,26.14,8.28,.035,.042,GOLD2)
  // Five sculpted tapered brass divider stanchions strictly at row ends and inter-pedestal gaps (zero walkway intrusion)
  for(const sx of [27.06,28.95,31.05,33.35,35.26]){
   put('post',sx,FY+.02,26.14,.028,.04,.028,GOLD2)
   put('flute',sx,FY+.37,26.14,.022,.66,.022,GOLD)
   put('flute',sx,FY+.715,26.14,.02,.03,.02,GOLD2,0,0,PI)
   put('stone',sx,FY+.74,26.14,.018,.018,.018,GOLD)
  }
  // Slim parting trim tucked inside the 0.17 m back-to-back seam between Bad Apple (z <= 24.74) and Static Bloom (z >= 24.91)
  put('box',36.5,FY+.28,24.825,1.96,.54,.03,DARK)
  put('box',36.5,FY+.565,24.825,2.0,.026,.044,GOLD2)
  for(const sx of [35.54,37.46]){
   put('flute',sx,FY+.34,24.825,.018,.62,.018,GOLD)
   put('stone',sx,FY+.665,24.825,.016,.016,.016,GOLD2)
  }
 }
}

// Scent row. The approved figures, cases and printed faces are in art-curio.
// Fit the glass cuts, embroidery and sample mechanisms to those exact mounts.
// Local axes are along the counter, above the floor, and toward its customer.
function scentSalon(floor){
 const xyz=[],rgb=[],paints=new Map(),tau=PI*2
 const snow='#fff9ed',cream='#ffeab4',gold='#ffb334',bronze='#a53824',wine='#460d34',ink='#170c2a'
 const metal=[bronze,'#db6821',gold,cream],rose=['#891134','#e61c54','#ff8890','#ffe0c8']
 const ruby=['#560826','#a40028','#f21743','#ff9b88'],grape=['#250831','#610c77','#c139ce','#ffb1ff']
 const sea=['#15496a','#1cacb6','#7af5d9','#f5ffd9'],violet=['#220f70','#4b3ce0','#b485ff','#fff4fb']
 const pearl=['#66369f','#b370ef','#ff97e3','#fff6c2']
 let offset=0
 function point([x,y,z],c){
  if(!paints.has(c))paints.set(c,new T.Color(c))
  const k=paints.get(c)
  xyz.push(x+offset,y,z);rgb.push(k.r,k.g,k.b)
 }
 function tri(a,b,c,A,B=A,C=A){point(a,A);point(b,B);point(c,C)}
 function quad(a,b,c,d,A,B=A,C=A,D=A){tri(a,b,c,A,B,C);tri(c,d,a,C,D,A)}
 function part(k,x,y,z,w,h,d,c,a=0,lit=false){
  ctx.put(k,32.2+x+offset,floor+y,25.5-z,w,h,d,c,0,0,a,lit)
 }
 const box=(...p)=>part('box',...p),bead=(...p)=>part('stone',...p)
 const ring=(n,fn)=>Array.from({length:n},(_,j)=>fn(j*tau/n,j))
 const loop=(p,fn)=>p.forEach((a,j)=>fn(a,p[(j+1)%p.length],j))
 // Three longitudinal enamel planes with a bright ridge. Retain real depth
 // on return bends, handling curves that run almost directly away from us.
 function cord(path,r,p=metal,closed=false){
  const n=path.length
  const edges=path.map(([x,y,z],i)=>{
   const a=path[i-1]||(closed?path[n-1]:path[0]),b=path[i+1]||(closed?path[0]:path[n-1])
   const dx=b[0]-a[0],dy=b[1]-a[1],f=r/(Math.hypot(dx,dy)||1)
   if(!dx&&!dy)return [[x-r,y-r*.57,z],[x,y+r,z],[x+r,y-r*.57,z]]
   return [[x-dy*f,y+dx*f,z-r*.57],[x,y,z+r],[x+dy*f,y-dx*f,z-r*.57]]
  })
  for(let i=closed?0:1;i<n;i++){
   const [a,b,c]=edges[(i+n-1)%n],[d,e,f]=edges[i]
   quad(a,b,e,d,p[2],p[3],p[2],p[1]);quad(c,b,e,f,p[0],p[2],p[3],p[1])
   if(r>.01)quad(a,d,f,c,p[0],p[1],p[1],p[0])
  }
 }
 // A fluted revolved shell, or a broad tapered stopper. Each profile pair
 // gives its height and waist as fractions of the whole. The helical ridges
 // catch warm and cool highlights on opposite sides of the glass.
 function cut(x,y,z,w,h,d,p,profile,n=8,twist=0,tilt=0){
  let last
  profile.forEach(([t,r],i)=>{
   const row=ring(n,(a,j)=>{
    const b=a+t*twist,k=r*(twist&&j%2?1.14:1),u=w*k*cos(b),v=h*t
    return [x+u*cos(tilt)-v*sin(tilt),y+v*cos(tilt)+u*sin(tilt),z+d*k*sin(b)]
   })
   if(i)loop(row,(a,b,j)=>{
    const A=last[j],B=last[(j+1)%n],s=j%2,l=(j+2*i)%7===0
    const rim=i===1||i===profile.length-1
    if(profile[i-1][1])tri(A,B,a,rim?p[2]:p[s],l?p[3]:p[2-s],s?p[2]:p[1])
    if(r)tri(a,b,B,s?p[3]:p[2],rim?p[3]:p[s],l?snow:p[1+s])
   })
   last=row
  })
 }
 const jewel=[[0,0],[.59,1],[.78,.87],[1,0]],orb=[[0,0],[.16,.76],[.48,1],[.78,.87],[1,0]]
 const ferrule=[[0,0],[0,1],[.8,1],[1,.82],[1,0]]
 function stud(x,y,z,r,h=r,p=metal){cut(x,y-h,z,r,h*2,r,p,[[0,0],[.52,1],[1,0]],6)}
 function star(x,y,z,r,n=4,p=metal){
  loop(ring(n*2,(a,j)=>[x+r*sin(a)*(j%2?.33:1),y+r*cos(a)*(j%2?.33:1),z]),(a,b,j)=>{
   tri([x,y,z+r*.29],a,b,p[j%2?2:3],p[j%2?0:3],p[1])
  })
 }
 function heart(x,y,z,r,p){
  const outline=[[0,.47],[-.36,.79],[-.78,.72],[-1,.33],[-.89,-.12],[0,-1],[.89,-.12],[1,.33],[.78,.72],[.36,.79]]
  loop(outline.map(([a,b])=>[x+a*r,y+b*r,z]),(a,b,j)=>{
   tri([x,y,z+r*.32],a,b,p[2],p[j%2?3:1],p[j%3?0:3])
   tri([x,y,z-r*.35],a,b,p[0],p[2],p[1])
  })
 }
 function pad(x,y,z,w,d,c,edge){
  loop(ring(12,a=>[x+w*cos(a),y,z+d*sin(a)]),(a,b)=>tri([x,y,z],a,b,c,edge,edge))
 }
 function bow(x,y,z,r,p){
  for(const s of [-1,1]){
   const a=[x,y,z],b=[x+s*r,y+r*.47,z],c=[x+s*.92*r,y-r*.48,z],d=[x+s*.83*r,y,z+r*.34]
   tri(a,b,d,p[0],p[3],p[1]);tri(a,c,d,p[1],p[0],p[2]);tri(d,b,c,p[0],p[2],p[0])
   tri(a,[x+s*.25*r,y-r,z],[x+s*.81*r,y-r*.71,z-r*.15],p[1],p[2],p[0])
  }
  stud(x,y,z+r*.1,r*.25,r*.26,p)
 }
 function tester(x,y,z,r,h,p){
  cut(x,y,z,r,h*.64,r,p,[[0,0],[0,.62],[.36,1],[.91,.48],[1,0]],8,.55)
  cut(x,y+h*.56,z,r*.52,h*.17,r*.52,metal,ferrule,6)
  cut(x,y+h*.72,z,r*.58,h*.29,r*.58,p,jewel,6,.35)
  star(x-r*.36,y+h*.36,z+r*.82,r*.32,4,[p[2],p[3],snow,snow])
 }
 // Fluted brass apothecary cup holding a staggered fan of cream scent-blot paper strips.
 function blotterCup(x,y,z,r=.052,h=.082,tint=rose){
  pad(x,y+.002,z,r*1.38,r*1.22,ink,'#561631')
  cut(x,y,z,r,h,r,metal,[[0,0],[0,.74],[.42,.82],[.88,1],[1,.94],[1,0]],8)
  for(let i=-1;i<=1;i++){
   const tilt=i*.34,bh=h*(1.45+(1-Math.abs(i))*.28),bw=r*.46
   const bx=x+i*r*.24,bz=z+i*.007
   const c=(a,b)=>[bx+a*cos(tilt)-b*sin(tilt),y+h*.72+b*cos(tilt)+a*sin(tilt),bz-b*.08]
   quad(c(-bw,0),c(bw,0),c(bw*.86,bh),c(-bw*.86,bh),cream,snow,snow,tint[3])
   tri(c(-bw*.86,bh),c(bw*.86,bh),c(0,bh+bw*.62),snow,cream,tint[2])
   star(...c(0,bh*.68),bw*.58,4,tint)
  }
 }
 // Brass-beveled miniature velvet tester tray with painted contact shadow and corner studs.
 function velvetTray(x,y,z,w,d,fill=wine,rim=metal){
  pad(x,y+.002,z,w*1.16,d*1.18,ink,'#4e1435')
  const h=.024,hw=w*.9,hd=d*.9
  quad([x-w,y+.004,z+d],[x+w,y+.004,z+d],[x+w,y+h,z+d],[x-w,y+h,z+d],rim[0],rim[1],rim[3],rim[2])
  quad([x-w,y+h,z-d],[x+w,y+h,z-d],[x+w,y+h,z+d],[x-w,y+h,z+d],rim[1],rim[2],rim[3],rim[2])
  quad([x-hw,y+h+.003,z-hd],[x+hw,y+h+.003,z-hd],[x+hw,y+h+.003,z+hd],[x-hw,y+h+.003,z+hd],ink,fill,fill,ink)
  for(const sx of [-1,1])for(const sz of [-1,1])stud(x+sx*w*.92,y+h+.006,z+sz*d*.92,.012,.011,rim)
 }
 // Jewel-toned botanical apothecary crystal sprig: slender stem, faceted petals, lit heart.
 function botanicalSprig(x,y,z,s,p,tilt=0){
  const P=(a,b,c)=>[x+a*cos(tilt)-b*sin(tilt),y+b*cos(tilt)+a*sin(tilt),z+c]
  cord([P(0,0,0),P(.02*s,.46*s,.01*s),P(-.01*s,.84*s,.03*s)],.01*s,metal)
  for(const [u,v,a,r] of [[-.14,.42,-.65,.19],[.16,.5,.58,.18],[-.1,.74,-.42,.16],[.13,.8,.38,.15],[0,.96,0,.17]]){
   const base=P(u*s,v*s,.02*s),tip=P((u+sin(a)*r)*s,(v+cos(a)*r)*s,.06*s)
   const l=P((u+sin(a-.5)*r*.58)*s,(v+cos(a-.5)*r*.58)*s,.03*s)
   const ri=P((u+sin(a+.5)*r*.58)*s,(v+cos(a+.5)*r*.58)*s,.07*s)
   tri(base,l,tip,p[0],p[2],p[3]);tri(base,tip,ri,p[1],snow,p[2])
  }
  stud(...P(0,.88*s,.06*s),.026*s,.026*s,metal)
 }
 // Step bevels, double-brass label framing, toe-kick cove glow and painted contact shadows.
 // Keep every approved label face (including the pending knit-pair name) 100% unobstructed.
 for(const [u,w,tone] of [[-4.3,.9,'#906599'],[-2.2,.9,'#cc568b'],[0,1,'#a01c50'],[2.2,.9,'#9f2655']]){
  offset=u
  const m=w-.124
  // Flush painted dark-plum contact shadow tucked strictly inside the N05b threshold mat, plus warm brass toe-kick cove
  quad([-w-.03,.014,.606],[w+.03,.014,.606],[w+.04,.014,.648],[-w-.04,.014,.648],'#110619','#110619','#241232','#241232')
  quad([-w,.018,.615],[w,.018,.615],[w,.054,.615],[-w,.054,.615],bronze,gold,cream,gold)
  cord([[-w,.056,.622],[w,.056,.622]],.008)
  for(const s of [-1,1]){
   quad([s*m,.109,.61],[s*w,.058,.61],[s*w,.5,.61],[s*m,.405,.61],wine,tone,ink,wine)
   cord([[s*m,.108,.62],[s*m,.412,.62]],.01)
   cord([[s*(w-.022),.062,.62],[s*(w-.022),.496,.62]],.008)
   for(const cy of [.114,.406])stud(s*m,cy,.625,.014,.014)
   star(s*(w-.068),.266,.622,.042)
  }
  for(const h of [.108,.122,.408,.492])cord([[-m,h,.619],[m,h,.619]],h===.108||h===.408?.009:.007)
  // Veined rose-marble cornice nosing + crisp gleaming brass top-edge piping
  for(let i=0;i<12;i++){
   const a=(2*i/12-1)*(w+.04),b=a+2*(w+.04)/12
   quad([a,.501,.643],[b,.501,.643],[b,.56,.643],[a,.56,.643],'#bd7472','#ffc89f',i%3?cream:snow,'#ffb9c2')
  }
  cord([[-w-.038,.562,.644],[w+.038,.562,.644]],.007)
  quad([-w,.561,-.6],[w,.561,-.6],[w,.561,.61],[-w,.561,.61],tone,'#f2ac92',cream,'#ffb8a2')
 }

 // Flush mosaic of tiny enamel diamonds in the aisle floor leading the eye along the counter fronts. Painted only, no relief.
 offset=0
 for(let i=0;i<22;i++){
  const cx=-5.0+i*.4,c=[[ '#c2336a','#ff8aa8'],['#3ec9b4','#bff8ea'],['#f0a22a','#ffe08a'],['#7a4ad8','#cdb0ff']][i%4]
  quad([cx-.17,.012,1.12],[cx,.012,.9],[cx+.17,.012,1.12],[cx,.012,1.34],c[0],c[1],c[0],'#fff4d6')
  tri([cx+.17,.012,1.12],[cx+.23,.012,.94],[cx+.23,.012,1.3],gold,cream,cream)
 }
 cord([[-5.2,.016,.78],[3.35,.016,.78]],.008,[bronze,bronze,gold,gold])
 cord([[-5.2,.016,1.46],[3.35,.016,1.46]],.008,[bronze,bronze,gold,gold])
 // Chrome Fang (far-left bay): grounded collar, faceted sapphire-chrome rim ribs (clear of approved
 // Chrome Fang lettering) and a miniature indigo-velvet tester tray with cobalt vials & blotter cup.
 offset=-4.3
 pad(0,.564,.02,.52,.36,ink,'#5d3c68')
 cut(0,.565,0,.46,.058,.46,[ink,'#434f88','#b8c8ee',snow],ferrule,14)
 for(const s of [-1,1]){
  cord(Array.from({length:11},(_,i)=>{const a=-.85+i*.17;return [s*.618*cos(a),1.14+.618*sin(a),.07]}),.014,[ink,'#5068c8','#b8d2ff',snow])
  star(s*.57,1.42,.15,.034,4,sea)
 }
 star(.16,2.24,.21,.036,4,sea)
 velvetTray(.58,.566,.34,.24,.18,'#1c1746',[bronze,'#6e82c8','#c8d8ff',snow])
 tester(.48,.592,.33,.05,.21,violet)
 tester(.60,.592,.29,.044,.18,sea)
 blotterCup(.69,.592,.38,.044,.072,violet)


 // A giant atomizer hung beneath the Atelier silk. Its spray crosses
 // above the sightline to the lettering one aisle behind the testers.
 offset=0
 const opals=['#f16c94','#ffbc7c','#ffed9f','#91f6ce','#6ddaff','#a288ff','#ed8ff5','#f66fc3']
 function silk(path,n,w,phase){
  const curve=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)))
  let prev
  for(let i=0;i<=n;i++){
   const t=i/n,f=curve.getPoint(t),v=curve.getTangent(t)
   const a=phase+8*t,wide=w*(.085+.915*Math.pow(sin(t*PI),.55))
   const row=[-1,-.42,.21,1].map((s,j)=>{
    const k=wide*s
    return [f.x-v.y*k*cos(a),f.y+v.x*k*cos(a),f.z+k*sin(a)+wide*(j%2?.22:-.16)]
   })
   if(i)for(let j=0;j<3;j++){
    const k=(Math.floor(30*t)+j)%8,m=opals[k],l=opals[(k+1)%8]
    tri(prev[j],prev[j+1],row[j],m,j===1?'#9256cc':l,i%4?l:snow)
    tri(row[j+1],prev[j+1],row[j],l,i%3?m:cream,j===1?m:'#fec2e4')
   }
   if(prev)for(const j of [0,3]){
    const a=prev[j],b=row[j],inner=j===0?1:2
    const hem=(p,q)=>p.map((x,k)=>x+.058*(q[k]-x))
    quad(a,b,hem(b,row[inner]),hem(a,prev[inner]),cream,snow,'#ffe8bd','#ffd568')
   }
   prev=row
  }
 }
 // Overhead jewel-toned coffered apothecary canopy (strictly south of opt-in boundary z_plan <= 26.07).
 // Tilted gently toward the viewer so dark-plum coffers, glowing cyan light ribs and brass valances read cleanly.
 {
  const bx0=-4.95,bx1=4.35,nBays=7,bw=(bx1-bx0)/nBays
  const zB=-.56,zF=1.06,yB=4.46,yF=5.04
  // Quiet dark-plum matte north baffle + hairline brass trim facing the bright Jewelry Court (zero north spill)
  quad([bx0,yB,zB-.014],[bx1,yB,zB-.014],[bx1,yF+.02,zB-.014],[bx0,yF+.02,zB-.014],'#1b0e26','#1b0e26','#150a1e','#150a1e')
  cord([[bx0,yB+.02,zB-.018],[bx1,yB+.02,zB-.018]],.012,[bronze,bronze,gold,gold])
  for(let i=0;i<nBays;i++){
   const x0=bx0+i*bw,x1=x0+bw,xm=(x0+x1)/2,inL=x0+.11,inR=x1-.11
   // Deep plum outer coffer frame & darker recessed inner coffer ceiling
   quad([x0,yB,zB],[x1,yB,zB],[x1,yF,zF],[x0,yF,zF],'#26092d','#360f3d','#1f0827','#2c0c34')
   quad([inL,yB+.05,zB+.12],[inR,yB+.05,zB+.12],[inR,yF-.03,zF-.12],[inL,yF-.03,zF-.12],'#180620','#260b32','#14051c','#22092c')
   // Center warm plum-rose faceted chevron accent inside each coffer
   tri([xm,yB+.045,zB+.12],[inL,yB+.045,zB+.12],[xm,yF-.035,zF-.12],'#3c1348','#22092c','#2e0d3a')
   tri([xm,yB+.045,zB+.12],[xm,yF-.035,zF-.12],[inR,yB+.045,zB+.12],'#4a1752','#2e0d3a','#22092c')
   // Brass coffer divider ribs & recessed glowing cyan apothecary light strips on interior seams
   if(i>0){
    const sB=x0-.036,sR=x0+.036
    quad([sB,yB-.01,zB+.02],[sR,yB-.01,zB+.02],[sR,yF-.01,zF-.02],[sB,yF-.01,zF-.02],'#1a4e64','#6af8ff','#d6ffff','#34d8ee')
    cord([[sB-.012,yB-.012,zB+.02],[sB-.012,yF-.012,zF-.02]],.013)
    cord([[sR+.012,yB-.012,zB+.02],[sR+.012,yF-.012,zF-.02]],.013)
   }
  }
  // Ornate brass-and-plum canopy valance fascia along the rear edge with warm amber downlight domes
  quad([bx0,yB-.06,zB+.006],[bx1,yB-.06,zB+.006],[bx1,yB+.01,zB+.006],[bx0,yB+.01,zB+.006],ink,wine,wine,ink)
  cord([[bx0,yB-.062,zB+.014],[bx1,yB-.062,zB+.014]],.016)
  cord([[bx0,yB+.006,zB+.012],[bx1,yB+.006,zB+.012]],.011)
  for(const lx of [-4.3,-2.2,0,2.2]){
   cut(lx,yB-.055,zB+.28,.075,.042,.075,metal,ferrule,8)
   pad(lx,yB-.058,zB+.28,.056,.056,snow,cream)
  }
 }
 // Hero giant faceted rose-gold crystal atomizer, gleaming stepped collar, quilted squeeze bulb & tassel.
 cut(-2.53,2.69,-.49,.83,.95,.405,['#932758','#f25b70','#ffaf68','#fff3c4'],[[0,0],[.12,.58],[.38,1],[.69,.9],[.88,.41],[1,0]],16,1.05,.26)
 // Luminous specular facet ribs & warm amber internal crystal glint on the giant atomizer
 cord([[-2.98,2.92,-.18],[-2.72,3.18,-.12],[-2.54,3.44,-.24]],.014,[cream,cream,snow,snow])
 cord([[-2.04,3.02,-.22],[-2.26,3.31,-.14],[-2.56,3.48,-.24]],.012,[gold,cream,snow,snow])
 star(-2.78,3.16,-.11,.105,4,[gold,cream,snow,snow])
 star(-2.18,2.94,-.16,.072,4,rose)
 cut(-2.75,3.51,-.49,.207,.24,.16,metal,ferrule,10,0,.26)
 cut(-2.78,3.68,-.49,.235,.065,.185,metal,ferrule,10,0,.26)
 for(let k=0;k<6;k++){const a=k*PI/3;stud(-2.78+.21*cos(a),3.71,-.49+.16*sin(a),.022,.022)}
 cord([[-2.81,3.72,-.49],[-2.87,3.85,-.49],[-3.02,3.87,-.48],[-3.15,3.84,-.47]],.057)
 cut(-3.41,3.6,-.47,.29,.46,.205,['#580b4b','#b02472','#fb5489','#ffbc75'],orb,12,.68,-.28)
 // Quilted diamond highlight ribs & hanging silk tassel on the giant squeeze bulb
 for(let k=-1;k<=1;k++)cord([[-3.58+k*.08,3.96,-.32],[-3.44+k*.09,3.78,-.28],[-3.26+k*.07,3.64,-.33]],.01,[wine,'#d83a88','#ff9ec8',cream])
 cord([[-3.48,3.58,-.42],[-3.56,3.38,-.38],[-3.6,3.2,-.36]],.014)
 cut(-3.6,3.06,-.36,.06,.15,.06,rose,[[0,0],[.15,1],[.75,.52],[1,0]],8)
 cord([[-2.71,3.66,-.49],[-2.48,3.72,-.49],[-2.34,3.81,-.48]],.046)
 cut(-2.34,3.81,-.48,.062,.075,.062,metal,ferrule,8,0,-1.1)
 // Opalescent silk ribbons arching cleanly ABOVE the BOHEMIAN BLENDS sightline so every letter stays 100% clear.
 silk([[-2.37,3.81,-.48],[-1.76,3.96,-.34],[-1.05,4.34,.1],[.12,4.5,.34],[1.24,4.36,.12],[2.25,3.7,-.3],[2.95,3.74,-.18],[3.32,4.24,.04]],44,.2,-1.65)
 silk([[-2.1,3.4,-.41],[-1.84,3.74,-.32],[-1.64,3.44,-.24],[-1.96,3.3,-.4],[-2.18,3.62,-.5],[-1.9,4.0,-.46],[-1.5,4.2,-.4]],28,.105,.6)
 silk([[2.55,3.62,-.26],[2.06,3.52,-.22],[1.85,3.96,-.48],[2.68,4.24,-.46],[3.58,3.78,-.16],[4.18,4.12,-.24]],31,.195,.1)
 // Hanging faceted crystal pendants on beaded brass chains (strictly flanking BOHEMIAN BLENDS; zero text obstruction).
 for(const [x,y,z,r,p] of [[-3.25,2.47,-.49,.088,sea],[-1.55,3.24,-.26,.086,grape],[-1.13,2.84,-.03,.118,pearl],[1.62,3.36,.16,.094,rose],[1.88,2.89,-.05,.14,violet],[2.38,3.28,-.18,.088,pearl],[2.83,2.69,-.35,.099,rose],[3.43,3.13,-.25,.134,sea]]){
  const topY=Math.min(5.02,4.46+(z+.56)*.35)
  cord([[x,y,z],[x,topY,z]],.008)
  for(let cy=y+r*1.5;cy<topY-.14;cy+=.26)stud(x,cy,z,.016,.02)
  cut(x,y+r*.62,z,r*.54,r*.38,r*.54,metal,ferrule,7)
  cut(x,y-r*1.85,z,r,r*2.55,r,p,jewel,8,.42)
  stud(x,y+r*.98,z,r*.38,r*.32)
  stud(x,y-r*1.92,z,r*.24,r*.24)
  star(x-r*.58,y-.16*r,z+r*.66,r*.44,4,[p[2],p[3],snow,snow])
 }
 for(const [x,y] of [[-2.81,3.78],[-1.94,3.25],[2.05,3.63],[3.13,3.81]])cord([[x,y,-.49],[x,4.52,-.49]],.009)
 // Individually shaped hanging flacons on brass chains at staggered heights, each its own silhouette, colour and stopper.
 // They stay beyond the sign's side margins so BOHEMIAN BLENDS keeps a clear read from both eye heights.
 const honey=['#6d2a06','#e8851a','#ffd166','#fff2c4'],coral=['#7e1426','#ff5444','#ffa56c','#ffe6cf'],mint=['#0b4f4a','#2fcfb0','#9ffbe4','#f3fffa']
 const gourd=[[0,0],[.07,.5],[.2,.92],[.38,1],[.52,.78],[.6,.3],[.68,.15],[1,.13]]
 const slab=[[0,0],[0,.92],[.08,1],[.84,1],[.96,.88],[1,.34],[1,0]]
 const vial=[[0,0],[.06,.7],[.14,1],[.8,1],[.9,.66],[1,.5],[1,0]]
 const urn=[[0,0],[.1,.62],[.3,.84],[.46,.5],[.6,.62],[.82,1],[1,.5]]
 function flacon(x,y,z,r,body,p,kind){
  const topY=Math.min(5.02,4.46+(z+.56)*.35)
  cord([[x,y+r*3.3,z],[x,topY,z]],.008)
  for(let cy=y+r*3.9;cy<topY-.14;cy+=.24)stud(x,cy,z,.016,.02)
  cut(x,y+r*3.0,z,r*.5,r*.3,r*.5,metal,ferrule,7)
  if(kind==='gourd'){
   cut(x,y,z,r*1.1,r*2.7,r*1.1,p,body,9,.5)
   cord([[x,y+r*2.6,z],[x+r*.45,y+r*3.3,z+r*.2],[x+r*.1,y+r*3.9,z]],.012,metal)
  }else if(kind==='slab'){
   cut(x,y,z,r*1.15,r*2.4,r*.62,p,body,4)
   cut(x,y+r*2.4,z,r*.5,r*.46,r*.38,metal,ferrule,4)
  }else if(kind==='vial'){
   cut(x,y,z,r*.82,r*2.9,r*.82,p,body,6,.35)
   cut(x,y+r*2.9,z,r*.42,r*.4,r*.42,metal,ferrule,6)
  }else{
   cut(x,y,z,r*1.25,r*2.7,r*1.25,p,body,10,.9)
   cut(x,y+r*2.7,z,r*.36,r*.5,r*.36,metal,ferrule,6)
  }
  star(x-r*.42,y+r*1.3,z+r*.9,r*.4,4,[p[2],p[3],snow,snow])
 }
 for(const [x,y,z,r,body,p,kind] of [
  [-4.55,2.95,-.1,.085,gourd,coral,'gourd'],[-4.0,3.3,.06,.075,slab,mint,'slab'],[-3.85,2.75,-.26,.07,vial,honey,'vial'],
  [-4.95,3.35,-.35,.08,urn,violet,'urn'],[3.7,3.05,.04,.08,urn,honey,'urn'],[4.15,3.4,-.12,.075,gourd,mint,'gourd'],
  [4.45,2.9,-.3,.072,slab,grape,'slab'],[3.9,3.75,-.3,.065,vial,coral,'vial']])flacon(x,y,z,r,body,p,kind)
 // BOHEMIAN BLENDS south-face arched dark-plum & brass cartouche molding + hanging amber spiral charm (zero north spill).
 for(const s of [-1,1]){
  const arc=Array.from({length:15},(_,i)=>[.8+2.05*(i-7)/7,4.25+s*(.613+.135*sin(PI*i/14)),-3.42])
  const base=Array.from({length:15},(_,i)=>[.8+2.05*(i-7)/7,4.25+s*.58,-3.424])
  for(let i=0;i<14;i++)quad(base[i],base[i+1],arc[i+1],arc[i],'#240928','#320d36',wine,'#240928')
  cord(arc,.034)
  cord(Array.from({length:15},(_,i)=>[.8+2.0*(i-7)/7,4.25+s*(.575+.11*sin(PI*i/14)),-3.416]),.014)
  stud(.8+2.04*s,4.88,-3.42,.075,.092)
  stud(.8+2.04*s,3.62,-3.42,.052,.058)
 }
 // Hanging orange-gold swirl medallion charm on the right scroll bracket of BOHEMIAN BLENDS (south face only)
 cord([[2.84,3.62,-3.42],[2.94,3.56,-3.41],[2.94,3.34,-3.41]],.016)
 cut(2.94,3.16,-3.41,.17,.17,.045,['#c43218','#f26a1b',gold,cream],orb,10)
 cord(Array.from({length:14},(_,i)=>{const a=i*.65,rr=.02+.0085*i;return [2.94+rr*cos(a),3.24+rr*sin(a),-3.36]}),.011)


 // Velvet Chainsaw. Tufted lids fold forward just outside the gold rail.
 // Keep the black field around the existing lettering quiet and intact.
 const velvet=['#30072b','#8f003a','#e20c5a','#ff73a4']
 for(const s of [-1,1]){
  const wing=(u,h,v=0)=>[s*(.905+.208*u),h,-.325+.507*u+v]
  quad(wing(0,.8),wing(1,.718),wing(1,1.71),wing(0,1.49),wine,ink,wine,velvet[1])
  for(let i=0;i<4;i++){
   const a=.82+i*.165,b=.746+i*.229
   const knot=wing(.5,(a+b)*.5+.105,.029)
   const rim=[wing(0,a),wing(1,b),wing(1,b+.228),wing(0,a+.165)]
   loop(rim,(p,q,k)=>tri(p,q,knot,wine,k%2?velvet[2]:velvet[1],velvet[1]))
   stud(...knot,.017)
  }
  cord([wing(0,.8),wing(1,.718),wing(1,1.71),wing(0,1.49)],.018)
  for(const h of [.836,1.36])cut(...wing(0,h),.037,.122,.037,metal,ferrule,6)
  cord([[s*.9,1.14,-.2],[s*.86,1.13,-.04],[s*.86,.81,.22]],.013)
  cord([[s*.905,.81,-.34],[s*.905,2.369,-.34]],.013,velvet)
  for(let j=0;j<7;j++){
   const y=1.36+j*.145
   tri([s*.919,y,-.33],[s*.919,y+.145,-.33],[s*.861,y+.083,-.309],velvet[3],wine,velvet[2])
  }
 }
 for(const h of [1.354,2.383]){
  const s=h>2?-1:1
  for(let j=0;j<13;j++){
   const u=(j-6)*.139
   cord([[u-.07,h,-.329],[u,h+s*.042,-.32],[u+.07,h,-.329]],.016,velvet)
   tri([u-.07,h,-.34],[u+.07,h,-.34],[u,h+s*.042,-.33],velvet[1],wine,velvet[2])
  }
 }
 bow(.686,1.904,-.294,.098,velvet)
 cord([[-.765,2.27,-.315],[-.716,2.174,-.31],[-.618,2.214,-.307]],.009)
 heart(-.718,2.118,-.302,.052,metal)
 // Recessed tray, piping and amber footlights.
 for(const s of [-1,1]){
  box(.305*s,.844,.015,.044,.052,.62,'#a00c40')
  cord([[s*.305,.87,-.27],[s*.305,.856,.02],[s*.305,.856,.298]],.013,velvet)
  box(0,.802,s*.342,1.78,.081,.054,'#931334')
  cord([[-.884,.846,s*.342],[.884,.846,s*.342]],.014,velvet)
  for(const x of [.3,.5,.72,.848]){
   cut(s*x,.826,.368,.037,.042,.036,metal,ferrule,6)
   bead(s*x,.871,.368,.032,.037,.032,'#fff2bf',0,true)
   star(s*x,.874,.402,.046)
   pad(s*x,.823,.26,.085,.075,'#7d2238','#38081e')
  }
 }
 for(const x of [-.6,0,.6]){
  pad(x,.823,.05,.25,.242,ink,'#5a0b2b')
  pad(x,.826,.05,.18,.16,x<0?'#921e46':x>0?'#521576':'#8e0d2e','#34071d')
 }
 // Fluted blush and twisted grape. The slender crests wind in opposite directions.
 for(const s of [-1,1]){
  const u=.6*s,p=s<0?rose:grape
  cut(u,.823,.05,s<0?.216:.199,s<0?.385:.436,.182,p,[[0,0],[.01,.63],[.21,.9],[.48,1],[.74,.95],[.93,.58],[1,0]],16,s*1.23)
  // Curved crystal-glass specular highlight ribs catching the footlight glow
  cord([[u-.11*s,.89,.17],[u-.06*s,1.03,.22],[u+.03*s,1.15,.16]],.008,[p[2],p[3],snow,snow])
  cord([[u+.09*s,.91,.18],[u+.13*s,1.05,.19],[u+.08*s,1.16,.15]],.006,[p[1],p[2],p[3],snow])
  cut(u,s<0?1.164:1.232,.05,.079,.1,.079,metal,ferrule,8)
  for(let k=0;k<6;k++){const a=k*PI/3;stud(u+.075*cos(a),s<0?1.242:1.305,.05+.075*sin(a),.01,.01)}
  if(s<0){
   cut(u,1.233,.05,.132,.178,.114,rose,orb,12,.35)
   cut(u,1.395,.05,.052,.055,.046,rose,jewel,8)
   star(u-.055,1.335,.156,.038,4,[rose[2],cream,snow,snow])
   bow(u,1.208,.223,.142,['#140719','#201123','#43152e','#945574'])
   stud(u,1.208,.246,.024,.024)
  }else{
   cut(u,1.288,.05,.134,.218,.118,grape,[[0,0],[.12,.68],[.32,1],[.52,.92],[.74,.56],[1,0]],12,1.15)
   cut(u,1.49,.05,.038,.055,.038,pearl,jewel,6)
   star(u-.052,1.385,.156,.034,4,[pearl[2],pearl[3],snow,snow])
   const chain=[[u-.104,1.238,.117],[u-.058,1.175,.209],[u,1.133,.263],[u+.073,1.19,.197],[u+.112,1.237,.104]]
   cord(chain,.012)
   for(const pt of chain)stud(...pt,.014,.014)
   cut(u,1.005,.273,.052,.138,.04,rose,[[0,0],[.3,1],[.56,.88],[1,0]],8)
   star(u-.022,1.062,.314,.032,4,[rose[2],cream,snow,snow])
  }
  star(u-.1,1.125,.23,.038,4,s<0?rose:pearl)
 }
 // Ruby's square shoulder has a deep inset table, brass plinth collar and four large step cuts.
 cut(0,.825,.05,.205,.034,.185,metal,ferrule,8)
 cut(0,1.237,.05,.084,.082,.085,metal,ferrule,8)
 for(let k=0;k<6;k++){const a=k*PI/3;stud(.08*cos(a),1.305,.05+.08*sin(a),.011,.011)}
 cut(0,1.274,.05,.174,.208,.148,ruby,orb,10,.15)
 star(0,1.376,.212,.084,5)
 star(-.085,1.415,.186,.036,4,[ruby[3],cream,snow,snow])
 const table=(r,t,z)=>[[-r,1.035-t,z],[r,1.035-t,z],[r,1.035+t,z],[-r,1.035+t,z]]
 const inner=table(.107,.168,.193),outer=table(.188,.222,.166),back=table(.188,.222,-.069)
 loop(outer,(a,b,i)=>{
  const j=(i+1)%4
  const m=[(a[0]+b[0])*.446,1.035+(a[1]+b[1]-2.07)*.452,.231]
  quad(a,b,back[j],back[i],ruby[2],ruby[3],ruby[1],ruby[0])
  tri(a,b,m,ruby[1],ruby[3],ruby[0])
  tri(a,inner[i],m,snow,ruby[2],ruby[1]);tri(b,inner[j],m,ruby[3],ruby[1],ruby[2])
  tri(inner[i],inner[j],m,ruby[0],ruby[2],ruby[1]);tri(inner[i],inner[j],[0,1.035,.183],ruby[2],ruby[1],ruby[0])
 })
 quad(...back,ruby[0],ruby[2],ruby[1],ruby[0])
 cord([[-.178,.85,.175],[-.178,1.22,.175]],.007,[ruby[2],ruby[3],snow,snow])
 cord([[.178,.85,.175],[.178,1.22,.175]],.006,[ruby[1],ruby[2],ruby[3],cream])
 star(-.156,1.211,.204,.042,4,[ruby[3],cream,snow,snow])
 // Drawer extensions. A slotted velvet sample flight on the left, brass-framed blotter fan on the right.
 for(const s of [-1,1]){
  pad(.671*s,.563,.53,.24,.12,ink,'#4c1330')
  box(.671*s,.621,.53,.412,.102,.183,'#800e36')
  box(.671*s,.679,.53,.396,.029,.18,'#320d2c')
  cord([[.46*s,.659,.626],[.883*s,.659,.626]],.012)
  cord([[.58*s,.616,.632],[.76*s,.616,.632]],.009)
  for(const u of [.58,.76])stud(s*u,.616,.635,.012,.012)
  for(const t of [-1,1])box(.671*s+t*.198,.697,.533,.024,.104,.177,'#a31b47')
 }
 for(const dv of [-.728,-.614])box(dv,.705,.528,.014,.055,.15,'#4f0b2c')
 for(let i=-1;i<=1;i++){
  const u=-.671+.113*i,vp=[rose,metal,grape][i+1]
  cut(u,.69,.523,.045,.124,.044,vp,ferrule,7)
  cord([[u-.022,.708,.566],[u-.022,.795,.566]],.005,[vp[2],vp[3],snow,snow])
  cut(u,.806,.523,.03,.058,.03,metal,ferrule,6)
  stud(u,.868,.523,.016,.016,metal)
 }
 // Brass blotter-cup bezel & staggered 4-strip fan in the right drawer slot
 cut(.672,.682,.535,.135,.068,.075,metal,ferrule,8)
 for(let i=-1;i<=2;i++){
  const j=i-.5,v=.532+.014*j,x=.672+j*.048
  const card=(a,b)=>[x+a+b*j*.26,.692+b,v-b*.23]
  quad(card(-.037,0),card(.037,0),card(.037,.192+(i%2?.018:0)),card(-.037,.192+(i%2?.018:0)),rose[2],cream,snow,cream)
  for(let k=0;k<3;k++){
   const a=-.037+k*.0247
   tri(card(a,.192+(i%2?.018:0)),card(a+.0247,.192+(i%2?.018:0)),card(a+.0123,.21+(i%2?.018:0)),cream,snow,snow)
  }
  star(x+j*.038,.834,v-.026,.021,4,i%2?metal:ruby)
 }
 cord([[-.906,.576,.453],[.906,.576,.453]],.014,velvet)
 // Brass keyhole escutcheon plate, painted heart contact shadow & gleaming padlock links
 cut(0,.678,.525,.058,.064,.024,metal,orb,8)
 stud(0,.678,.55,.018,.024,[ink,ink,wine,ink])
 for(let k=0;k<4;k++){
  const y=.672-k*.045,z=.531+.029*k
  cord(ring(8,a=>[(k%2?.011:.022)*cos(a),y+.032*sin(a),z-.016*sin(a)]),.008,metal,true)
 }
 heart(.012,.392,.624,.13,[ink,ink,'#2c0824',ink])
 heart(0,.405,.662,.128,metal)
 star(-.055,.47,.696,.036,4,[gold,cream,snow,snow])
 // Subtle gothic ruby-gold botanical buds tucked at outer front wing bases (clear of imp & bottles)
 botanicalSprig(-.98,.57,.38,.28,ruby,-.22)
 botanicalSprig(.96,.57,.42,.24,velvet,.24)
 // The little hinge thief grips the welt with its high hand.
 cut(.973,1.163,.161,.139,.265,.117,velvet,orb,10,0,.156)
 for(const s of [-1,1]){
  tri([.94,1.36,.17],[.94+s*.097,1.319,.18],[.945+s*.168,1.445,.17],wine,velvet[2],velvet[1])
  tri([.963,1.18,.184],[.963+s*.112,1.034,.18],[.966+s*.043,1.066,.22],velvet[3],wine,velvet[2])
 }
 bead(.944,1.34,.272,.073,.057,.033,snow,0,true)
 bead(.929,1.345,.306,.028,.047,.012,ink)
 bead(.919,1.364,.317,.011,.011,.007,snow,0,true)
 for(let k=-4;k<=4;k++){
  const x=.957+k*.021,y=1.23+.003*k*k
  tri([x-.01,y+.012,.286],[x+.01,y+.012,.286],[x,y-.015,.297],gold,cream,bronze)
 }
 bow(.96,1.159,.223,.087,velvet)
 cord([[1.032,1.214,.204],[1.106,1.361,.193],[1.106,1.547,.178]],.021,velvet)
 stud(1.106,1.549,.186,.036,.045,velvet)

 // Two friends trading blotters. A loose coil of sea-glass yarn and a pair
 // of gold needles mount behind them. Feet and hands remain at the doll mounts.
 offset=-2.2
 const sherbet=['#91315d','#ef7294','#ffabb8','#fff2cb'],lime=['#637531','#abc749','#e7ed84','#fffcd0']
 const cobalt=['#101554','#23368c','#416ddb','#89b1ff']
 // Plush layered pastel knit rug with fringed front tassels & painted contact shadow grounding both friends
 quad([-.84,.563,-.22],[.84,.563,-.22],[.84,.563,.54],[-.84,.563,.54],ink,'#581c3a','#4a1834',ink)
 for(let r=0;r<4;r++){
  const z0=-.2+r*.18,z1=z0+.18,col=[sherbet,lime,pearl,sherbet][r]
  quad([-.81,.568+r*.0015,z0],[.81,.568+r*.0015,z0],[.81,.568+r*.0015,z1],[-.81,.568+r*.0015,z1],col[1],col[2],col[3],col[2])
  cord([[-.81,.571+r*.0015,z1],[.81,.571+r*.0015,z1]],.007,col)
 }
 for(let k=-8;k<=8;k++){
  const fx=k*.094
  tri([fx-.022,.57,.52],[fx+.022,.57,.52],[fx,.566,.565],cream,snow,k%2?sherbet[2]:lime[2])
 }
 // Sculpted yarn-ball corner rosettes tucked cleanly below the outer side stars (lettering 100% clear)
 for(const s of [-1,1])cut(s*.832,.132,.628,.038,.068,.034,s<0?sherbet:violet,orb,8,.8)
 // Jewel-colored crystal orchid apothecary sprigs tucked behind the yarn skein & right basket
 botanicalSprig(-.79,.572,-.08,.36,pearl,-.18)
 botanicalSprig(.79,.572,-.12,.34,sea,.2)
 cord([[-.44,.594,-.34],[-.75,.79,-.39],[-.886,1.12,-.365],[-.846,1.49,-.375],[-.655,1.749,-.326],[-.363,1.853,-.29],[-.149,1.679,-.307],[-.182,1.407,-.337],[-.378,1.206,-.37],[-.55,1.055,-.355],[-.526,.905,-.395],[.07,.639,-.38]],.092,sea)
 for(const s of [-1,1]){
  const a=-.2+s*.246,b=-.757+s*.158
  cord([[a,.562,-.24],[b,2.054+s*.137,-.204]],.025)
  stud(b,2.056+s*.137,-.203,.072,.088)
 }
 for(const [x,mint,p] of [[-.42,true,sherbet],[.45,false,cobalt]]){
  pad(x,.574,.061,.304,.196,'#561631','#ffc09e')
  const skin=mint?'#8bdfcd':'#f6ccea'
  for(const s of [-1,1]){
   const u=x+s*.092
   cut(u,.571,.01,.074,.219,.076,mint?[ink,'#221e43','#45446c','#bba3bf']:pearl,[[0,0],[0,.99],[.2,1],[.43,.72],[1,.82]],6)
   box(u,.604,.101,.111,.067,.124,mint?'#352140':'#e9ddff',s*.066)
   star(u,.706,.09,.031)
   const e=x+s*.073
   // Curved lids, star pupils and reflected cheek light.
   const iris=mint?sea:grape
   cord([[e-.046,1.955,.175],[e,1.996,.177],[e+.049,1.972,.173],[e+.064*s,1.984,.165]],.009,[ink,ink,wine,ink])
   bead(e+(mint?.016:-.009),1.936,.175,.033,.042,.013,iris[1],0,true)
   bead(e+(mint?.021:-.014),1.941,.186,.023,.038,.01,ink)
   bead(e+(mint?.011:-.023),1.964,.197,.012,.012,.007,snow,0,true)
   tri([e-.036,1.88,.167],[e+.024,1.901,.165],[e-.003,1.869,.157],skin,'#ff9baf',skin)
   // Split padded sleeves layered over the original straight jumper.
   for(let k=0;k<4;k++){
    const q=mint?(k%2?sherbet:lime):p
    cut(x+s*(.327-.006*k),1.089+k*.115,.024,.093,.121,.114,q,[[0,.92],[.5,1],[1,.89]],6)
   }
   cut(x+s*.337,1.045,.037,.077,.076,.099,mint?lime:cobalt,ferrule,7)
   for(let j=0;j<4;j++){
    const h=1.483-.034*j
    cord([[x+s*(.11+j*.028),h+.035,.15],[x+s*(.104+j*.028),h-.064,.156]],.005,mint?sherbet:pearl)
    stud(x+s*(.104+j*.028),h-.068,.164,.011,.018,mint?lime:pearl)
   }
   if(mint){
    cord([[x+s*.045,2.083,.047],[x+s*.078,2.262,.05],[x+s*.173,2.314,.04],[x+s*.245,2.242,.018],[x+s*.216,2.109,.016],[x+s*.139,2.056,.034]],.022,sea)
    cord([[x+s*.137,2.303,.048],[x+s*.137,2.195,.051]],.006)
    stud(x+s*.137,2.19,.054,.042,.072,pearl)
    const braid=Array.from({length:13},(_,k)=>[x+s*(.16+.064*sin(k*.32)+.009*cos(k*PI)),2.021-k*.064,.074+.13*sin(k*.145)])
    cord(braid,.023,lime)
    cord(braid.map(([a,b,c],k)=>[a+.016*cos(k*PI),b,c+.017]),.01,sherbet)
    const [a,b,c]=braid[12]
    cut(a,b-.143,c,.051,.145,.047,metal,[[0,0],[0,1],[.88,.36],[1,0]],7)
   }else{
    tri([x,1.581,.172],[x+s*.191,1.619,.174],[x+s*.104,1.489,.197],p[3],p[1],p[2])
   }
  }
  cord([[x-.045,1.849,.172],[x-.02,1.834,.179],[x+.014,1.832,.178],[x+.054,1.854,.169]],.009,[wine,wine,'#e24869','#ff9993'])
  cut(x,1.013,0,.319,.126,.206,mint?lime:p,[[0,.88],[.27,1],[.88,.95],[1,.9]],10)
  for(let k=-6;k<=6;k++)cord([[x+k*.036,1.026,.158-.0012*k*k],[x+k*.033,1.104,.175-.0012*k*k]],.006,mint?lime:p)
  if(!mint){
   heart(x,1.28,.17,.107,['#d26a53','#eeac65',cream,snow])
   for(let i=0;i<12;i++){
    const a=i*PI/6
    stud(x+.303*cos(a),1.94+.3*sin(a),.061,.099,.119,pearl)
   }
  }
 }
 // Standing pear atomizer with golden chalice base & glowing core, striped squeeze bulb with tassel, and friend's blotter strip.
 cord([[-.746,1.089,.073],[-.667,1.223,.226],[-.509,1.361,.276]],.061,sherbet)
 cut(-.524,1.31,.29,.114,.196,.08,rose,orb,12,.55,-.64)
 cord([[-.56,1.31,.32],[-.57,1.2,.33]],.009)
 cut(-.57,1.15,.33,.028,.055,.028,metal,[[0,0],[.2,1],[1,0]],6)
 cord([[-.357,1.449,.301],[-.188,1.46,.292],[-.057,1.393,.281],[.006,1.214,.292]],.012)
 cut(-.005,.884,.294,.118,.034,.118,metal,ferrule,8)
 tester(-.005,.902,.294,.138,.384,rose)
 star(-.055,1.04,.418,.044,4,[gold,cream,snow,snow])
 cord([[-.05,1.08,.066],[-.038,1.011,.256]],.045,sea)
 bead(-.04,1.012,.384,.081,.051,.041,'#91efd8',0,true)
 cord([[.117,1.084,.068],[.066,1.319,.216],[.251,1.63,.237]],.068,cobalt)
 bead(.255,1.625,.254,.072,.071,.048,'#fad5ef',0,true)
 quad([.223,1.634,.258],[.294,1.62,.26],[.381,1.843,.211],[.277,1.82,.212],cream,'#f2acb4',snow,cream)
 star(.318,1.781,.245,.031)
 // Woven sample nests with faceted jewel-stopper minis + front brass blotter-strip fan cup on a miniature velvet coaster.
 for(const [u,p] of [[-.474,sherbet],[.694,violet]]){
  pad(u,.575,.394,.228,.182,wine,'#f4a781')
  cut(u,.576,.391,.191,.156,.153,p,[[0,.68],[.64,1],[.98,.9]],12)
  for(let j=0;j<2;j++)cord(ring(24,(a,k)=>[u+.185*cos(a),.705+.026*sin(a*6+j*PI),.39+.154*sin(a)]),.018,j?lime:p,true)
  pad(u,.731,.39,.15,.117,wine,p[0])
  for(const s of [-1,1])if(u<0||s>0)tester(u+s*.073,.724,.39,.074,.312+(s+1)*.03,s>0?violet:sea)
 }
 velvetTray(.16,.576,.44,.155,.115,wine)
 blotterCup(.11,.602,.44,.044,.074,rose)
 tester(.23,.602,.43,.04,.168,pearl)

 // Velvet Comet. The orbit rises behind the pouch and swoops down to the
 // individual sample cups. Its high arc stays below the script badge.
 offset=2.2
 pad(0,.565,.06,.848,.462,'#421641','#ce7698')
 cut(.015,.567,0,.593,.184,.263,['#240d42','#550e52','#ad3070','#fa9a8a'],ferrule,12)
 // Deep celestial plum & brass arch trim on the south face of the velvet drape (zero north spill)
 cord([[-.84,.58,-.404],[-.84,1.68,-.404],[.84,1.68,-.404],[.84,.58,-.404]],.014)
 for(const [sx,sy] of [[-.68,1.52],[.68,1.52],[-.74,1.18],[.74,1.18]])star(sx,sy,-.398,.032)
 botanicalSprig(-.78,.568,-.18,.34,violet,-.16)
 for(const s of [-1,1]){
  cord([[.712*s,1.646,-.375],[.712*s,2.222,-.386]],.014)
  star(.712*s,2.224,-.354,.059)
 }
 const orbit=ring(36,a=>[.87*cos(a),1.077+.169*cos(a)-.328*sin(a),.05+.434*sin(a)])
 cord(orbit,.021,metal,true)
 for(const [a,p] of [[2.405,violet],[2.035,rose],[1.681,sea]]){
  const x=.87*cos(a),y=1.077+.169*cos(a)-.328*sin(a),z=.05+.434*sin(a)
  // Grounded brass support stanchion & stepped foot anchoring the orbit track to the marble slab
  pad(x,.564,z,.075,.065,ink,'#4e1842')
  cut(x,.565,z,.052,.024,.052,metal,ferrule,8)
  cord([[x,.585,z],[x,y-.018,z]],.012)
  cut(x,y-.028,z,.102,.054,.088,metal,ferrule,8)
  tester(x,y+.022,z,.081,.284,p)
 }
 // Miniature royal-indigo velvet tester tray & fluted brass blotter-strip fan cup in the clear front-right pocket
 velvetTray(.21,.566,.44,.16,.115,'#191644')
 blotterCup(.16,.592,.44,.045,.074,violet)
 tester(.28,.592,.43,.038,.158,sea)
 // Blue trapunto cushion faceted into padded lozenges; leave the original
 // zipper, inset and cord proud. Tiny alternating stitches catch the light.
 for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
  const x=i*.17+(j%2?.085:0),y=1.14+j*.15
  if((x/.6)**2+((y-1.16)/.42)**2>=.82)continue
  const rhombus=[[x-.08,y,.214],[x,y+.073,.214],[x+.08,y,.214],[x,y-.073,.214]]
  loop(rhombus,(a,b,k)=>tri([x-.012,y+.012,.236],a,b,k===1?'#565ddd':'#222ba7',k===0?'#4f61ce':'#1c226c','#14155a'))
 }
 cord(ring(32,a=>[.65*cos(a)-.089*sin(a),1.16+.127*cos(a)+.442*sin(a),.061]),.022,cobalt,true)
 cord(Array.from({length:15},(_,i)=>{const a=.5+.182*i;return [.5*cos(a)-.04,1.168+.4*sin(a),.194]}),.019)
 for(let k=0;k<12;k++){
  const a=PI*(.18+k*.065)
  box(.5*cos(a)-.04,1.16+.4*sin(a),.224,.044,.017,.012,cream,a-PI/2,true)
 }
 cord([[-.59,1.12,.232],[-.46,1.086,.244],[-.31,1.064,.256],[-.11,1.041,.273],[.21,1.05,.281],[.453,1.124,.24],[.649,1.232,.118]],.02,sherbet)
 star(-.48,1.127,.239,.069,5)
 cut(.196,.943,.26,.109,.214,.109,sherbet,orb,9)
 for(let j=0;j<3;j++){
  const p=[.22,1.05,.29],q=[.524-.036*j,1.251-.079*j,.242],m=[.355,1.195-.053*j,.331]
  tri(p,q,m,rose[2],cream,sherbet[2]);tri(p,m,[.326,1.073-.025*j,.31],rose[1],rose[3],rose[2])
 }
 star(.155,1.103,.363,.031)
 cord([[.62,1.25,.077],[.717,1.19,.158],[.763,.966,.192]],.012)
 stud(.758,.967,.194,.03)
 cord([[.722,.843,.184],[.782,.85,.181],[.846,.889,.182]],.009,rose)
 // Gold stitched bevel border framing the leather hang-tag
 cord([[.675,.71,.165],[.875,.73,.165],[.85,.975,.165],[.65,.955,.165]],.006,metal,true)
 // A tiny shooting-star pump at the end of the brass track.
 pad(.513,.564,.421,.15,.12,ink,'#4c183c')
 cut(.513,.566,.421,.118,.04,.104,metal,ferrule,10)
 cut(.513,.602,.421,.095,.078,.082,metal,ferrule,8)
 cord([[.513,.654,.421],[.513,.895,.421],[.412,.937,.421],[.329,.937,.421]],.022)
 star(.513,.837,.455,.128,5)
 star(.475,.865,.49,.036,4,[gold,cream,snow,snow])
 for(let j=0;j<3;j++)silk([[.539,.839,.399],[.694,.912-.063*j,.424],[.822,.867-.076*j,.404],[.908-.029*j,.757-.057*j,.354]],5,.052,.44+j*.21)
 // The perfumer peers through a crescent visor, tuning the miniature orrery.
 cut(.244,1.505,-.034,.108,.243,.104,violet,orb,8)
 for(let i=0;i<3;i++){
  const m=[.489+.04*i,1.696+.048*i,.003],end=[.563+.079*i,1.844-.109*i,.038]
  tri([.312,1.731,.018],m,end,sea[1],pearl[3],violet[2])
  tri([.312,1.731,.018],[.494+.026*i,1.631,.079],end,violet[1],pearl[2],sea[2])
 }
 for(let j=-5;j<5;j++){
  const rim=(k,t)=>[.237+k*.061,1.806-k*.013-.0046*k*k+t*(.161-.0063*k*k),.064+t*.034]
  quad(rim(j,0),rim(j+1,0),rim(j+1,-1),rim(j,-1),violet[2],violet[1],ink,violet[0])
  quad(rim(j,0),rim(j+1,0),rim(j+1,.27),rim(j,.27),violet[1],violet[2],pearl[3],violet[2])
 }
 for(let j=-1;j<=1;j++){
  const x=.228+j*.116,y=1.73-j*.022
  bead(x,y,.089,.045,.037,.021,gold,.12,true)
  bead(x-.014,y,.112,.012,.024,.008,ink)
  bead(x-.02,y+.014,.12,.007,.007,.003,snow,0,true)
 }
 cord([[.163,1.592,.037],[.009,1.578,.1],[-.103,1.678,.154]],.035,violet)
 cord([[-.33,1.539,.158],[-.33,1.838,.158]],.013)
 cord(ring(20,a=>[-.33+.279*cos(a),1.632-.055*cos(a)+.041*sin(a),.145+.128*sin(a)]),.009,metal,true)
 stud(-.33,1.802,.157,.074,.09,rose)
 stud(-.531,1.693,.231,.036,.043,sea)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 // It takes the room's light like everything else, so every cut stone keeps its shape.
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.38,metalness:.08}))
 mesh.position.copy(V(32.2,floor,25.7))
 mesh.name='Bohemian Blends · atomizer, opal spray and scent miniatures'
 ctx.groups.jewelry2.add(mesh)
}

// Art Room (#45) seat: art-jewelry2. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Jewelry counter on the east wall of the Opal Atelier (A1, level 2, floor y 12.08), facing west into the aisle.
//   Glass Grove light tree (Products #111; the sign #112 is a design reference only and is not built), Virelight brooch with its
//   glow (#146; the sign #147 is retired and not built) and the Calyx Crystal Cradle that carries the Dawn, Tide and Dusk Prisms.
// The Plume Shard spinner (art-jewelry.mjs) and the Calyx Orbit demo (art-sound.mjs) were moved here by Steven's "one jewelry section"
// call. The atelier seat then pulled the whole section inside A1: see the "Atelier court" block at the end of this file (rug, turntable
// dais under the Calyx Orbit demo at (37.0, 31.7), Plume Shard pad at (39.4, 28.3), chandelier and sign).
// Counter x 39.1..40.0, z 28.9..33.4, bays from the north end: Glass Grove (z 32.65), Virelight (31.15), Calyx Crystal Cradle (29.65). Aisle in front: 2.1 m to the charm row end (x 37.0), 1.6 m to the island end (x 37.5).
import * as T from 'three'
import tideformDial from './logos/tideform-dial.jpg?inline'
import {V,ctx,cos,sin} from './model.mjs'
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
 const UP=new T.Vector3(0,1,0)
 // Tapered cylinder (flute) between two world points: radius r at a, tapering cleanly to 0.62*r at b.
 function taperBeam(a,b,r,c,lit=false){
  const u=V(...b).sub(V(...a)),len=u.length()
  if(len<1e-5)return
  const dir=u.clone().normalize()
  const q=dir.y<-.9999?qz(PI):new T.Quaternion().setFromUnitVectors(UP,dir)
  put('flute',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,c,q,0,0,lit)
 }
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
  f.part('post',u0,H0+.026,.46,.22,.028,.22,GOLD)                             // stepped circular gold foot (radius 0.22 m = 0.44 m across)
  f.part('flute',u0,H0+.056,.46,.16,.036,.16,GOLD2)                           // tapered upper plinth
  f.part('flute',u0,H0+.09,.46,.06,.04,.06,GOLD)                              // stem root collar
  const at=(du,hh)=>f.at(u0+du,H0+.07+hh,.46)
  const br=(a,b,r=.015)=>taperBeam(at(...a),at(...b),r,GOLD)
  br([0,0],[0,.36],.026)                                                      // tapered main stem
  const prim=[[-.36,.66],[.38,.64],[-.17,.86],[.2,.9],[-.02,.98],[-.5,.5],[.52,.48]]
  for(const p of prim)br([0,.34],p,.015)
  const leaves=[]
  for(const [pu,ph] of prim){
   const n=pu===-.02?3:2
   for(let k=0;k<=n;k++){
    const a=(k/n-.5)*2.1+(pu<-.1?-.5:pu>.1?.5:0)                              // leaf angles off vertical
    const lu=pu+sin(a)*.13,lh=ph+cos(a)*.13
    br([pu,ph],[lu*.8+pu*.2,lh*.8+ph*.2],.009)
    leaves.push([lu,lh,a])
   }
  }
  leaves.forEach(([lu,lh,a],i)=>{
   const [X,Y,Z]=at(lu,lh)
   const [x,y,z]=[X,Y,Z]
   put('seed',x,y,z,.05,.14,.05,i%4===1?WARM:ICE,qy(f.ry).multiply(qz(-a)),0,0,true)
  })
  put('flute',...at(-.02,1.01),.032,.045,.032,GOLD2,qy(f.ry).multiply(qz(PI)),0,0)  // small calyx cup under the crown crystal
  put('seed',...at(-.02,1.1),.07,.17,.07,'#ffffff',qy(f.ry),0,0,true)               // tall crown crystal
  // angled parts tray inside the case: oak tray with contrasting navy-velvet liner, physical standoffs, 12 leaf crystals, 3 tapered gold branches and foot disc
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
  for(let r=0;r<3;r++)for(let c=0;c<4;c++){
   const la=-.255+c*.098,lb=.11-r*.105
   tp('post',la,lb,.032,.008,.016,.008,GOLD2,0,false,PI/2)                    // physical brass standoff pin
   tp('seed',la,lb,.046,.038,.062,.02,ICE,0,true)                             // twelve glowing leaf crystals
  }
  for(let k=0;k<3;k++){
   const ba=.17+k*.052,bb=.07
   tp('box',ba,bb,.03,.014,.14,.008,'#2c2552',-.18-k*.07)                     // velvet cradle channel
   tp('flute',ba,bb,.043,.011,.135,.011,GOLD,-.18-k*.07)                      // three tapered gold branch pieces
  }
  tp('post',.21,-.1,.031,.082,.012,.082,PLUM2,0,false,PI/2)                   // dark velvet standoff ring
  tp('post',.21,-.1,.042,.075,.016,.075,GOLD,0,false,PI/2)                    // gold foot disc (radius 0.075 m = 0.15 m across)
  tp('flute',.21,-.1,.054,.048,.014,.048,GOLD2,0,false,PI/2)                  // stepped foot boss
 }

 // ---- Bay B: Virelight brooch with its glow (#146) --------------------------------------------------------------
 // Round brooch: gold knurled rim, black lacquer face, a ring of 16 lit teal beads round a lit teal moonstone, and 18 fine gold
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
  p('post',0,0,.035,.265,.008,.265,'#0f8f88',0,true,PI/2)                     // lit teal pool: the glow outside the rim (radius 0.265 m)
  p('flute',0,0,.049,.11,.026,.11,GOLD2,0,false,PI/2)                         // tapered brass physical standoff lifting brooch off the velvet
  p('post',0,0,.072,.235,.044,.235,GOLD,0,false,PI/2)                         // knurled gold rim (diameter 0.47 m, ~0.5 m across)
  for(let k=0;k<36;k++){const a=k*PI/18;p('box',.24*cos(a),.24*sin(a),.074,.03,.011,.036,GOLD2,a)}   // knurl teeth proud of rim
  p('post',0,0,.084,.195,.032,.195,'#0b0d12',0,false,PI/2)                    // black lacquer face
  p('seed',0,0,.114,.078,.078,.042,'#3fffe6',0,true)                          // moonstone, lit
  p('seed',0,0,.102,.105,.105,.026,'#0f8f88',0,true)
  for(let k=0;k<16;k++){const a=k*PI/8;p('seed',.095*cos(a),.095*sin(a),.109,.019,.019,.014,'#5dfff0',0,true)}   // lit bead ring
  for(let k=0;k<18;k++){
   const a=k*PI/9+.1,r=.148
   p('box',r*cos(a),r*sin(a),.106,.068,.006,.006,GOLD,a)
   p('seed',.184*cos(a),.184*sin(a),.108,.014,.014,.011,GOLD)                 // spoke end bead
  }
  p('tri',0,-.258,.074,.056,.056,.02,GOLD,PI)                                 // gold triangle at the foot of the rim
  p('band',.255,-.175,.07,.062,.062,.045,GOLD,0,false,0)                      // side loop
 }

 // ---- Bay C: Calyx Crystal Cradle with the Dawn, Tide and Dusk Prisms ------------------------------------------------
 // After the cradle display (studies/astra/production/store/cradle.webp): a plum plinth with gold trim, cream cartons with a
 // beveled velvet shadow-box window onto a faceted egg crystal on a brass standoff cradle: Dawn amber, Tide teal, Dusk violet.
 {
  const u0=BAY[2],CRY=[['Dawn','#ff9a3c'],['Tide','#2fd1c4'],['Dusk','#9a5cf0']]
  f.part('box',u0,DECK+.04,.46,1.4,.07,.74,PLUM2)
  f.part('box',u0,DECK+.078,.46,1.42,.015,.76,GOLD)
  f.part('box',u0,DECK+.088,.61,1.34,.008,.32,'#261440')                      // velvet front deck runner
  f.part('box',u0,DECK+.162,.27,1.34,.155,.34,PLUM)                           // elevated velvet step so the back row reads clearly over the front
  f.part('box',u0,DECK+.162,.442,1.34,.15,.01,'#1d1033')                      // deep velvet front fascia on step
  f.part('box',u0,DECK+.243,.27,1.36,.014,.36,GOLD)                           // gold lip on step
  CRY.forEach(([name,col],i)=>{
   const u=u0-.46+i*.46
   for(const [v,h0,sc] of [[.61,DECK+.09,.92],[.27,DECK+.25,.88]]){
    const w=.38*sc,hh=.45*sc,d=.28*sc,cy=h0+hh/2
    f.part('box',u,cy,v,w,hh,d,CREAM)
    f.part('box',u,cy+.025*sc,v+d/2+.002,w-.07*sc,hh-.16*sc,.01,GOLD2)        // outer gold window bezel
    f.part('box',u,cy+.025*sc,v+d/2+.006,w-.09*sc,hh-.18*sc,.01,'#e8ddc4')    // champagne inner reveal
    f.part('box',u,cy+.025*sc,v+d/2+.01,w-.115*sc,hh-.205*sc,.01,'#160d30')   // deep midnight velvet shadow-box backing
    f.part('box',u,h0+.042*sc,v+d/2+.006,w-.09*sc,.036*sc,.012,GOLD)          // gold label band
    f.part('box',u,h0+.102*sc,v+d/2+.042*sc,.17*sc,.042*sc,.085*sc,'#e8ddc4') // stepped cream plinth projecting forward
    f.part('flute',u,h0+.142*sc,v+d/2+.054*sc,.04*sc,.042*sc,.04*sc,GOLD2,PI) // tapered brass standoff cup holding the prism proud of backing
    f.part('stone',u,h0+.245*sc,v+d/2+.058*sc,.082*sc,.115*sc,.068*sc,col)    // faceted egg crystal, cleanly framed in the window
    f.part('seed',u,h0+.245*sc,v+d/2+.105*sc,.028*sc,.034*sc,.018*sc,col,0,0,true)           // colored crystal core glint
    f.part('seed',u+.024*sc,h0+.285*sc,v+d/2+.115*sc,.02*sc,.02*sc,.014*sc,'#ffffff',0,0,true) // crisp specular facet glint
   }
   f.part('box',u,DECK+.045,.829,.37,.092,.01,GOLD2)                          // brass backing bevel behind plinth sign
   sign(name,...f.at(u,DECK+.045,.836),.34,.07,'#2a1540',f.ry,'#ffd98a')
  })
 }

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
  const SX=36.1
  for(const [ry,dz] of [[0,0],[PI,.02]])sign('Jewelry & Wands',SX,FY+2.2,30.2+dz,3.4,.5,'#2a1540',ry,'#ffd98a')
  for(const u of [-1.55,1.55]){
   beam([SX+u,FY+2.45,30.2],[SX+u,CEIL-.05,30.2],.01,GOLD)
   put('flute',SX+u,CEIL-.11,30.2,.032,.12,.032,GOLD2,0,0,PI)                 // tapered ceiling bell collar
   put('flute',SX+u,FY+2.52,30.2,.024,.09,.024,GOLD2)                         // tapered lower rod socket
  }
  put('box',SX,FY+2.47,30.2,3.5,.04,.06,GOLD)
  for(const s of [-1,1])put('seed',SX+s*1.76,FY+2.47,30.2,.032,.032,.032,GOLD2)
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
   put('seed',sx,FY+.74,26.14,.018,.018,.018,GOLD)
  }
  // Slim parting trim tucked inside the 0.17 m back-to-back seam between Bad Apple (z <= 24.74) and Static Bloom (z >= 24.91)
  put('box',36.5,FY+.28,24.825,1.96,.54,.03,DARK)
  put('box',36.5,FY+.565,24.825,2.0,.026,.044,GOLD2)
  for(const sx of [35.54,37.46]){
   put('flute',sx,FY+.34,24.825,.018,.62,.018,GOLD)
   put('seed',sx,FY+.665,24.825,.016,.016,.016,GOLD2)
  }
 }
}

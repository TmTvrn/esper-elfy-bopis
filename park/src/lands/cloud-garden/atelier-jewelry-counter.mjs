// Art Room (#45) seat: art-jewelry2. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Jewelry counter on the east wall of the Opal Atelier (A1, level 2, floor y 12.08), facing west into the aisle.
//   Glass Grove light tree (Products #111; the sign #112 is a design reference only and is not built), Virelight brooch with its
//   glow (#146; the sign #147 is retired and not built) and the Calyx Crystal Cradle that carries the Dawn, Tide and Dusk Prisms.
// The Plume Shard spinner (art-jewelry.mjs) and the Calyx Orbit demo (art-sound.mjs) were moved here by Steven's "one jewelry section"
// call. The atelier seat then pulled the whole section inside A1: see the "Atelier court" block at the end of this file (rug, turntable
// dais under the Calyx Orbit demo at (37.0, 31.7), Plume Shard pad at (39.4, 28.3), chandelier and sign).
// Counter x 39.1..40.0, z 28.9..33.4, bays from the north end: Glass Grove (z 32.65), Virelight (31.15), Calyx Crystal Cradle (29.65). Aisle in front: 2.1 m to the charm row end (x 37.0), 1.6 m to the island end (x 37.5).
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {turnY,turnZ,turnX} from '../../core/quaternions.mjs'
import {buildShowcase} from './atelier-showcase.mjs'
import {buildTideformTable} from './atelier-tideform.mjs'
import {buildCalyxCourt} from './atelier-calyx-court.mjs'
import {buildScentRow} from './atelier-scent-row.mjs'
import {GOLD,GOLD2,PLUM,PLUM2,CREAM,OAK,OAK2} from './atelier-palette.mjs'
const PI=Math.PI



export default function buildJewelryCounter(){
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
   else put(k,X,Y,Z,w,hh,d,c,turnY(ry).multiply(turnZ(roll)).multiply(turnX(tilt)),0,0,lit)
  }
  // A plane tilted about the u axis at (u0,h0,v0). a along u, b up the slope, c out of the surface. pre turns a post to face c.
  function plane(u0,h0,v0,tilt){
   const cs=cos(tilt),sn=sin(tilt)
   const P=(a,b,c)=>at(u0+a,h0+b*cs-c*sn,v0+b*sn+c*cs)
   const p=(k,a,b,c,w,hh,d,col,roll=0,lit=false,pre=0)=>{
    const [X,Y,Z]=P(a,b,c)
    const q=turnY(ry).multiply(turnX(tilt)).multiply(turnZ(roll))
    if(pre)q.multiply(turnX(pre))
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

 buildShowcase({f,FY,WALL,CZ,BAY,DECK})

 buildTideformTable(FY)
 buildCalyxCourt(FY,frame)
 buildScentRow(FY)
}

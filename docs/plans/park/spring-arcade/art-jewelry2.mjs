// Art Room (#45) seat: art-jewelry2. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Jewelry counter on the east wall of the Opal Atelier (A1, level 2, floor y 12.08), facing west into the aisle.
//   Glass Grove light tree (Products #111; the sign #112 is a design reference only and is not built), Virelight brooch with its
//   glow (#146; the sign #147 is retired and not built) and the Calyx Crystal Cradle that carries the Dawn, Tide and Dusk Prisms.
// The same wall also carries the Plume Shard spinner (art-jewelry.mjs) and the Calyx Orbit demo (art-sound.mjs), moved here by Steven's
// "one jewelry section" call.
// Counter x 39.1..40.0, z 28.9..33.4, bays from the north end: Glass Grove (z 32.65), Virelight (31.15), Calyx Crystal Cradle (29.65). Aisle in front: 2.1 m to the charm row end (x 37.0), 1.6 m to the island end (x 37.5).
import * as T from 'three'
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

 // ---- Counter, back panel and sign -----------------------------------------------------------------------------
 f.part('box',0,1.3,.05,L+.2,2.6,.1,PLUM2)                                    // back panel on the wall
 f.part('box',0,2.62,.07,L+.2,.05,.06,GOLD)
 f.part('box',0,2.28,.1,L-.1,.5,.03,'#1a0c2a')                                // dark header plate
 f.part('box',0,2.28,.12,L-.2,.02,.02,GOLD,0,0,true)
 sign('Jewelry',...f.at(0,2.3,.13),2.8,.42,'#1a0c2a',f.ry,'#ffd98a')
 f.part('box',0,.425,.45,L,.85,.9,PLUM)                                       // counter body
 f.part('box',0,.12,.905,L-.1,.05,.01,'#ffcf6a',0,0,true)                      // lit gold trim at the toe
 f.part('box',0,.855,.45,L+.04,.04,.94,GOLD)                                  // gold top rim
 f.part('box',0,DECK+.005,.45,L-.06,.01,.84,CREAM)                            // cream felt deck
 // glass case frames: gold posts at the bay joints and a top rail front and back (the glass itself is left clear)
 for(let i=0;i<=3;i++){
  const u=-L/2+.03+i*(L-.06)/3
  for(const v of [.06,.86])f.part('box',u,(DECK+1.25)/2,v,.035,1.25-DECK,.035,GOLD)
 }
 f.part('box',0,1.25,.06,L,.035,.035,GOLD)                                    // back top rail only, so the front stays open at cart height
 for(let i=0;i<3;i++)f.part('box',-L/2+.03+(i+.5)*(L-.06)/3,1.25,.46,.03,.03,.8,GOLD)   // short cross rails
 // bay name plates on the counter front
 for(const [u,name,bg,fg] of [[BAY[0],'Glass Grove','#efe3c8','#7a5a1c'],[BAY[1],'Virelight','#0b2f33','#ffd98a'],[BAY[2],'Calyx Prisms','#2a1540','#ffd98a']])
  sign(name,...f.at(u,.5,.912),1.1,.24,bg,f.ry,fg)

 // ---- Bay A: Glass Grove light tree (#111) ------------------------------------------------------------------------
 // Gold stem, gold branches and crystal leaves that glow (lit). The tree stands on the case top, as in the image, with the
 // wooden parts tray inside the case below. About 1.0 m tall, 1.8x the real light tree so it reads at cart height.
 {
  const u0=BAY[0],H0=1.27
  f.part('box',u0,H0-.01,.46,.7,.03,.7,CREAM)                                 // pad closing the case top under the tree
  f.part('post',u0,H0+.025,.46,.46,.04,.46,GOLD)                              // gold foot
  f.part('post',u0,H0+.06,.46,.32,.035,.32,GOLD2)
  const at=(du,hh)=>f.at(u0+du,H0+.07+hh,.46)
  const br=(a,b,r=.014)=>beam(at(...a),at(...b),r,GOLD)
  br([0,0],[0,.36],.022)                                                      // stem
  const prim=[[-.36,.66],[.38,.64],[-.17,.86],[.2,.9],[-.02,.98],[-.5,.5],[.52,.48]]
  for(const p of prim)br([0,.34],p)
  const leaves=[]
  for(const [pu,ph] of prim){
   const n=pu===-.02?3:2
   for(let k=0;k<=n;k++){
    const a=(k/n-.5)*2.1+(pu<-.1?-.5:pu>.1?.5:0)                              // leaf angles off vertical
    const lu=pu+sin(a)*.13,lh=ph+cos(a)*.13
    br([pu,ph],[lu*.8+pu*.2,lh*.8+ph*.2],.008)
    leaves.push([lu,lh,a])
   }
  }
  leaves.forEach(([lu,lh,a],i)=>{
   const [X,Y,Z]=at(lu,lh)
   const [x,y,z]=[X,Y,Z]
   put('seed',x,y,z,.05,.14,.05,i%4===1?WARM:ICE,qy(f.ry).multiply(qz(-a)),0,0,true)
  })
  put('seed',...at(-.02,1.1),.07,.17,.07,'#ffffff',qy(f.ry),0,0,true)             // tall crown crystal
  // parts tray inside the case: oak tray with twelve leaf crystals, three gold branch pieces and the foot disc
  const tu=u0-.05,tv=.46
  f.part('box',tu,DECK+.03,tv,.72,.05,.48,OAK)
  f.part('box',tu,DECK+.058,tv,.66,.012,.42,OAK2)
  for(let r=0;r<3;r++)for(let c=0;c<4;c++)f.part('seed',tu-.27+c*.1,DECK+.085,tv+.12-r*.1,.05,.025,.075,ICE,0,0,true)
  for(let k=0;k<3;k++)f.part('post',tu+.2+k*.045,DECK+.09,tv-.04,.014,.13,.014,GOLD,PI/2-.25-k*.08)
  f.part('post',tu+.22,DECK+.09,tv-.15,.14,.02,.14,GOLD)
 }

 // ---- Bay B: Virelight brooch with its glow (#146) --------------------------------------------------------------
 // Round brooch: gold knurled rim, black lacquer face, a ring of 16 lit teal beads round a lit teal moonstone, and 18 fine gold
 // circuit spokes ending in beads. A gold triangle sits at the foot of the rim and a small gold loop at the side. It lies on dark
 // teal velvet in a gold tray tilted toward the shopper, with a lit teal pool under it. About 0.5 m across, 4x the real brooch.
 {
  const u0=BAY[1],pl=f.plane(u0,DECK+.23,.46,-.85),p=pl.p
  p('box',0,0,0,.82,.6,.03,GOLD)                                              // gold tray
  p('box',0,0,.018,.76,.54,.02,'#0b4a4a')                                      // dark teal velvet
  p('post',0,0,.032,.68,.008,.68,'#0f8f88',0,true,PI/2)                        // lit teal pool: the glow outside the rim
  p('post',0,0,.05,.52,.06,.52,GOLD,0,false,PI/2)                               // knurled gold rim
  for(let k=0;k<36;k++){const a=k*PI/18;p('box',.26*cos(a),.26*sin(a),.05,.035,.012,.04,GOLD2,a)}   // knurl teeth
  p('post',0,0,.062,.43,.05,.43,'#0b0d12',0,false,PI/2)                         // black lacquer face
  p('seed',0,0,.095,.09,.09,.05,'#3fffe6',0,true)                               // moonstone, lit
  p('seed',0,0,.08,.125,.125,.03,'#0f8f88',0,true)
  for(let k=0;k<16;k++){const a=k*PI/8;p('seed',.1*cos(a),.1*sin(a),.09,.022,.022,.015,'#5dfff0',0,true)}   // lit bead ring
  for(let k=0;k<18;k++){
   const a=k*PI/9+.1,r=.16
   p('box',r*cos(a),r*sin(a),.09,.075,.006,.006,GOLD,a)
   p('seed',.2*cos(a),.2*sin(a),.09,.016,.016,.012,GOLD)                  // spoke end bead
  }
  p('tri',0,-.285,.065,.06,.06,.02,GOLD,PI)                                   // gold triangle at the foot of the rim
  p('band',.29,-.2,.055,.07,.07,.05,GOLD,0,false,0)                           // side loop
 }

 // ---- Bay C: Calyx Crystal Cradle with the Dawn, Tide and Dusk Prisms ------------------------------------------------
 // After the cradle display (studies/astra/production/store/cradle.webp): a plum plinth with gold trim, cream cartons with a
 // window onto a faceted egg crystal, one colour per carton: Dawn amber, Tide teal, Dusk violet. Two rows, the back one on a step.
 {
  const u0=BAY[2],CRY=[['Dawn','#ff9a3c'],['Tide','#2fd1c4'],['Dusk','#9a5cf0']]
  f.part('box',u0,DECK+.04,.46,1.4,.07,.74,PLUM2)
  f.part('box',u0,DECK+.078,.46,1.42,.015,.76,GOLD)
  f.part('box',u0,DECK+.11,.28,1.34,.05,.34,PLUM)                             // step for the back row
  CRY.forEach(([name,col],i)=>{
   const u=u0-.46+i*.46
   for(const [v,h0,sc] of [[.62,DECK+.085,1],[.27,DECK+.16,.9]]){
    const w=.38*sc,hh=.5*sc,d=.3*sc,cy=h0+hh/2
    f.part('box',u,cy,v,w,hh,d,CREAM)
    f.part('box',u,cy+.02*sc,v+d/2+.002,w-.1*sc,hh-.2*sc,.012,'#26194a')      // window
    f.part('box',u,h0+.05*sc,v+d/2+.004,w-.1*sc,.04*sc,.012,GOLD)             // gold label band
    f.part('box',u,h0+.12*sc,v+d/2+.015,.2*sc,.06*sc,.12*sc,'#e8ddc4')        // small white base
    f.part('stone',u,h0+.27*sc,v+d/2+.015,.18*sc,.24*sc,.12*sc,col)           // faceted egg crystal in the window
    f.part('seed',u,h0+.3*sc,v+d/2+.08*sc,.03*sc,.03*sc,.02*sc,'#ffffff',0,0,true)   // one lit facet glint
   }
   sign(name,...f.at(u,DECK+.045,.835),.34,.07,'#2a1540',f.ry,'#ffd98a')
  })
 }
}

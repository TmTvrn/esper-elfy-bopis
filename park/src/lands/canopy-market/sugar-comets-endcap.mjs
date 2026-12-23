// Art Room (#45) seat: art-candy. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Presentation only: nothing here touches the schedule, stock.json or the stock IDs.
//
// Sugar Comets (Products #403, Image pass #45 C4, Steven: "Sugar Comets is cool", KEEP). The earlier A4 proof was put on hold
// (it recalled a detergent-pod brand) and nothing from it remains: no name, no packaging, no blue-and-amber gel tiles. The endcap keeps its
// place and footprint and is rebuilt from the C4 r2 master (c4-products-403-sugar-comets-r2.png, on the review branch astra/art-room-45-proofs):
// thin pulled-sugar comets with a faceted raspberry head and a long twisted tail streaked raspberry, gold and cream, some in clear twist
// wrappers, one snapped in two with hard facets and splinters. The carton face is Local Astra's native 4K straight-on face
// (products-403-sugar-comets-face-nb3-4k-r1.jpg on codex/art-room-45-nb3, 5120 x 3200), cropped to the box face (the slightly dark left edge is gone) and
// downscaled to logos/sugar-comets-face.png (512 x 334 px, 256-colour PNG, natural 1.533 aspect). The printed sweets in its comet-shaped window are
// CUT OUT of the alpha and the wrapped comets are modelled behind it, so nothing is printed twice. The face is the backing panel and the retail cartons'
// face (the small cartons get a lit amber window with two flat streaks). All packaged
// food lives in Pantry Row (art-products.mjs).
//
//   Candy endcap: x -26.45..-25.45, z 15.95..16.55 (level 1, floor y 6.08), faces north into the through lane. It is a shelf
//   extension of the cookie, mint and pantry bay, flush with the bay's west end (bay x -25.4..-21.8), so Quantum Cookies
//   (case at x -25.0..-24.3) are next door and the snack and jam gondola (x -24.4..-22.4) is across the back. It has the bay's depth
//   (0.6 m), so the lane stays 1.85 m at x -26.05 (z 16.55..18.4 to the Spark Twist plinth) and the 1.6 m shopping aisle
//   (z 13.2..14.8) is untouched. West of the Chromabyte platform (x -25.95) is a dead-end pocket against the lift riser
//   (x -26.6), so nothing walks through the spot.
//     The unit is 1.1 m high (the bay is 1.42 m) so the hero pieces sit at cart eye height (1.03 m).
//     bottom shelf  crimson-and-gold striped paper tray heaped with wrapped comets
//     middle shelf  four retail cartons with the Sugar Comets face and an amber lit window
//     upper shelf   six loose comets lying on a cream stand
//     top           the carton face as the backing panel with wrapped comets modelled in its window; in front a snapped comet on gold parchment
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import cartonArt from '../../../assets/logos/sugar-comets-face.png?inline'
import {requestRedraw} from '../../core/redraw.mjs'

const PI=Math.PI, NORTH=-PI/2, W=-PI/2
const Y1=ctx.D.levels['1']+.08
const PLUM='#9b4964', TEAL='#36ae97', DARK='#3a2230', PAPER='#fff2d8', GOLDP='#e8c66a'
const CRIM='#7a1230', RASP='#d9283c', ROSE='#e0457b', GOLD='#ffb02e', CREAM='#fff0c8', ICE='#eaf7ff'
const CARTON_ASPECT=512/334                                  // the face art, natural aspect
// the printed window of the face (comet-shaped cut-out in the art's alpha), as fractions of the face: x 0.0385..0.965, y 0.332..0.973
const WIN={x0:.0385,x1:.965,y0:.3324,y1:.9732}

const loader=new T.TextureLoader(), textures=new Map()
function texture(url){                                      // decoding is asynchronous: ask the viewer for another frame on arrival
 if(!textures.has(url)){
  const t=loader.load(url,requestRedraw)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.set(url,t)
 }
 return textures.get(url)
}

// A frame places geometry authored around a local origin (front faces -x, back +x, lz across; viewer's left is +lz when the
// unit faces north) at plan (nx, nz) turned phi radians anticlockwise seen from above.
function frame(nx,nz,phi){
 const c=cos(phi), s=sin(phi), qY=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),phi)
 const P=(lx,lz)=>[nx+lx*c-lz*s, nz+lx*s+lz*c]
 const put=(kind,x,y,z,w,h,d,col,rx=0,ry=0,rz=0,lit=false)=>{
  const [X,Z]=P(x,z)
  const ql=rx?.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))
  ctx.put(kind,X,y,Z,w,h,d,col,qY.clone().multiply(ql),0,0,lit)
 }
 const box=(x,y,z,w,h,d,col,rx,ry,rz,lit)=>put('box',x,y,z,w,h,d,col,rx,ry,rz,lit)
 const sign=(str,x,y,z,w,h,col,angle,fg)=>{const [X,Z]=P(x,z);ctx.sign(str,X,y,Z,w,h,col,angle+phi,fg)}
 const beam=(a,b,r,col,lit=false)=>{const [x1,z1]=P(a[0],a[2]),[x2,z2]=P(b[0],b[2]);ctx.beam([x1,a[1],z1],[x2,b[1],z2],r,col,lit)}
 // the carton art, a flat plane on the front (natural aspect: pass the width, the height follows)
 const face=(x,y,z,w)=>{
  const [X,Z]=P(x,z), o=new T.Mesh(new T.PlaneGeometry(w,w/CARTON_ASPECT),new T.MeshBasicMaterial({map:texture(cartonArt),transparent:true,alphaTest:.5}))
  o.position.copy(V(X,y,Z));o.rotation.y=W+phi;ctx.groups.details1.add(o)
 }
 return {put,box,sign,face,beam}
}

// ---- comets --------------------------------------------------------------------------------------------------------
// plan direction (local lx, y, lz) -> the quaternion that turns a +Y cone apex that way
const UP=new T.Vector3(0,1,0)
const aim=(dx,dy,dz)=>new T.Quaternion().setFromUnitVectors(UP,new T.Vector3(dx,dy,-dz).normalize())
const unit=(dx,dy,dz)=>{const l=Math.hypot(dx,dy,dz);return [dx/l,dy/l,dz/l]}
// a sugar comet: faceted raspberry head at (x, y, z), tail running len metres along (dx, dy, dz) with gold and cream streaks.
// wrapped: a clear twist wrapper flared at each end.
function comet(F,x,y,z,dir,len,r,wrapped=false,head=RASP,lit=false){
 const {put}=F, [dx,dy,dz]=unit(...dir), q=aim(dx,dy,dz)
 const at=(t,oy=0)=>[x+dx*t,y+dy*t+oy,z+dz*t]
 put('stone',x,y,z,r*1.05,r*.95,r*1.05,head,0,0,0,lit)                                           // faceted head
 put('stone',x,y+r*.35,z,r*.55,r*.45,r*.55,'#ff8a96',0,0,0,true)                       // a bright facet catching the light
 let p=at(len*.42);put('spire',p[0],p[1],p[2],r*.85,len*.84,r*.85,RASP,q,0,0,lit)               // the tail, tapering to a point
 p=at(len*.4,-r*.42);put('spire',p[0]-r*.12,p[1],p[2],r*.5,len*.78,r*.5,GOLD,q,0,0,lit)               // gold streak
 p=at(len*.38,r*.38);put('spire',p[0]-r*.2,p[1],p[2],r*.36,len*.7,r*.36,CREAM,q,0,0,lit)             // cream streak
 if(wrapped){
  p=at(-r*1.8);put('spire',p[0],p[1],p[2],r*.9,r*1.4,r*.9,ICE,q,0,0,true)            // clear twist at the head end
  p=at(len*.95);put('spire',p[0],p[1],p[2],r*.55,r*1.0,r*.55,ICE,aim(-dx,-dy,-dz),0,0,true) // and at the tail tip
 }
}
// a four-point gold sugar sparkle facing the front
function spark(F,x,y,z,s){
 const {box,put}=F
 box(x,y,z,.004,s,.004,'#ffd25a',0,0,0,true); box(x,y,z,.004,.004,s,'#ffd25a',0,0,0,true)
 put('seed',x,y,z,.006,.006,.006,'#fff6d8',0,0,0,true)
}
// the snapped comet from the master, lying on the shelf along lz: head to the viewer's left, a gap of hard facets with pulled-sugar threads
function snapped(F,x,y,z,k=1){
 const {put,beam}=F, r=.062*k
 const q=aim(0,0,-1)
 put('stone',x,y+r*.9,z+.33*k,r*1.05,r*.95,r*1.05,RASP)                              // head
 put('stone',x,y+r*1.3,z+.33*k,r*.55,r*.4,r*.55,'#ff8a96',0,0,0,true)
 put('flute',x,y+r*.9,z+.2*k,r*.82,.3*k,r*.82,RASP,q)                                  // left half, narrowing to the break
 put('flute',x-r*.1,y+r*.55,z+.2*k,r*.5,.27*k,r*.5,GOLD,q)
 put('flute',x-r*.12,y+r*1.2,z+.2*k,r*.35,.24*k,r*.35,CREAM,q)
 // right half: the tail from the break to a lifted point
 put('flute',x,y+r*.82,z-.115*k,r*.7,.14*k,r*.7,RASP,aim(0,0,1))
 const t=aim(0,.12,-1)
 put('spire',x,y+r*.84,z-.26*k,r*.7,.3*k,r*.7,RASP,t)
 put('spire',x-r*.1,y+r*.55,z-.26*k,r*.42,.27*k,r*.42,GOLD,t)
 put('spire',x-r*.12,y+r*1.1,z-.26*k,r*.3,.24*k,r*.3,CREAM,t)
 put('spire',x,y+r*1.1,z-.43*k,r*.18,.08*k,r*.18,GOLD,aim(0,.7,-1))                    // the lifted tip
 // snapped faces: jagged cream and gold facets
 for(const [dz,dy,c,s] of [[.018,.9,CREAM,.4],[.02,.55,GOLD,.34],[.016,1.2,'#ffe2a0',.3],[.024,.8,CREAM,.26]])put('stone',x,y+r*dy,z+dz*k,r*s,r*s*1.3,r*s,c,0,0,0,true)
 for(const [dz,dy,c,s] of [[-.032,.85,CREAM,.36],[-.03,.55,GOLD,.3],[-.04,1.15,'#ffe2a0',.28]])put('stone',x,y+r*dy,z+dz*k,r*s,r*s*1.3,r*s,c,0,0,0,true)
 for(const dy of [.6,.85,1.1])beam([x,y+r*dy,z+.03*k],[x,y+r*dy*.97,z-.03*k],.0025,'#fff6e0',true)    // pulled-sugar threads across the gap
 for(const [dx2,dz,c] of [[-.05,.0,RASP],[.04,.03,GOLD],[-.02,-.07,CREAM],[.06,-.04,'#ff8a96'],[-.07,.06,GOLD],[.02,.08,RASP]])
  put('tri',x+dx2*k,y+.008,z+dz*k,.014,.012,.012,c,0,dx2*40,0)                         // splinters on the parchment
}

// ---- the candy endcap ----------------------------------------------------------------------------------------------
function endcap(F,B){
 const {box,put,sign,face}=F
 const L=1.0, D=.6, TOP=1.1, S=[.3,.57,.84]                                          // top slab at 1.1 m so cart eye (1.03 m) sees the hero pieces
 box(0,B+.15,0,D,.3,L,PLUM)
 box(D/2-.03,B+(TOP-.03)/2,0,.06,TOP-.03,L,DARK)
 for(const s of [-1,1])box(0,B+(TOP-.03)/2,s*(L/2-.025),D,TOP-.03,.05,PLUM)
 for(const y of S.slice(1))box(-.02,B+y,0,D-.1,.03,L-.1,'#c3ccd6')
 box(0,B+TOP-.025,0,D+.06,.05,L+.06,TEAL)
 box(-.31,B+TOP-.05,0,.01,.014,L-.05,'#ffc766',0,0,0,true)                           // warm lit edge under the top
 box(.235,B+.68,0,.01,.62,L-.12,'#c98a3c',0,0,0,true)                                // glow behind the shelves
 // bottom shelf (seen from above): crimson-and-gold striped paper tray heaped with wrapped comets
 {
  const m=B+S[0]+.015
  box(-.03,m,0,.36,.025,.9,PAPER)
  for(let i=0;i<12;i++)box(-.213,m+.016,.4125-i*.075,.012,.04,.075,i%2?GOLDP:CRIM)    // striped front wall
  box(-.213,m+.04,0,.012,.008,.9,'#fff6e0')
  for(let i=0;i<4;i++)comet(F,-.1,m+.036,.4-i*.22+(i%2?.02:0),[0,.02,-1],.2,.026,true,i%2?RASP:ROSE)
  for(let i=0;i<4;i++)comet(F,.0,m+.07,-.36+i*.22,[0,.02,1],.2,.027,true,i%2?ROSE:RASP)
  for(let i=0;i<3;i++)comet(F,.09,m+.1,.28-i*.25,[.1,.02,-1],.2,.028,true,i%2?RASP:ROSE)
  for(const [z,y] of [[.34,.12],[-.12,.16],[-.38,.12]])spark(F,-.18,m+y,z,.04)
 }
  // middle shelf: four retail cartons wearing the face art; the cut-out window shows a lit amber back with two flat streaks
 for(const z of [-.345,-.115,.115,.345]){
  const y=B+S[1]+.015, fw=.186, fh=fw/CARTON_ASPECT, yc=y+.07, wz=(WIN.x1-WIN.x0)*fw, wh=(WIN.y1-WIN.y0)*fh
  const cz=z+(.5-(WIN.x0+WIN.x1)/2)*fw, cy=yc+(.5-(WIN.y0+WIN.y1)/2)*fh
  box(.0,yc,z,.06,.14,.19,CRIM)
  box(-.0306,cy,cz,.002,wh*.9,wz*.9,'#b4601c',0,0,0,true)
  box(-.0312,cy-.004,cz,.002,.007,wz*.6,RASP,.3,0,0,true); box(-.0312,cy+.012,cz+.01,.002,.005,wz*.5,GOLD,.3,0,0,true)
  face(-.0325,yc,z,fw)
 }
 sign('Wrapped comets',-.31,B+S[1]-.03,0,.86,.05,CRIM,W,'#ffd27a')
 // upper shelf: six loose comets lying in two rows on a cream stand, heads alternating, tails trailing
 {
  const u=B+S[2]+.015
  box(.0,u+.04,0,.2,.08,.84,PAPER); box(-.102,u+.015,0,.006,.025,.84,GOLDP)
  for(let i=0;i<3;i++){
   comet(F,-.07,u+.115,.36-i*.27+(i%2?.0:.03),[0,.12,-1],.24,.034,false,i%2?ROSE:RASP)
   comet(F,.03,u+.13,-.36+i*.27-(i%2?.0:.03),[0,.12,1],.24,.034,false,i%2?RASP:ROSE)
  }
 }
 sign('Sugar Comets',-.31,B+S[2]-.03,0,.86,.05,CRIM,W,'#ffd27a')
 // top: the carton face as the backing panel (natural aspect) with the wrapped comets modelled in its window, a snapped comet on gold parchment in front
 const T0=B+TOP, PW=.96, PH=.55, FW=.84, HF=FW/CARTON_ASPECT, yc=T0+PH/2
 for(const s of [-1,1])box(.2,yc,s*(FW/2+.03),.12,PH,.06,CRIM)                           // margins beside the face
 box(.2,T0+PH+.012,0,.13,.024,PW+.03,DARK)
 box(.145,yc,PW/2+.002,.12,PH,.006,DARK);box(.145,yc,-PW/2-.002,.12,PH,.006,DARK)
 box(.25,yc,0,.03,PH,FW,'#4a1008')                                                       // back wall of the window well
 const wz=(WIN.x1-WIN.x0)*FW, wh=(WIN.y1-WIN.y0)*HF
 box(.232,yc+(.5-(WIN.y0+WIN.y1)/2)*HF,(.5-(WIN.x0+WIN.x1)/2)*FW,.004,wh,wz,'#a85418',0,0,0,true)   // warm glow behind the sweets
 face(.137,yc,0,FW)
 // wrapped comets lying in the window: [head, tail] in the 1280 x 800 reference of the master (face crop x 74..1216, y 32..778)
 const win=(xs,ys)=>[(.5-(xs-74)/1142)*FW, yc+(.5-(ys-32)/746)*HF]
 ;[[[262,690],[690,598],.04,.185,RASP],[[520,432],[940,372],.038,.17,ROSE],[[792,488],[1090,488],.034,.2,RASP],[[400,566],[640,530],.03,.2,ROSE]].forEach(([h,t,r,x,hc])=>{
  const [hz,hy]=win(...h),[tz,ty]=win(...t)
  comet(F,x,hy,hz,[0,ty-hy,tz-hz],Math.hypot(ty-hy,tz-hz),r,true,hc,true)    // lit: the window is a warm well
 })
 box(-.06,T0+.02,0,.42,.04,.84,'#f1d9a0')
 snapped(F,-.08,T0+.04,.0,1.0)
 for(const [z,y] of [[.42,.08],[-.42,.1],[.34,.3]])spark(F,-.16,T0+y,z,.05)
}

export default function buildSugarComets(){
 ctx.group('details1')
 endcap(frame(-25.95,16.25,NORTH),Y1)
 amenities()
}

// ---- Longest guest walk, level 0 (C22 / #47): north-east corner (39.2, 81.2) round the west side of the spring to the Star Post checkout
// (-34.8, 0.8), 119.9 m on verify.py's 25 cm grid. Before this pass the walk had no guest bin, recycling, drinking water or extinguisher.
// Four small wall posts and one east-wall extinguisher fill the measured gaps. Each stands on a solid wall face, 0.45 m deep at most and at
// least 3 m clear of the walking lane, and none sits on a lift door. Presentation only: no plan.py solid, so verify.py is unchanged.
//   post  wall face                                  centre (x, z)       faces   route m   contents
//   A     R3 west screen, west face x 15.0           (15.0, 63.0)        west     37       bins, water, extinguisher, first-aid kit
//   B     PL-N1 east end, x 3.4                      (3.4, 50.3)         east     49       bins, water, extinguisher
//   C     PL-W1 north end, z 31.4                    (-22.4, 31.4)       north    80       bins, water, extinguisher, first-aid kit
//   D     MEP0 riser east face, x -26.6              (-26.6, 14.5)       east     102      bins, water, extinguisher, first-aid kit
//   E     east shell wall, x 39.85                   (39.85, 69.5)       west     9        extinguisher (between the R3 and R2 runs)
function amenities(){
 const {box,put,sign}=ctx
 ctx.group('amen0')
 const DIR={S:[0,-1],N:[0,1],E:[1,0],W:[-1,0]}, ANG={S:0,N:PI,E:PI/2,W:-PI/2}
 const SLATE='#3a3452',AMBER='#f2b53a',GREEN='#2f9e63',MINT='#bff0a0',CREAM='#f3e8cc',STEEL='#cfd6de',BLUE='#2b78c8',RED='#d63a2f',DARK='#16121f',KIT='#1f8a5a'
 function post(wx,wz,face,t0,parts){
  const [nx,nz]=DIR[face], tx=-nz, tz=nx, ns=nx!==0
  // a: along the wall, b: out from the wall, t: offset along the wall, d: offset out from the wall (box centre), y: height of the centre
  const bx=(t,d,y,a,b,h,c,lit=false)=>{
   const cx=wx+tx*(t0+t)+nx*d, cz=wz+tz*(t0+t)+nz*d
   box(cx,y,cz,ns?b:a,h,ns?a:b,c,0,0,0,lit)
  }
  const plate=(txt,t,y,w,h,bg,fg)=>sign(txt,wx+tx*(t0+t)+nx*.012,y,wz+tz*(t0+t)+nz*.012,w,h,bg,ANG[face],fg)
  if(parts.includes('bins')){
   // general waste: slate body, amber lid, flat slot. Recycling: green body, mint lid, diamond opening.
   bx(-.9,.25,.45,.5,.42,.9,SLATE);bx(-.9,.25,.93,.54,.46,.07,AMBER);bx(-.9,.47,.7,.34,.03,.1,DARK)
   bx(-.4,.25,.45,.5,.42,.9,GREEN);bx(-.4,.25,.93,.54,.46,.07,MINT)
   const cx=wx+tx*(t0-.4)+nx*.47,cz=wz+tz*(t0-.4)+nz*.47
   put('box',cx,.7,cz,.17,.17,.17,DARK,ns?.785:0,0,ns?0:.785)
   plate('Bins',-.65,1.28,1.0,.22,SLATE,'#ffdf94')
  }
  if(parts.includes('water')){
   // drinking fountain: cream back plate, steel basin low enough for a seated or child user, spout and a bottle filler above
   bx(.15,.04,.6,.5,.08,1.2,CREAM);bx(.15,.2,.82,.46,.32,.07,STEEL);bx(.15,.2,.78,.3,.2,.07,'#9ba6b3')
   bx(.15,.12,.9,.05,.05,.12,STEEL);bx(.15,.08,1.12,.3,.12,.16,BLUE,true)
   plate('Water',.15,1.5,.8,.2,BLUE,'#ffffff')
  }
  if(parts.includes('ext')){
   if(parts.length===1)bx(.75,.03,1.2,.62,.06,1.5,SLATE)   // lone extinguisher: a slate back plate so it reads on rock or screen
   bx(.75,.1,1.3,.3,.2,.62,RED);bx(.75,.205,1.3,.3,.01,.1,'#ffffff');bx(.75,.205,1.18,.24,.01,.3,'#8f1f18')
   plate('Fire',.75,1.82,.6,.22,RED,'#ffffff')
  }
  if(parts.includes('kit')){
   bx(1.2,.07,1.3,.36,.14,.36,KIT);bx(1.2,.145,1.3,.2,.01,.05,'#ffffff');bx(1.2,.145,1.3,.05,.01,.2,'#ffffff')
   plate('Aid',1.2,1.7,.5,.2,KIT,'#ffffff')
  }
 }
 post(15.0,63.0,'W',0,['bins','water','ext','kit'])
 post(3.4,50.3,'E',0,['bins','water','ext'])
 post(-22.4,31.4,'N',0,['bins','water','ext','kit'])
 post(-26.6,14.5,'E',-.2,['bins','water','ext','kit'])
 post(39.85,69.5,'W',-.75,['ext'])
}

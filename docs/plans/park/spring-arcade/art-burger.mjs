// Art Room (#45) seat: art-burger. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Dripburger (the burger bar; its first name is retired) + Melt House + Jelly Milk in the Sky Canteen (L4, x -35.5..-13.5, z 0..12, floor y 6).
// Layout notes (see coordination/art-room/applied/burger.md):
//   - the layout's solid kitchen block (x -35.5..-22.2, h 1.7) carries the Source Garden on its roof
//   - the L4/W menu wall (x -20.8..-20.2, z 2..10) is the back of the visible kitchen line
//   - counters face east at x -17.55, queue lane x -17.4..-16.3, pickup is the L4/I table, ordering is counters + L4/E kiosk
import * as T from 'three'
import {V,ctx,cos,sin,plant,tau} from './model.mjs'
// Art Room #45 A1: the winking alien girl die-cut sticker from Local Astra's sticker sheet (Products 58), split off as its own runtime copy
// in ./logos/ (alpha cleaned, die-cut edge kept), and the DRIPBURGER wordmark art (C1, Products 58, r2, same cleanup). The sheet's slogan
// stickers are NOT used (see applied/imgA1.md).
import alienArt from './logos/dripburger-alien-wink.png?inline'
import wordmarkArt from './logos/dripburger-wordmark.png?inline'
// Art Room #45 N4: the DRIPBURGER #58 menu photograph (Products 58, NB3 4K 4672 x 3504, 4:3, no lettering in it), runtime copy 512 x 384 (see applied/imgN4.md).
import menuPhoto from './logos/dripburger-menu.png?inline'
// Preview F3: Melt House 9:16 cone print (Products 23-24, 288 x 512 runtime copy of the F3 proof; see applied/prevF3.md).
import meltLogo from './logos/melt-house.png?inline'
import conePrint from './logos/melthouse-cone-print.png?inline'
const Y=6
// ---- palette: Steven's splash page (ink, lime, hot pink, cyan, cream) + #24 Melt House + #18/#20 Jelly Milk ----
const INK='#2a1650',INK2='#150b2e',LIME='#c9f23c',PINK='#ff4fa8',CYAN='#3fe0d8',CREAM='#fbf0d4',ORANGE='#ff9a5a',VIOLET='#7a4bd8',LILAC='#c9a8ff'
const BUN='#f0a23e',BUN2='#d98a2c',PATTY='#4a2f2a',CHEESE='#ffc933',LEAF='#7bdc57',BEET='#e0457b',MUSH='#6b4a3a',STEEL='#aebfc4',STEEL2='#2f3a45'
const BLUE='#2265a5',BROWN='#622d22'
const RED='#c8312a',YEL='#f4b43a',TEAL='#2f8f86',WAFFLE='#d9a55a'
const JPINK='#ff7fb6',JLILAC='#b48ae6',RUBY='#d6203f',FLAN='#e8a03a',JAM='#c8102e',SKIN='#9fb4ff',MINT='#9ff0d8'
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const ANG={e:Math.PI/2,w:-Math.PI/2,n:Math.PI,s:0}
const NRM={e:[1,0],w:[-1,0],n:[0,1],s:[0,-1]}
const RGT={e:[0,1],w:[0,-1],n:[-1,0],s:[1,0]}
export default function build(){
 const {put,box,sign,group,tube,beam}=ctx
 group('burger1')
 // axis-aligned box from ranges: x0..x1, height h0..h1 above the L4 floor, z0..z1
 const B=(x0,x1,h0,h1,z0,z1,c,lit=false)=>box((x0+x1)/2,Y+(h0+h1)/2,(z0+z1)/2,x1-x0,h1-h0,z1-z0,c,0,0,0,lit)
 const S=(kind,x,h,z,w,hh,d,c,lit=false,rx=0,ry=0,rz=0)=>put(kind,x,Y+h,z,w,hh,d,c,rx,ry,rz,lit)
 const rod=(x,z,h0,h1,r=.025,c=INK2)=>beam([x,Y+h0,z],[x,Y+h1,z],r,c)
 // A frame facing f at (x,h,z): local u to the viewer's right, v up, n out of the plate.
 function F(f,x,h,z){
   const nn=NRM[f],rr=RGT[f],ew=f==='e'||f==='w'
   const W=(u,v,n)=>[x+rr[0]*u+nn[0]*n,Y+h+v,z+rr[1]*u+nn[1]*n]
   const tl=t=>(f==='e'||f==='s')?t:-t
   const dim=(wu,wn)=>ew?[wn,wu]:[wu,wn]
   return {
     // plate or shape: sizes are wu (across), wv (up), wn (thick); spheres take radii
     q(kind,u,v,n,wu,wv,wn,c,lit=false,tilt=0){
       const [X,Yy,Z]=W(u,v,n),[dx,dz]=dim(wu,wn)
       put(kind,X,Yy,Z,dx,wv,dz,c,ew?tl(tilt):0,0,ew?0:tl(tilt),lit)
     },
     disc(u,v,n,r,t,c,lit=false){
       const [X,Yy,Z]=W(u,v,n)
       put('post',X,Yy,Z,r,t,r,c,ew?0:Math.PI/2,0,ew?Math.PI/2:0,lit)
     },
     text(str,u,v,n,w,hh,bg=INK,fg=CREAM){const [X,Yy,Z]=W(u,v,n+.012);sign(str,X,Yy,Z,w,hh,bg,ANG[f],fg)},
     W
   }
 }
 // Textured plane for the A1/C1 art: a transparent PNG at its natural aspect (aw : ah, never stretched), hh metres tall, n m off the face. MeshBasic
 // like the art-logos planes, so it reads the same by day and at night.
 const loader=new T.TextureLoader(),texCache=new Map()
 function decal(url,aw,ah,f,x,h,z,hh,n,name){
   if(!texCache.has(url)){
     const t=loader.load(url,()=>globalThis.study?.draw?.());t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;texCache.set(url,t)
   }
   const [X,Yy,Z]=F(f,x,h,z).W(0,0,n)
   const o=new T.Mesh(new T.PlaneGeometry(hh*aw/ah,hh),new T.MeshBasicMaterial({map:texCache.get(url),transparent:true,alphaTest:.02,side:T.FrontSide}))
   o.position.copy(V(X,Yy,Z));o.rotation.y=ANG[f];o.name=name;ctx.groups.burger1.add(o)
 }
 // Die-cut winking alien girl sticker (251 x 256) and the DRIPBURGER torn-paper wordmark (512 x 157).
 const wink=(f,x,h,z,hh,n=.05)=>decal(alienArt,251,256,f,x,h,z,hh,n,'alien-wink-sticker')
 const dripmark=(f,x,h,z,hh,n)=>decal(wordmarkArt,512,157,f,x,h,z,hh,n,'dripburger-wordmark')
 // ---------------------------------------------------------------------------------------------------------
 // Alien girl "Pip": periwinkle skin, two antenna bobbles, jelly topknot, big glossy eyes, rosy cheeks, tongue-out wink.
 // Fronts the Jelly Milk ad only (portrait with cup). The Dripburger stickers are the A1 die-cut art (wink() above).
 function pip(f,x,h,z,r,mode='portrait'){
   const a=F(f,x,h,z)
   const n=0
   // antennae and topknot first so the head overlaps their roots
   for(const s of [-1,1]){
     a.q('box',s*.34*r,.9*r,n,.05*r,.5*r,.04*r,INK,false,-s*.45)
     a.q('seed',s*.5*r,1.12*r,n,.1*r,.1*r,.06*r,s>0?PINK:CYAN,true)
   }
   a.q('seed',0,.98*r,n,.28*r,.2*r,.12*r,JPINK)                          // jelly bun
   a.q('seed',-.06*r,1.04*r,n+.05*r,.08*r,.05*r,.03*r,CREAM)
   a.q('seed',0,0,n,.78*r,.82*r,.12*r,SKIN)                                 // head
   for(const s of [-1,1]){
     a.q('seed',s*.46*r,-.14*r,n+.1*r,.16*r,.1*r,.03*r,'#ff8fb5')           // cheeks
     if(s<0){
       a.q('seed',s*.3*r,.1*r,n+.1*r,.2*r,.27*r,.05*r,INK2)                 // open eye
       a.q('seed',s*.26*r,.2*r,n+.14*r,.06*r,.08*r,.03*r,'#ffffff',true)    // glint
       a.q('seed',s*.34*r,.0*r,n+.14*r,.035*r,.045*r,.03*r,'#ffffff',true)
     }else{
       a.q('box',s*.3*r,.12*r,n+.1*r,.22*r,.05*r,.04*r,INK2,false,-.5)      // winking eye ">"
       a.q('box',s*.3*r,.04*r,n+.1*r,.22*r,.05*r,.04*r,INK2,false,.5)
     }
   }
   a.q('box',0,-.3*r,n+.11*r,.34*r,.05*r,.04*r,INK2)                        // grin
   a.q('seed',.1*r,-.4*r,n+.12*r,.1*r,.12*r,.03*r,PINK)                      // tongue
   if(mode==='portrait'){
     // shoulders, a hoodie-like collar in cream/lilac, and the cup with straw she is sipping
     a.q('seed',0,-1.0*r,0,1.0*r,.55*r,.2*r,LILAC)
     a.q('box',0,-.78*r,.12*r,.5*r,.1*r,.05*r,CREAM)
   }
   return a
 }
 // ---------------------------------------------------------------------------------------------------------
 // Stacked pendant, menu relief and sample on the pickup stand share the same silhouette.
 function burger(x,h,z,r,lamp=false){
   const disk=(y,t,d,c,lit=false)=>S('post',x,h+y*r,z,d*r,t*r,d*r,c,lit)
   disk(.085,.17,1,lamp?'#d8fa1b':BUN,lamp)
   if(lamp){
     // Sculpted toasted bottom-bun bevel & recessed neon-rimmed glowing lamp core
     disk(-.012,.042,.95,'#e59822')
     disk(-.042,.048,.89,BUN2)
     disk(-.068,.032,.82,'#fff7b8',true)
     S('band',x,h-.074*r,z,.84*r,.84*r,r,'#ffec37',true,Math.PI/2)
     S('band',x,h-.056*r,z,.91*r,.91*r,r,'#d88c14',false,Math.PI/2)
     disk(.175,.042,.93,'#4a7d18')
   }
   disk(.23,.11,.89,'#558a20')
   for(let i=0;i<16;i++){
     const a=i*tau/16,w=lamp?.02*(i%2?1:-1):0
     S('box',x+.92*r*cos(a),h+(.31+w)*r,z+.92*r*sin(a),.31*r,.14*r,.44*r,i%2?'#b8ee16':'#d4fc24',false,0,a,0)
     S('tri',x+.995*r*cos(a),h+(.368+w)*r,z+.995*r*sin(a),.42*r,.135*r,.16*r,i%2?'#c4ef24':'#dcf936',false,0,a+Math.PI/2)
   }
   if(lamp)disk(.45,.04,.94,'#9e0e2d')
   disk(.535,.175,.955,'#f11440')
   if(lamp)disk(.625,.032,.93,'#ff476b')
   if(lamp)disk(.668,.055,.91,'#381510')
   disk(.785,.255,.935,'#5a241b')
   if(lamp)disk(.902,.042,.92,'#753124')
   if(lamp)disk(.932,.036,.985,'#d98d06')
   disk(.972,.088,1.005,'#ffbd09')
   for(let i=0;i<4;i++){
     const a=i*tau/4+.16
     if(lamp)S('tri',x+.928*r*cos(a),h+.952*r,z+.928*r*sin(a),.90*r,.27*r,.14*r,'#d98d06',false,0,a+Math.PI/2,Math.PI)
     S('tri',x+.952*r*cos(a),h+.964*r,z+.952*r*sin(a),.88*r,lamp?.255*r:.20*r,.15*r,'#ffce0b',false,0,a+Math.PI/2,Math.PI)
   }
   if(lamp){
     // Secondary molten cheddar drips between the four corner folds
     for(let i=0;i<4;i++){
       const a=(i+.5)*tau/4+.16
       S('tri',x+.948*r*cos(a),h+.962*r,z+.948*r*sin(a),.46*r,.165*r,.13*r,'#ffc714',false,0,a+Math.PI/2,Math.PI)
     }
   }
   disk(1.088,.11,.965,'#b34a16')
   if(lamp)disk(1.158,.062,.99,'#dc6c19')
   S('dome',x,h+1.17*r,z,r,.5*r,r,'#ff8b24')
   if(lamp)S('dome',x,h+1.43*r,z,.68*r,.248*r,.68*r,'#ffa338')
   for(let i=0;i<10;i++){
     const a=i*tau/10,d=i%2?.73:.88
     S('box',x+d*r*cos(a),h+(1.17+.5*Math.sqrt(1-d*d))*r,z+d*r*sin(a),.105*r,.036*r,.067*r,'#ffde79',false,0,a,-.72)
   }
   if(lamp){
     // Inner toasted sesame seed ring across the upper dome crown
     for(let i=0;i<6;i++){
       const a=i*tau/6+.31,d=.44
       S('box',x+d*r*cos(a),h+(1.17+.5*Math.sqrt(1-d*d))*r,z+d*r*sin(a),.095*r,.032*r,.06*r,'#ffe696',false,0,a,-.42)
     }
   }
 }
 const CHERRY='#e21740',PLUM='#381136',SOUR='#d4f518'
 // Capsule ends with a broad flat front.
 function slab(x,z0,z1,y,t,d,c){
   B(x-d/2,x+d/2,y,y+t,z0+d/2,z1-d/2,c)
   for(const z of [z0+d/2,z1-d/2])S('post',x,y+t/2,z,d/2,t-.002,d/2,c)
 }
 // =========================================================================================================
 // 1. THE KITCHEN LINE (against the east face of the L4/W wall, x -20.2). Open to the guests, over the counter.
 // =========================================================================================================
 {
  // splash-back of the wall, ticket rail, back-bar
  B(-20.2,-20.15,1.25,2.1,5.9,10.3,STEEL)
  B(-20.2,-20.1,.0,2.1,10.0,10.3,INK)                         // wall extension to the counter end
  B(-20.15,-20.0,1.9,1.96,6.0,10.2,ORANGE,true)              // lit ticket rail
  for(let i=0;i<9;i++)B(-20.0,-19.96,1.6,1.9,6.2+i*.44,6.2+i*.44+.26,i%2?CREAM:'#ffe6f0')   // order tickets
  // griddle with eight patties
  B(-20.15,-19.5,0,.86,5.95,7.4,STEEL);B(-20.15,-19.5,.86,.92,5.95,7.4,STEEL2)
  for(let i=0;i<8;i++)S('post',-19.95+.28*(i%2),.97,6.25+.34*Math.floor(i/2),.1,.05,.1,PATTY)
  B(-19.5,-19.45,.2,.6,6.1,7.2,ORANGE,true)                 // flame glow through the cabinet front
  // fryer pair with twisted fries baskets
  for(const z of [7.55,8.1]){
    B(-20.15,-19.55,0,.9,z,z+.48,STEEL)
    B(-20.1,-19.6,.9,.93,z+.04,z+.44,'#ff8a2b',true)
    B(-19.95,-19.75,.95,1.0,z+.1,z+.38,STEEL2)
    for(let i=0;i<4;i++)S('stone',-19.85,1.05,z+.12+i*.07,.09,.05,.04,'#ffd052',false,0,i,0)
  }
  // assembly table with ingredient tubs
  B(-20.15,-19.5,0,.9,8.75,10.0,STEEL);B(-20.15,-19.5,.9,.93,8.75,10.0,CREAM)
  ;[LEAF,BEET,MUSH,'#f4b858','#ff9a8c'].forEach((c,i)=>{B(-20.0,-19.65,.93,1.05,8.82+i*.23,8.82+i*.23+.19,c)})
  // Juice shelf beside the pickup window. Each fruit has a tiny leaf.
  B(-20.16,-20.09,1.12,2.18,5.96,8.08,'#8f7b9e')                         // soft mauve back panel behind juice shelf
  B(-20.08,-19.44,1.385,1.42,5.94,8.02,'#4a2854')                        // baked under-shelf shadow strip
  B(-20.08,-19.4,1.42,1.49,5.91,8.03,CREAM)
  for(const z of [6.05,7.92])B(-20.06,-19.48,1.26,1.42,z-.02,z+.02,STEEL2)
  for(let i=0;i<4;i++){
    const z=6.2+.47*i,c=[JPINK,LILAC,'#ffdc69',LIME][i]
    B(-19.92,-19.48,1.49,1.83,z-.2,z+.2,c)
    S('tri',-19.7,1.83,z,.44,.1,.4,c)
    B(-19.72,-19.68,1.92,1.95,z-.2,z+.2,c)
    S('round',-19.473,1.65,z,.016,.095,.086,[RUBY,VIOLET,ORANGE,JAM][i])
    S('stone',-19.466,1.75,z+.03,.02,.034,.066,TEAL,false,.5)
  }
  // Dark-plum architectural pass pilasters & recessed pass-through window frame behind the cyclops
  for(const [z0,z1] of [[5.80,5.98],[10.18,10.36]]){
    B(-19.92,-18.96,1.12,2.22,z0,z1,PLUM)
    B(-19.04,-18.94,1.12,2.22,z0+.025,z1-.025,'#57265e')
  }
  B(-19.34,-19.22,1.12,2.17,8.08,8.18,'#421d47')                         // pass window left jamb
  B(-19.34,-19.22,1.12,2.17,9.98,10.08,'#421d47')                        // pass window right jamb
  B(-19.34,-19.22,2.07,2.17,8.08,10.08,'#421d47')                        // pass window lintel
  B(-19.26,-19.20,1.12,2.09,8.16,8.20,'#d4cde0')                         // crisp inner window trim
  B(-19.26,-19.20,1.12,2.09,9.96,10.00,'#d4cde0')
  B(-19.26,-19.20,2.05,2.09,8.16,10.00,'#d4cde0')
  // Apron and antennae of the little cyclops in the pass.
  const a=F('e',-18.95,1.55,8.69)
  a.q('round',0,-.34,0,.22,.26,.16,PINK)
  a.q('box',0,-.33,.135,.27,.27,.05,CREAM)
  a.q('round',0,.04,0,.236,.19,.21,CYAN)
  a.q('round',0,.04,.175,.112,.116,.065,CREAM)
  a.q('round',.01,.04,.223,.084,.089,.04,INK2)
  a.q('round',-.016,.075,.26,.022,.022,.012,CREAM,true)
  for(const d of [-1,1]){
    beam(a.W(.08*d,.17,0),a.W(.16*d,.33,0),.019,CYAN)
    a.q('round',.16*d,.33,0,.058,.058,.058,PINK)
    a.q('round',.21*d,-.32,0,.08,.14,.08,CREAM,false,d*.36)
  }
  // hood: stepped brushed-steel & plum cornice, warm under-hood lights in brass bezels, flue to ceiling
  B(-20.2,-18.98,2.26,2.70,5.84,10.34,'#8c879f')
  B(-20.2,-19.04,2.70,2.77,5.90,10.28,'#574e70')                         // chamfered upper hood crown
  B(-19.05,-18.95,2.65,2.705,5.84,10.34,'#d2dae3')                       // brushed chrome top fascia rail
  B(-19.04,-18.95,2.26,2.30,5.84,10.34,'#5d5575')                        // lower hood shadow bevel
  B(-19.55,-18.92,2.19,2.27,5.82,10.36,CREAM)
  B(-18.93,-18.905,2.212,2.242,5.82,10.36,'#dbe5eb')                     // chrome front lip bead
  B(-19.95,-18.96,2.166,2.192,5.92,10.26,'#3a193e')                      // dark recessed under-hood baffle
  for(const z of [6.55,7.95,9.35]){
    B(-19.50,-19.04,2.158,2.174,z-.34,z+.34,'#d4a259')                   // brass trim bezel around each light
    B(-19.45,-19.08,2.152,2.168,z-.3,z+.3,'#fff19c',true)
  }
  B(-20.2,-19.45,2.7,4.8,7.4,8.6,STEEL)
  B(-20.2,-19.45,4.3,4.4,7.4,8.6,LIME,true)
 }
 // =========================================================================================================
 // 2. THE COUNTERS, side by side (south to north): Jelly Milk, Melt House, Dripburger. Faces east, x -18.45..-17.55.
 // =========================================================================================================
 // ---- Dripburger counter z 5.7..10.3 ---------------------------------------------------------------------
 {
  slab(-18,5.60,10.40,0,.007,1.08,'#36152f')                             // painted floor contact shadow
  slab(-18,5.72,10.28,0,.123,.78,PLUM)
  slab(-18,5.70,10.30,.007,.032,.81,INK2)                                // recessed plinth shadow toe-kick
  B(-17.61,-17.592,.042,.082,6.04,9.96,'#877696')                        // brushed steel kickplate rail
  slab(-18,5.71,10.29,.104,.022,.86,'#5c0820')                           // body-to-plinth overhang shadow reveal
  slab(-18,5.7,10.3,.12,.87,.92,CHERRY)
  slab(-17.98,5.63,10.37,.99,.13,1.13,CREAM)
  slab(-17.98,5.622,10.378,1.046,.024,1.146,'#dce6eb')                   // sculpted chrome counter bullnose
  slab(-17.98,5.626,10.374,1.028,.018,1.140,'#8d9ca6')                   // lower chrome shadow bevel
  // Recessed checkerboard skirt with molded plum frame & top catchlight
  B(-17.555,-17.522,.118,.134,5.99,10.01,PLUM)
  B(-17.555,-17.522,.414,.440,5.99,10.01,PLUM)
  B(-17.532,-17.518,.436,.448,5.99,10.01,'#d8c8de')
  for(const [z0,z1] of [[5.99,6.022],[9.978,10.01]])B(-17.555,-17.522,.118,.440,z0,z1,PLUM)
  for(let i=0;i<22;i++)for(let j=0;j<2;j++)B(-17.56,-17.53,.13+j*.143,.273+j*.143,6.02+i*.18,6.2+i*.18,(i+j)%2?SOUR:VIOLET)
  B(-17.55,-17.524,.945,.99,5.98,10.02,'#690822')                        // deep shadow cove behind lime zig-zag
  for(let i=0;i<8;i++){
    const z=6.25+i*.5
    for(const [x,h,c] of [[-17.526,.94,'#9c1239'],[-17.49,1,SOUR]])
      S('tri',x,h,z,.51,.16,.058,c,false,0,Math.PI/2,Math.PI)
  }
  B(-17.57,-17.48,.957,.99,6,10,'#99ac10')
  for(let i=0;i<4;i++)slab(-17.96,5.92,6.46,1.12+i*.063,.06,.38,[JAM,PINK,SOUR,BUN][i])
  // Guest-facing readers. Keep the cyan glass proud of its bezel, with a receipt slot below.
  for(const z of [6.67,9.34]){
    B(-18.1,-17.85,1.12,1.2,z,z+.3,INK2)
    B(-18.1,-17.88,1.2,1.42,z+.02,z+.28,INK2)
    B(-17.88,-17.872,1.225,1.395,z+.04,z+.26,CYAN,true)
    B(-17.85,-17.842,1.15,1.17,z+.06,z+.24,STEEL)
    B(-17.842,-17.837,1.155,1.165,z+.07,z+.23,INK2)
  }
  // display: a hero stack on a cake riser, flanked by drink cups
  S('post',-18.08,1.132,9.02,.225,.024,.225,'#cfdce3')                   // chrome pedestal foot
  S('post',-18.08,1.22,9.02,.19,.2,.19,PLUM)
  S('post',-18.08,1.335,9.02,.272,.014,.272,'#e8b954')                   // brass cake plate rim
  S('post',-18.08,1.34,9.02,.26,.045,.26,CREAM)
  burger(-18.08,1.37,9.02,.197)
  for(const [z,c] of [[7.25,SOUR],[7.58,'#ff1974']]){
    S('post',-17.9,1.126,z,.14,.012,.14,PLUM)
    S('flute',-17.9,1.243,z,.12,.23,.12,c,false,Math.PI)
    S('dome',-17.9,1.36,z,.115,.065,.115,CREAM)
    beam([-17.9,Y+1.38,z],[-17.9,Y+1.53,z],.014,CREAM)
  }
 }
 // Melt House. Local points below are [across the counter (north), height above L4, east].
 {
  // One opaque, hand-lit batch for the folded sugar, cut glass, enamel and merchandise.
  // Each section carries its own rim and bounce colours so even the tiny bottles read at night.
  const vertices=[],colours=[],palette=new Map()
  const tint=(c,k=1)=>{
    if(!palette.has(c))palette.set(c,new T.Color(c))
    const {r,g,b}=palette.get(c)
    return [r*k,g*k,b*k]
  }
  function tri(a,b,c,ca,cb=ca,cc=ca,k=1){
    for(const [p,col] of [[a,ca],[b,cb],[c,cc]]){
      vertices.push(p[2],Y+p[1],-p[0])
      colours.push(...tint(col,k))
    }
  }
  function quad(a,b,c,d,lo,hi=lo,k=1){
    tri(a,b,c,lo,lo,hi,k)
    tri(a,c,d,lo,hi,hi,k*.92)
  }
  const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i))
  function join(a,b,lo,hi=lo,shade=true){
    for(let i=0,n=a.length;i<n;i++){
      const j=(i+1)%n,k=shade?.79+.26*cos(i*tau/n+.6):1
      quad(a[i],a[j],b[j],b[i],lo,hi,k)
    }
  }
  function cap(pts,p,c){
    pts.forEach((a,i)=>tri(a,pts[(i+1)%pts.length],p,c,c,c,i%2?.96:1))
  }
  // Spun profiles, with optional sideways offsets for the curled tips and tilted cap.
  function spin(u,h,x,n,rows,closed=false){
    let prev
    rows.forEach(([dy,r,c,du=0,dx=0,depth=r],i)=>{
      const ring=loop(n,a=>[u+du+r*sin(a),h+dy,x+dx+depth*cos(a)])
      if(i)join(prev,ring,rows[i-1][2],c)
      if(i===rows.length-1||(!i&&closed))cap(ring,[u+du,h+dy,x+dx],c)
      prev=ring
    })
  }
  function gem([u,h,x],w,t,d,c,shine=c,n=6){
    const ring=loop(n,a=>[u+w*sin(a),h,x+d*cos(a)])
    cap(ring,[u,h-t,x],c)
    ring.forEach((v,i)=>tri(v,ring[(i+1)%n],[u,h+t,x],c,c,shine,.8+.22*cos(i*tau/n)))
  }
  // Parallel-transport the narrow piping around bends to avoid twists at the verticals.
  function pipe(points,r,c,n=5){
    let previous,side
    const pts=points.map(p=>new T.Vector3(...p))
    pts.forEach((v,i)=>{
      const t=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize()
      side??=Math.abs(t.z)<.93?new T.Vector3(0,0,1):new T.Vector3(1,0,0)
      side.addScaledVector(t,-side.dot(t)).normalize()
      const up=new T.Vector3().crossVectors(side,t),s=Array.isArray(r)?r[i]:r
      const ring=loop(n,a=>v.clone().addScaledVector(side,s*cos(a)).addScaledVector(up,s*sin(a)).toArray())
      if(i)join(previous,ring,c)
      if(!i||i===pts.length-1)cap(ring,v.toArray(),c)
      previous=ring
    })
  }
  const brass='#ffb442',lemon='#fff49a',rose='#ff4062',wine='#620e36',cocoa='#49182a',aqua='#69efe0',silver='#dce5f3'
  const f=F('e',-17.55,0,0)
  // Closed bullnose counter. A single shell replaces overlapping cylinders in every layer.
  const outline=(h,r,x=-18)=>loop(16,(a,i)=>{
    const t=(i%8)*Math.PI/7+(i<8?0:Math.PI)
    return [(i<8?5.02:3.09)+r*sin(t),h,x+r*cos(t)]
  })
  const body=[[.004,.535,'#481431'],[.008,.535,'#66213d'],[.015,.412,'#251025'],[.088,.408,'#47163d'],
    [.097,.42,brass],[.119,.46,'#5c0a29'],[.35,.46,'#9a0b2d'],[.83,.46,'#e9193e'],[.965,.46,'#7c0b2c'],
    [.968,.535,'#932849'],[.987,.563,'#e99983'],[1,.567,'#74547a'],[1.013,.568,'#ffe6c4'],
    [1.042,.568,'#fff4d8'],[1.06,.537,'#ffc999']]
  let prior
  body.forEach(([h,r,c],i)=>{
    const line=outline(h,r,h>.965?-17.98:-18)
    if(i)join(prior,line,body[i-1][2],c,false)
    if(i===body.length-1)cap(line,[4.05,h,-17.98],'#ffe4c8')
    prior=line
  })
  B(-17.6,-17.584,.042,.08,2.9,5.2,'#877696')
  // Back of the dipping fridge. Flush drawers, cool air slots, recessed grips.
  for(let i=0;i<3;i++){
    const z=3.38+i*.67
    B(-18.474,-18.45,.185,.867,z-.31,z+.31,wine)
    B(-18.481,-18.472,.23,.832,z-.28,z+.28,i===2?STEEL2:'#a51739')
    B(-18.49,-18.48,.724,.788,z-.18,z+.18,INK2)
    B(-18.497,-18.49,.768,.79,z-.16,z+.16,brass)
    if(i===2)for(let j=0;j<5;j++)B(-18.486,-18.48,.28+j*.068,.306+j*.068,z-.22,z+.22,INK2)
  }
  for(let i=0;i<9;i++){
    const u=2.97+i*.27
    const fan=(x,y,r)=>Array.from({length:7},(_,j)=>[u+.135*cos(j*Math.PI/6),y-r*sin(j*Math.PI/6),x])
    const edge=fan(-17.454,.984,i%2?.196:.168),shade=fan(-17.53,.945,i%2?.215:.186)
    for(let j=0;j<6;j++){
      tri(...shade.slice(j,j+2),[u,.964,-17.53],wine)
      quad(shade[j],shade[j+1],edge[j+1],edge[j],'#9e183a','#dd785d')
      tri(edge[j],edge[j+1],[u,1.022,-17.439],j<3?'#ffcfb6':'#ffe8c8','#fff4e4','#ffe0b7')
    }
  }
  // Original face copy and elevated rail. Keep the lettering proud of the metal dividers.
  f.q('box',4.05,.505,.017,2.55,.348,.042,wine)
  f.q('box',4.05,.505,.035,2.5,.30,.022,'#ec8a21',true)
  for(const h of [.365,.647])f.q('box',4.05,h,.049,2.5,.015,.012,lemon,true)
  f.q('box',3.39,.505,.055,1.117,.257,.025,brass)
  f.text('SCOOPS THAT HIT HOME',3.39,.505,.061,1.075,.22,BLUE,CREAM)
  f.q('box',4.87,.505,.055,.547,.16,.017,'#b56a1d')
  f.text('FRESH DAILY',4.87,.505,.061,.52,.128,'#ffe586',BROWN)
  f.q('box',4.05,1.135,.143,2.655,.17,.086,cocoa)
  for(const h of [1.055,1.217])f.q('box',4.05,h,.187,2.66,.019,.027,brass,true)
  for(const u of [2.73,3.624,4.476,5.37]){
    f.q('box',u,1.135,.19,.028,.175,.032,brass,true)
    for(const h of [1.078,1.195])gem([u,h,-17.341],.009,.009,.007,cocoa,lemon)
  }
  ;[['CLOUD CUP 4',3.2],['VANILLA CUP 4',4.05],['BERRY CUP 4',4.9]].forEach(([t,u])=>f.text(t,u,1.135,.18,.8,.144,'#502123',CREAM))
  // Souvenir seals repeat on each demonstration cuff, the take-home packs and the handoff cup.
  const flavour=['#834fdf','#592028','#db0b43','#009aa4','#ff6e06']
  const sleeve=['#c198ff','#ffda91','#ff76b1','#5debcc','#ffce30']
  function seal(u,h,x,r,i){
    const p=(a,b,d=0)=>[u+a*r,h+b*r,x+d*r]
    cap(loop(9,t=>p(sin(t),cos(t))),p(0,0,.08),'#fff5cc')
    const c=flavour[i]
    if(i===0||i===3)pipe([[.77,-.1],[.58,.13],[.39,.04],[.28,.46],[-.16,.59],[-.54,.34],[-.61,-.13],[-.34,-.48],[.04,-.4],[.2,-.16],[.03,.11],[-.21,0]].map(([a,b])=>p(a,b,.14)),.12*r,c,3)
    else if(i===1){
      gem(p(0,.21,.1),r*.7,r*.47,r*.22,c)
      gem(p(.17,-.21,.1),r*.24,r*.54,r*.19,c)
    }else if(i===2){
      for(const [a,b] of [[-.36,-.21],[.36,-.21],[0,.36]])gem(p(a,b,.13),r*.37,r*.37,r*.22,c,rose)
    }else for(let j=0;j<6;j++)tri(p(0,0,.13),p(.78*sin(j*tau/6),.78*cos(j*tau/6),.13),p(.78*sin(j*tau/6+.83),.78*cos(j*tau/6+.83),.13),c)
  }
  const cream=[
    ['#6840b8','#bf8eff','#efe3ff','#b4f4ff'],['#d17d58','#ffe1a9','#ffffed','#fff5cc'],
    ['#a40758','#ff338c','#ffa6dc','#ffe1f2'],['#096c84','#4de4c0','#bcffe1','#fffddf'],
    ['#ee6d0a','#ffc00a','#fff48d','#fffde9']]
  const X=-17.779
  for(let i=0;i<5;i++){
    const u=2.965+.516*i,h=[1.119,1.132,1.12,1.116,1.119][i],x=X
    const [low,base,high,ice]=cream[i]
    spin(u,1.061,x,12,[[0,.232,'#b95649'],[.006,.214,cocoa],[h-1.08,.214,PLUM],[h-1.067,.213,brass],[h-1.061,.189,ice]])
    spin(u,h,x,12,[[0,.099,'#934115'],[.125,.142,'#d7710f'],[.17,.161,'#ffb339'],[.187,.179,'#9d431a'],[.201,.176,brass]])
    // A single tessellated waffle skin with sunk, toasted diamonds between raised ribs.
    const w=(a,y,k=0)=>[u+(.102+y*.355+k)*sin(a),h+y,x+(.102+y*.355+k)*cos(a)]
    const t=tau/12
    for(let j=0;j<12;j++){
      const a=j*t
      for(const s of [-1,1]){
        const p=w(a,.101,.008),b=w(a+s*t/2,.149,.009),d=w(a,.19,.009)
        tri(p,b,w(a+s*t/2,.101),'#ffde6a','#ffae26','#a0400b')
        tri(p,w(a,.149),b,'#ffce54','#aa470e','#ffe48a')
        tri(b,w(a,.149),d,'#ffc941','#ae5010','#ffd55c')
        tri(b,d,w(a+s*t/2,.19),'#ffde6a','#ffae26','#a0400b')
      }
    }
    spin(u,h,x,12,[[.012,.114,flavour[i]],[.025,.121,sleeve[i]],[.09,.144,sleeve[i]],[.104,.147,high]])
    seal(u+.012,h+.058,x+.145,.055,i)
    // The three overlapping lips of the piped cream are lifted on opposite sides
    // of the cone. Revolving flutes pull the final edge into a hooked point.
    const shape=[[.177,.132,low],[.195,.196,base],[.226,.222,high],[.273,.205,base],
      [.308,.146,low],[.307,.18,base],[.34,.19,ice],[.39,.147,base],[.411,.102,low],
      [.421,.126,base],[.449,.113,high],[.487,.066,base],[.518,.034,high],[.558,.003,ice]]
    let ring
    const twist=i===2?-1:1
    shape.forEach(([y,r,c],j)=>{
      const curl=Math.max(0,(j-10)/3),b=i*1.3+j*.31*twist
      const next=loop(12,(a,k)=>{
        const rad=r*(k%2?.936:1.033)
        return [u+sin(a+b)*rad+curl*curl*[-.077,.035,.066,-.051,.052][i],
          h+y+.023*sin(a+b-j*.39+i)*Math.min(1,r*10)+curl*[.022,.004,.012,-.006,.013][i],
          x+cos(a+b)*rad+.023*curl]
      })
      if(j)join(ring,next,shape[j-1][2],c)
      ring=next
    })
    const p=(du,dy,dx)=>[u+du,h+dy,x+dx]
    if(!i){
      const loopPts=loop(10,a=>p(.085+.064*sin(a),.482+.062*cos(a),.066))
      pipe([...loopPts,loopPts[0]],.009,'#a9eaff')
      gem(p(.156,.492,.061),.024,.025,.024,'#f6c1ff','#ffffff',8)
    }else if(i===1){
      pipe([[.014,.486,.034],[.066,.45,.096],[.094,.401,.123],[.111,.344,.161],[.135,.277,.165],[.146,.218,.165],[.139,.166,.143]].map(v=>p(...v)),[.014,.035,.046,.037,.023,.018,.012],cocoa,7)
      gem(p(.14,.159,.148),.027,.044,.024,cocoa,'#b85530')
      for(const [a,b,d] of [[-.073,.31,.175],[-.112,.404,.078]])gem(p(a,b,d),.043,.04,.032,'#411327','#aa5129')
    }else{
      const jam=['','','#cb0039','#006489','#ff9912'][i]
      pipe([[.024,.474,.061],[.086,.435,.095],[.102,.402,.124],[.045,.369,.186],[-.069,.333,.177],[-.135,.294,.146],[-.177,.241,.123],[-.17,.18,.093]].map(v=>p(...v)),[.008,.018,.023,.022,.024,.02,.014,.005],jam)
      gem(p(-.17,.18,.093),.016,.029,.016,jam,ice)
      if(i===2)pipe([p(-.1,.327,.171),p(-.127,.267,.176),p(-.109,.2,.168)],.007,jam)
      if(i!==3)for(const [a,b,d] of [[.119,.298,.151],[-.095,.43,.084],[.16,.36,.018]])gem(p(a,b,d),.039,.042,.035,jam,ice,5)
    }
  }
  // Set the original die-cut and the 9:16 print into their own clear recesses.
  B(-20.19,-20.12,.98,4.42,3.09,5.01,'#7a0c24')
  B(-20.16,-20,1,4.39,3.15,4.95,CHERRY)
  for(const [z0,z1] of [[3.13,3.19],[4.91,4.97]])B(-20.02,-19.97,1.04,4.37,z0,z1,'#a3102e')
  for(let i=0;i<9;i++){
    const u=3.151+i*.199
    quad([u,1,-19.994],[u+.199,1,-19.994],[u+.199,4.39,-19.994],[u,4.39,-19.994],i%2?'#700831':'#860825',i%2?'#e61f30':'#c80a23')
  }
  const medallion=loop(36,a=>{
    const s=.88+.035*cos(8*a)
    return [4.05+1.07*s*sin(a),3.608+.89*s*cos(a),-19.986]
  })
  cap(medallion,[4.05,3.61,-19.979],'#fd953d')
  decal(meltLogo,256,211,'e',-20,3.61,4.05,1.53,.04,'melt-house-cloud')
  B(-20,-19.95,1.64,2.78,3.68,4.42,YEL)
  B(-19.96,-19.942,1.66,2.76,3.72,4.38,BROWN)
  for(const [h0,h1] of [[2.755,2.805],[1.615,1.665]])B(-19.96,-19.922,h0,h1,3.65,4.45,brass,true)
  for(const [z0,z1] of [[3.65,3.715],[4.385,4.45]])B(-19.96,-19.922,1.665,2.755,z0,z1,brass,true)
  decal(conePrint,288,512,'e',-20,2.21,4.05,1.07,.07,'melt-house-cone-print')
  for(const u of [3.677,4.423])for(const h of [1.641,2.78])gem([u,h,-19.918],.02,.02,.015,'#c77418',lemon)
  // The cut folds wrap round to a violet underside. The high span passes behind the crest.
  const folds=[
    [.1,3.68,-17.96,.44],[.43,3.77,-17.79,.58],[.86,3.57,-17.82,.59],[1.26,3.35,-17.97,.48],
    [1.62,3.58,-18.21,.67],[1.93,3.99,-18.53,.73],[2.25,3.82,-18.73,.61],
    [2.6,3.55,-18.95,.5],[2.92,3.59,-19.13,.63],[3.18,3.88,-19.29,.52],
    [3.41,4.24,-19.5,.66],[3.66,4.53,-19.68,.46],[4.04,4.59,-19.84,.37],
    [4.54,4.48,-19.77,.43],[4.91,4.18,-19.68,.48],[5.245,3.88,-19.61,.61],
    [5.38,3.56,-19.58,.48],[5.31,3.24,-19.59,.46],[5.08,3.005,-19.62,.38],
    [4.79,2.786,-19.71,.3],[4.57,2.53,-19.85,.07]]
  const glaze=['#149eaa','#73eedf','#fff6d2','#ffab78','#ff2745','#af052f',brass,'#61246a','#341142','#207688']
  const flute=[[.48,-.34],[.49,.04],[.17,.29],[-.06,.41],[-.16,.38],[-.38,.13],[-.48,.01],[-.52,-.03],[-.32,-.37],[.06,-.46]]
  let previous
  folds.forEach(([u,h,x,w],i)=>{
    const a=folds[Math.max(0,i-1)],b=folds[Math.min(folds.length-1,i+1)]
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    const ring=flute.map(([y,d])=>[u-w*y*sin(angle),h+w*y*cos(angle),x+w*(d+y*.46*sin(i*1.21))])
    if(i)for(let j=0;j<ring.length;j++){
      const k=(j+1)%ring.length
      quad(previous[j],ring[j],ring[k],previous[k],glaze[j],j===6?lemon:glaze[k],.87+.17*cos(i*1.53+j*.32))
    }
    if(!i||i===folds.length-1)cap(ring,[u,h,x],brass)
    previous=ring
  })
  for(const i of [1,5,7,10,14,16]){
    const [u,h,x]=folds[i]
    pipe([[u,h,x],[u,4.75,x]],.024,cocoa)
  }
  // Jewel pendants, cut in two opposing fans. A hot core, tinted rim and sharp exterior catchlight.
  const glass=[['#ae0064','#ff50cb','#ffc7ff'],['#d23b10','#ffac09','#fff795'],['#0c499b','#35cdef','#bdfffb']]
  for(const [u,h,x,r,n] of [
    [.28,3.28,-17.89,.107,0],[.69,3.19,-17.89,.074,1],[1.02,3.05,-17.95,.135,0],
    [1.39,3.01,-18.07,.088,1],[1.67,3.04,-18.25,.099,2],[1.96,3.42,-18.52,.067,1],
    [2.38,3.52,-18.85,.077,0],[2.974,3.25,-19.14,.101,1],[3.18,3.43,-19.31,.078,2],
    [5.19,3.34,-19.53,.092,1],[5.48,3.14,-19.46,.097,2],[5.67,3.29,-19.52,.072,0]]){
    const [s,m,l]=glass[n]
    const top=folds.reduce((p,q)=>Math.abs(q[0]-u)<Math.abs(p[0]-u)?q:p)
    pipe([[top[0],top[1],top[2]],[u,top[1]-.03,x],[u,h,x]],.012,'#d57824',4)
    spin(u,h,x,7,[[-2.95*r,.04*r,l],[-2.39*r,.828*r,m],[-1.72*r,r,l],[-1.04*r,.71*r,m],[-.42*r,.32*r,s],[-.37*r,.47*r,lemon],[0,.34*r,brass]])
    gem([u-.37*r,h-1.75*r,x+.93*r],.154*r,.47*r,.1*r,l,'#ffffff',4)
    gem([u+.39*r,h-2.23*r,x+.82*r],.17*r,.18*r,.08*r,'#ffffff',l,4)
  }
  // Cocoa wafer cheek and two carved almond pockets of sugar crystal.
  B(-20.17,-20.03,1.075,3.66,2.612,3.14,cocoa)
  for(let j=0;j<5;j++)for(const s of [-1,1])pipe([[2.63,1.32+j*.43,-20.023],[3.15,1.32+j*.43+s*.35,-20.023]],.017,'#a54a30',4)
  for(const [u,h,w] of [[3.085,2.31,.47],[4.767,2.32,.265],[3.05,2.85,.307]]){
    const pt=(a,b,d)=>[u+a*w,h+.2*a*w+b*w,-19.971+d]
    const arc=loop(12,a=>pt(cos(a),.86*sin(a)*Math.abs(sin(a)),.04))
    cap(arc,pt(0,0,.049),'#330c3b')
    pipe([...arc,arc[0]],.029,brass)
    for(let j=-2;j<=2;j++){
      const t=j*.3,b=-.694+t*t
      const p=pt(t,b,.095)
      gem(p,.206*w,.16*w,.098,'#a12984','#ff8acd')
      const edge=loop(5,a=>[p[0]+sin(a)*w*.177,p[1]+.06,p[2]+cos(a)*.069])
      const tip=pt(t*1.07,b+.96-.39*Math.abs(t)+.16*sin(j*2),.063)
      for(let k=1;k<5;k++)tri(edge[k],edge[(k+1)%5],tip,j%2?'#b332d6':'#ff45c0','#ae2ae6','#ffa9d4')
      tri(edge[0],edge[1],tip,'#ffd8ab','#ff85c4','#941aaf')
    }
  }
  // A deep fluted cabinet stops short of the cooking line. Trays nest on top,
  // snap-lid tubs below and folded carry cartons between, with one sold out.
  B(-20.19,-20.055,1.095,3.049,5.005,5.817,INK2)
  const arch=Array.from({length:11},(_,j)=>[5.416+.41*cos(j*Math.PI/10),2.76+.394*sin(j*Math.PI/10),-19.848])
  pipe([[5.826,1.1,-19.848],...arch,[5.006,1.1,-19.848]],.026,brass)
  cap(arch,[5.416,2.76,-19.86],cocoa)
  S('post',-19.794,2.859,5.419,.111,.026,.111,lemon,true)
  for(let row=0;row<3;row++){
    const h=1.51+row*.409
    B(-20.06,-19.644,h-.047,h,5,5.831,cocoa)
    B(-19.656,-19.63,h-.034,h,5,5.831,brass,true)
    B(-19.994,-19.698,h-.053,h-.032,5.06,5.77,'#ffce75',true)
    for(let j=0;j<3;j++){
      const z=5.147+j*.264,x=-19.79
      const c=sleeve[j],k=flavour[j]
      spin(z,h+.002,x,7,[[0,.115,wine]])
      if(row===1){
        if(j===2)continue
        B(x-.102,x+.102,h+.005,h+.215,z-.111,z+.111,c)
        B(x-.111,x+.111,h+.17,h+.198,z-.114,z+.114,cream[j][2])
        pipe([[z-.088,h+.2,x],[z-.064,h+.301,x],[z+.066,h+.301,x],[z+.088,h+.2,x]],.022,c)
        seal(z,h+.094,x+.104,.064,j)
      }else{
        spin(z,h,x,9,[[.007,.075,k],[.147,.106,c],[.175,.108,CREAM],[.193,.109,k]])
        seal(z,h+.089,x+.098,.058,j)
        if(row===2){
          for(let m=0;m<2;m++){
            const ring=loop(12,(a,i)=>[z+.116*sin(a),h+.229+.058*m+(i%2?.016:0),x+.116*cos(a)])
            join(loop(12,a=>[z+.094*sin(a),h+.178+.058*m,x+.094*cos(a)]),ring,k,m?c:lemon)
            cap(ring,[z,h+.199+.058*m,x],wine)
          }
        }
      }
    }
  }
  // Four steel bain-marie wells with clipped covers, a spoon rinse and rest.
  for(let j=0;j<4;j++){
    const z=3.15+j*.525,x=-18.239
    spin(z,1.061,x,10,[[0,.219,STEEL2],[.031,.211,silver],[.034,.187,CREAM],[.02,.17,INK2]])
    if(j%2)spin(z,1.081,x,9,[[.001,.161,cream[j][0]],[.016,.156,cream[j][1]],[.048,.073,cream[j][2]]])
    else{
      spin(z,1.092,x,9,[[0,.187,'#9392a4'],[.022,.169,silver],[.035,.038,'#abacc6']])
      pipe([[z,1.125,x],[z,1.16,x]],.028,brass)
    }
  }
  spin(2.85,1.061,-18.107,9,[[0,.074,STEEL2],[.145,.092,silver],[.158,.081,INK2]])
  for(let i=-1;i<=1;i++){
    const p=[2.85+.073*i,1.334+.042*cos(i*3),-18.125+.037*i]
    pipe([[2.85,1.14,-18.125],p],.009,brass)
    gem(p,.024,.042,.015,STEEL,silver)
  }
  // The till tucks inside the curved end, facing the queue, with a curling chit.
  B(-18.068,-17.742,1.06,1.151,5.252,5.481,PLUM)
  S('box',-17.926,1.196,5.362,.34,.094,.225,brass,false,0,0,-.5)
  S('box',-17.901,1.228,5.362,.315,.053,.217,INK,false,0,0,-.5)
  for(let i=0;i<3;i++)S('box',-17.853,1.242,5.295+.068*i,.081,.019,.057,[aqua,lemon,rose][i],true,0,0,-.5)
  B(-17.753,-17.729,1.101,1.127,5.3,5.418,INK2)
  const ticket=[[1.115,-17.729],[1.134,-17.672],[1.122,-17.635],[1.081,-17.617],[1.066,-17.57]]
  for(let i=1;i<ticket.length;i++)quad([5.31,...ticket[i-1]],[5.408,...ticket[i-1]],[5.408,...ticket[i]],[5.31,...ticket[i]],'#fff5da')
  // Scoop artist. The mantle and feet carry through to the back, where the apron ties.
  const U=5.282,D=-18.746,skin='#3ab5bd',dark='#173359'
  const p=(a,h,d)=>[U+a,h,D+d]
  for(const s of [-1,1]){
    pipe([p(.086*s,.77,0),p(.105*s,.39,-.045),p(.108*s,.104,.02)],[.078,.059,.047],dark,7)
    spin(U+s*.108,.02,D+.04,8,[[0,.086,PLUM,0,0,.14],[.049,.095,dark,0,0,.149],[.13,.057,skin,0,-.022]])
  }
  spin(U,.55,D,10,[[0,.22,wine],[.033,.23,brass],[.087,.218,RUBY],[.44,.146,wine],[.63,.161,rose],[.774,.203,CREAM],[.819,.074,'#ffce85']],true)
  for(let j=-2;j<=2;j++)tri(p(j*.066,.612,.231-.02*j*j),p(j*.066+.051,.612,.219-.022*j*j),p(j*.047,1.021,.15-.012*j*j),rose,RUBY,wine)
  for(const s of [-1,1]){
    pipe([p(0,1,-.146),p(s*.112,1.053,-.144),p(s*.06,.971,-.157),p(0,1,-.146),p(s*.084,.794,-.223)],.019,CREAM)
    pipe([p(.157*s,1.318,.067),p(.091*s,1.2,.152),p(.073*s,1.091,.148)],.024,RUBY)
  }
  pipe([p(-.037,1.157,.168),p(.042,1.234,.174)],.013,brass)
  gem(p(.045,1.24,.175),.026,.036,.018,brass,lemon)
  pipe([p(0,1.327,.036),p(0,1.508,.071)],.074,skin)
  // Dewdrop profile sweeps back into a fin, its midnight face pitches down to the spoon.
  spin(U,1.397,D+.065,12,[[0,.072,dark,.053],[.077,.18,skin,.025],[.207,.252,skin],
    [.329,.239,'#71dcd4',-.034,-.032],[.414,.172,aqua,-.088,-.076],[.466,.084,'#bdffec',-.166,-.107],[.478,.009,skin,-.258,-.142]],true)
  for(const s of [-1,1])S('round',D+.037,1.55,U+.214*s,.088,.096,.088,TEAL)
  S('round',D+.249,1.58,U+.046,.094,.152,.187,'#211332',true,-.27,.16,-.31)
  for(const [a,h,d,w] of [[-.01,1.577,.337,.057],[.161,1.539,.311,.034]]){
    S('round',D+d,h,U+a,.019,.033,w,'#ffb700',true,-.32)
    gem(p(a+.01,h+.006,d+.017),.017,.015,.008,'#fffab5','#ffffff')
  }
  gem(p(-.174,1.561,.255),.017,.019,.016,lemon)
  gem(p(-.136,1.531,.259),.011,.012,.012,brass)
  pipe([p(.035,1.47,.274),p(.081,1.461,.274),p(.11,1.47,.272)],.007,wine)
  spin(U-.125,1.798,D+.031,8,[[0,.113,'#a33829'],[.044,.135,CREAM,-.01],[.061,.129,rose,-.026],
    [.139,.185,'#fffbea',-.05],[.181,.113,'#ffcca9',-.069]],true)
  // A forked grip, thumb lever and bright ratchet on a hinged disher above a berry cup.
  const hand=p(.064,1.352,.397),cup=p(.208,1.171,.44),bowl=p(.202,1.454,.469)
  for(const s of [-1,1]){
    const elbow=p(.243*s,s<0?1.113:1.026,.204)
    pipe([p(.143*s,1.312,.008),p(.21*s,1.216,.091),elbow],[.084,.08,.048],'#ffdda5',7)
    pipe([elbow,s<0?p(-.174,1.163,.304):p(.266,1.064,.358),s<0?hand:cup],[.042,.044,.031],skin,7)
  }
  pipe([p(.008,1.314,.371),bowl],.014,brass)
  pipe([hand,p(.088,1.404,.416),p(.136,1.432,.441)],.011,silver)
  gem(p(.139,1.411,.453),.029,.029,.021,brass,lemon)
  for(let j=0;j<2;j++)pipe([hand,p(.061+j*.035,1.382,.412),p(.047+j*.04,1.368,.428)],.014,aqua)
  spin(bowl[0],bowl[1],bowl[2],9,[[-.048,.073,'#eee5fa'],[-.031,.077,'#565071'],[.031,.061,silver],[.049,.028,'#ffffff']],true)
  gem(p(.216,1.478,.528),.011,.04,.008,'#ffffff')
  gem(p(.216,1.478,.528),.039,.009,.008,'#fffacd')
  spin(cup[0],cup[1],cup[2],9,[[0,.065,flavour[2]],[.14,.099,sleeve[2]],[.156,.105,CREAM]],true)
  seal(cup[0],cup[1]+.083,cup[2]+.092,.04,2)
  spin(cup[0],1.358,cup[2]+.026,9,[[0,.049,RUBY],[.018,.071,PINK],[.057,.068,'#ffc5e6'],[.078,.036,rose]],true)
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  const sculpture=new T.Mesh(mesh,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  sculpture.name='Melt House • folded sugar, sample counter and scoop artist'
  ctx.groups.burger1.add(sculpture)
 }
 // ---- JELLY MILK counter z 0.9..2.5 (nearest the DIN side, next to Melt House) ---------------------------------
 {
  B(-18.54,-17.46,0,.007,.82,2.58,'#36152f')                             // painted floor contact shadow
  B(-18.45,-17.55,0,.12,.9,2.5,'#4a2f6a')
  B(-18.46,-17.54,.007,.036,.89,2.51,INK2)                               // recessed plinth toe-kick
  B(-17.55,-17.534,.044,.080,.98,2.42,'#877696')                         // brushed steel kickplate rail
  B(-18.45,-17.57,.12,.95,.9,2.5,JPINK)
  B(-18.55,-17.4,.95,1.0,.85,2.55,CREAM)
  B(-17.42,-17.392,.962,.986,.85,2.55,'#dce6eb')                         // chrome counter edge rail
  const f=F('e',-17.55,0,0)
  f.q('box',1.7,.5,.02,1.5,.34,.03,JLILAC)
  f.text('JELLY MILK',1.7,.5,.045,1.1,.24,JLILAC,CREAM)
  for(let i=0;i<5;i++)f.q('seed',1.0+i*.35,.85,.04,.06,.06,.03,i%2?CREAM:'#ffd0e4')    // glossy bubble row
  // chilled glass case on the top: lit interior, brass frame, three shelves
  B(-18.4,-17.65,1.0,1.04,.95,2.45,'#d7e8f2')
  B(-18.4,-18.35,1.0,1.95,.95,2.45,'#86c6d6',true)
  for(const z of [.95,2.4])B(-18.4,-17.65,1.0,1.95,z,z+.05,'#f8cc73')
  for(const hh of [1.29,1.56])B(-18.4,-17.65,hh,hh+.025,.95,2.45,'#f8cc73')
  B(-18.4,-17.65,1.93,1.99,.95,2.45,'#f8cc73')
  // Align the three rows at the glass. Leave space for the straws under the canopy.
  for(let i=0;i<5;i++){
    const z=1.18+i*.26, x=-17.83
    S('flute',x,1.685,z,.07,.2,.07,'#ffc2dc',false,Math.PI)
    S('post',x,1.8,z,.075,.03,.075,JLILAC)
    beam([x,Y+1.8,z],[x+.05,Y+1.9,z+.03],.01,PINK)
    S('box',x,1.43,z,.14,.14,.14,RUBY,false,.4,.7,.3)
    S('seed',x+.07,1.46,z,.016,.012,.022,'#ff7a90',true)
    S('post',x,1.05,z,.116,.02,.116,CREAM)
    S('post',x,1.11,z,.1,.1,.1,FLAN)
    S('post',x,1.17,z,.1,.02,.1,'#f6c866')
    S('seed',x,1.2,z,.06,.035,.06,JAM,true)
  }
 }
 // dividers between the three stations below the cream slabs
 for(const [z,c] of [[2.6,INK],[5.55,INK]]){B(-18.42,-17.75,0,.93,z-.025,z+.025,c)}
 // =========================================================================================================
 // 3. OVERHEAD MENU GANTRY over Dripburger (h 2.665..4.75, faces east) + the Jelly Milk ad + wordmark
 // =========================================================================================================
 {
  for(const z of [6,8.14,10.08]){
    rod(-18.1,z,2.74,4.79,.044,PLUM)
    S('post',-18.1,4.39,z,.078,.045,.078,'#d4a259')                      // brass gantry collar
    S('post',-18.1,4.76,z,.092,.04,.092,INK2)                            // ceiling mount escutcheon
  }
  const g=F('e',-17.93,0,0)
  g.q('box',8,3.52,-.15,4.62,1.79,.08,INK2)                              // stepped rear chassis shadow rim
  g.q('box',8,3.52,-.06,4.54,1.71,.2,PLUM)
  // Bottom chrome/brass soffit fascia rail & recessed warm under-menu cove glow strip
  g.q('box',8,2.635,.01,4.58,.055,.28,'#4c2159')
  g.q('box',8,2.635,.155,4.58,.022,.018,'#d9b56c')
  g.q('box',8,2.604,.03,4.38,.018,.08,'#ffe699',true)
  // Side bevel pilasters framing the gantry edges
  for(const u of [5.71,10.29]){
    g.q('box',u,3.50,.01,.055,1.74,.24,INK2)
    g.q('box',u,3.50,.135,.022,1.72,.018,'#85539c')
  }
  for(let i=0;i<30;i++)for(let j=0;j<2;j++)
    g.q('box',5.825+i*.15,3.85+j*.135,.053,.15,.135,.022,(i+j)%2?SOUR:VIOLET)
  g.disc(6.405,4.23,.062,.518,.032,'#5a2666')                            // outer medallion shadow ring
  g.disc(6.405,4.23,.082,.484,.054,INK2)
  wink('e',-17.93,4.24,6.405,1.017,.125)
  dripmark('e',-17.93,4.235,8.54,.93,.126)
  const panels=[
   [5.77,7.12,'SIDES',['TWIST FRIES','LOADED TWISTS'],[3,4],SOUR,PLUM],
   [7.15,9.09,'BURGERS',['HOUSE STACK','CRUNCH DOUBLE'],[6,7],'#ff1967',CREAM],
   [9.12,10.23,'DROPS',['CLOUD FIZZ','BLUE POP'],[2,2],CYAN,PLUM]]
  for(const [z0,z1,title,items,prices,color,ink] of panels){
    const center=(z0+z1)/2,width=z1-z0,cw=width-.094,hero=title==='BURGERS'
    g.q('box',center,3.21,.06,width,1.086,.14,'#502151')
    g.q('box',center,3.21,.14,width-.04,1.032,.036,INK2)
    // Recessed 4-sided bezel frame strictly outside the canvas face (zero overlap with menu copy)
    g.q('box',center,3.722,.165,width-.014,.042,.032,'#4a1d54')
    g.q('box',center,3.744,.172,width-.02,.012,.012,'#9a68ad')
    g.q('box',center,2.698,.165,width-.014,.042,.032,'#2d0f36')
    g.q('box',center,2.720,.174,cw+.004,.01,.01,'#d8b467')
    for(const s of [-1,1])g.q('box',center+s*(cw/2+.020),3.21,.165,.036,1.045,.032,'#3d1646')
    // One texture per board, including the tab, divider and aligned prices.
    const canvas=document.createElement('canvas')
    const W=canvas.width=Math.round(384*cw),H=canvas.height=368
    const a=canvas.getContext('2d'),left=hero?212:19
    a.fillStyle=PLUM
    a.fillRect(0,0,W,H)
    a.fillStyle=color
    a.fillRect(0,0,W,111)
    a.textAlign='center'
    a.fillStyle=ink
    a.font='900 68px sans-serif'
    a.fillText(title,W/2,80,W-60)
    a.fillStyle='#a96a96'
    a.fillRect(left,228,W-50-left,4)
    if(hero)a.fillRect(187,138,5,188)
    a.fillStyle=CREAM
    a.font='bold 51px sans-serif'
    items.forEach((label,i)=>{
      a.textAlign='left'
      a.fillText(label,left,202+103*i,W-left-84)
      a.textAlign='right'
      a.fillText(prices[i],W-18,202+103*i)
    })
    a.fillStyle=SOUR
    a.fillRect(0,H-13,W,13)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    const panel=new T.Mesh(new T.PlaneGeometry(cw,.965),new T.MeshBasicMaterial({map}))
    panel.position.copy(V(...g.W(center,3.21,.16)))
    panel.rotation.y=ANG.e
    ctx.groups.burger1.add(panel)
  }
  burger(-17.698,2.914,7.445,.181)
 }
 // N4: the DRIPBURGER menu photograph. A poster panel on the east face of the hood flue (x -19.45, z 7.4..8.6, h 2.76..3.84): the one stretch of the kitchen
 // line that is clear of the hood lip from the dining edge and the queue lane (the back wall above the hood is hidden by the hood below and the gantry
 // above) and sits at the dining-edge sightline's own z (8.5). Nothing existing moves. The photo is the hero image only: it carries no lettering, so the live
 // headings and prices stay on the gantry boards and nothing is printed twice. 1.04 x 0.78 m is its natural 4:3. The checker foot (the splash page's
 // floor motif) sits outside the photo, and a pink paper shadow plate and a lit lime top edge frame it so it holds at night.
 {
  const a=F('e',-19.45,0,8.0)
  a.q('box',0,3.30,.015,1.2,1.08,.03,PINK)                          // paper shadow plate, the width of the flue
  a.q('box',0,3.29,.04,1.14,1.02,.02,INK)
  a.q('box',0,3.34,.055,1.1,.84,.01,CREAM)                          // mat
  for(let i=0;i<10;i++)a.q('box',-.495+i*.11,2.85,.06,.11,.1,.01,i%2?LIME:VIOLET)   // checker foot, outside the photo
  a.q('box',0,3.79,.06,1.14,.025,.02,LIME,true)                     // lit top edge
  decal(menuPhoto,512,384,'e',-19.45,3.34,8.0,.78,.07,'dripburger-menu-photo')
 }
 // JELLY MILK ad: alien girl, glossy lettering, ruby gummy, flan with red jam, pudding cup (replaces the web ad, no site elements)
 {
  const a=F('e',-20.145,0,1.7)
  a.q('box',0,2.3,-.03,1.72,2.32,.04,INK2)                               // stepped outer shadow backing
  a.q('box',0,2.3,0,1.6,2.2,.04,'#4a1d6b')
  a.q('box',0,3.44,.015,1.66,.10,.07,JPINK)                              // pink top cornice cap
  a.q('seed',-.15,3.1,.02,.75,.55,.03,JPINK);a.q('seed',.5,1.85,.02,.5,.4,.03,YEL)                // colour blobs behind
  a.q('half',-.05,2.0,.05,1.0,.75,.04,CREAM)                                                      // arch window
  a.q('box',-.05,2.0,.05,1.0,.01,.04,CREAM)
  pip('e',-20.1,2.35,1.65,.34,'portrait')
  a.q('flute',.25,1.9,.12,.1,.3,.1,'#ffc2dc');a.q('post',.25,2.07,.12,.11,.04,.11,JLILAC)             // cup in hand
  beam([-20.1,Y+2.05,1.95],[-20.1,Y+2.3,2.0],.012,PINK)
  a.q('seed',0,3.35,.04,.7,.2,.05,JPINK);a.text('JELLY MILK',0,3.35,.11,1.05,.24,JPINK,CREAM)                // glossy lettering
  a.text('SOFT SIDE OF JOY',0,3.05,.075,1.2,.2,'#4a1d6b',YEL)
  a.q('box',-.55,1.65,.1,.26,.26,.2,RUBY,false,.4,.7,.3)                                           // ruby gummy
  a.q('post',.62,1.65,.1,.14,.12,.14,FLAN);a.q('seed',.62,1.72,.12,.09,.05,.09,JAM,true)              // flan with red jam
 }
 // =========================================================================================================
 // 4. SOURCE GARDEN: the roof of the solid kitchen block, visible from the Loop and the dining side
 // =========================================================================================================
 {
  const top=1.97
  // framing: four stepped gables rising to the west so the garden reads above the hood from the dining side
  const towers=[]
  ;[-33.2,-29.6,-26.0].forEach((x,i)=>[3.6,8.2].forEach((z,j)=>towers.push([x,z,3.4+((i+1)*.35)])))
  towers.forEach(([x,z,H],k)=>{
    B(x-.12,x+.12,top,H,z-.12,z+.12,'#d7f7a8',true)            // lit grow column
    for(let s=0;s<4;s++){const hh=top+.55+s*(H-top-.7)/3
      S('post',x,hh,z,.62,.05,.62,TEAL);S('post',x,hh+.04,z,.55,.03,.55,'#5a3b2f')
      for(let q=0;q<5;q++){const t=q*tau/5+s+k;S('stone',x+cos(t)*.38,hh+.18,z+sin(t)*.38,.2,.18+.06*rnd(k+s+q),.2,[LEAF,'#a6ec6a','#47a67c'][(q+s)%3])}}
    S('seed',x,H+.12,z,.15,.15,.15,PINK,true)
  })
  // canopy frame tying the towers, with a lit lime strip
  for(const z of [3.6,8.2])beam([-33.2,Y+3.8,z],[-26.0,Y+3.15,z],.045,'#3b2a5e')
  for(const x of [-33.2,-29.6,-26.0])beam([x,Y+3.8-(x+33.2)*.09,3.6],[x,Y+3.8-(x+33.2)*.09,8.2],.045,'#3b2a5e')
  // front planter beds along the north edge (facing the Loop) and a low bed on the east edge
  B(-35,-23,top,top+.5,10.2,10.9,'#5a3b2f');B(-35,-23,top+.5,top+.55,10.2,10.9,TEAL)
  for(let i=0;i<9;i++)plant(-34.4+i*1.3,top+.5,10.55,.55+.12*rnd(i),i%3)
  B(-23.3,-22.5,top,top+.45,1.4,10.0,'#5a3b2f')
  for(let i=0;i<7;i++)plant(-22.9,top+.45,1.8+i*1.2,.4+.1*rnd(i+4),(i+1)%3)
  // the ingredient chute: lit green glass tube from the east tower into the kitchen hood, with rising bubbles
  tube([[-26.0,Y+3.0,8.2],[-24.0,Y+3.5,8.0],[-22.0,Y+3.4,8.0],[-20.7,Y+3.0,8.0],[-19.9,Y+2.9,8.0]],.07,'#aef27a',true,true)
  for(const [x,h] of [[-23.4,3.5],[-21.3,3.3],[-20.4,3.1]])S('seed',x,h,8.0,.13,.13,.13,'#e8ffc8',true)
  // north face signage: street marquee over the block, reads from the Loop in both directions
  const n=F('n',-28.6,0,11.12)
  for(const x of [-34.3,-22.9])rod(x,11.12,top,4.75,.04,INK2)
  n.q('box',0,3.35,0,11.7,1.25,.1,INK)
  n.q('box',-.15,3.32,-.06,10.9,.95,.04,PINK,false,.0)
  n.q('box',0,3.36,.07,11.0,1.05,.04,'#38206a')
  // wordmark: offset shadow plates, crown, sticker
  // C1: the DRIPBURGER wordmark art at natural aspect (0.96 m tall x 3.13 m) on the ink plate, lime/violet checker flanks either side as on the gantry
  n.q('box',.35,3.4,.1,6.0,.9,.05,LIME,false,.012);n.q('box',0,3.37,.14,5.9,.84,.04,INK)
  for(const [u0,u1] of [[-2.9,-1.85],[1.85,2.9]])for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    n.q('box',u0+(i+.5)*(u1-u0)/6,3.34+(j-1.5)*.17,.165,(u1-u0)/6,.17,.02,(i+j)%2?LIME:VIOLET)
  }
  dripmark('n',-28.6,3.34,11.12,.96,.19)
  for(const [u,c] of [[-2.2,PINK],[-.7,LIME],[.8,PINK],[2.3,LIME]])n.q('box',u,3.98,.16,.5,.28,.03,c,false,.15)   // crown of paper tabs
  n.q('box',-3.85,3.35,.14,1.75,.42,.04,PINK,false,.05);n.text('FIRE ROASTED',-3.85,3.35,.17,1.65,.37,PINK,INK)   // Dripburger palette (ink, lime, pink): cyan sat too close to Pantry Row's teal
  n.q('box',3.85,3.3,.14,1.75,.42,.04,CREAM,false,-.04);n.text('STACKED HIGH',3.85,3.3,.17,1.65,.37,CREAM,INK)
  // alien sticker at the left end and a big burger relief at the right end
  wink('n',-28.6-5.4,3.4,11.3,.95,.0);wink('n',-28.6+5.4,3.4,11.3,.95,.0)
  // green fascia strip on the block face with colour tiles below (no slogan copy: the ethos stays visual, the grow towers above say it)
  const nf=F('n',-28.6,0,11.03)
  nf.q('box',0,.95,0,6.8,.14,.04,'#2f6b4f')
  for(let i=0;i<8;i++)nf.q('box',-3.0+i*.86,.5,.02,.5,.28,.03,i%2?LIME:CYAN,false,rnd(i)*.2-.1)
 }
 // =========================================================================================================
 // 5. QUEUE, ORDER AND PICKUP, SANDWICH BOARDS, THE FLOATING STACK
 // =========================================================================================================
 {
  // stanchions with pink rope along the east edge of the lane, a gap at the head (z 11.2) and the foot (z 0.5)
  const posts=[]
  for(let z=1.0;z<=10.6;z+=1.6)posts.push(z)
  posts.forEach(z=>{
    S('post',-16.3,.0035,z,.145,.007,.145,'#36152f')                     // painted floor contact shadow
    S('post',-16.3,.024,z,.112,.034,.112,INK2)                           // weighted stanchion base disc
    S('post',-16.3,.048,z,.058,.018,.058,'#c8d6de')                      // chrome base collar
    rod(-16.3,z,0,.95,.03,INK2)
    S('post',-16.3,.876,z,.042,.024,.042,'#f2c155')                      // brass rope collar
    S('post',-16.3,.922,z,.046,.022,.046,'#d8e3e8')                      // chrome finial neck ring
    S('seed',-16.3,.99,z,.084,.084,.084,PINK)
  })
  for(let i=1;i<posts.length;i++)for(let k=0;k<4;k++){
    const point=t=>[-16.3,Y+.876-.063*sin(t*Math.PI),posts[i-1]+1.6*t]
    beam(point(k/4),point((k+1)/4),.022,PINK,true)
  }
  // sandwich boards (A-frames, faces to north and south so the queue reads them head-on)
  // c35 (dining pass): the legs lean 0.18 rad but the face plate hung flat at 0.15 m, so the lower half of the face sat inside the board and the
  // sub-line (v .28, 0.11 m tall) showed only as a thin white bar at cart eye. The lean is now 0.06 rad, the face stands 0.17 m out (clear of the board
  // at every height) and the sub-line is one or two lines, 0.12 m each at v .30 / .18, so it reads at cart eye. Footprint (0.62 x 0.24) is unchanged.
  function aframe(x,z,c,head,sub,kind){
    const lines=Array.isArray(sub)?sub:[sub]
    B(x-.34,x+.34,0,.007,z-.21,z+.21,'#36152f')                          // painted floor contact shadow
    S('box',x,1.062,z,.64,.045,.24,PINK)                                 // sculpted pink top hinge cap
    B(x-.26,x+.26,.16,.19,z-.13,z+.13,INK2)                              // lower stay bar between legs
    for(const s of [-1,1]){
      S('box',x,.55,z+s*.12,.62,1.0,.04,INK2,false,s*.06,0,0)
      const f=F(s>0?'n':'s',x,0,z+s*.17)
      f.q('box',0,.58,.0,.56,.92,.03,c,false,0)
      for(const e of [-1,1])f.q('box',e*.29,.58,.004,.024,.94,.036,PINK) // crisp outer edge rails (clear of text)
      f.text(head,0,.9,.02,.5,.16,INK,CREAM)
      lines.forEach((t,i)=>f.text(t,0,lines.length>1?.30-i*.13:.24,.02,.5,.12,CREAM,INK))
      if(kind==='stack')burger(x,.4,z+s*.19,.186)
      if(kind==='melt'){S('spire',x,.45,z+s*.19,.045,.18,.045,WAFFLE,false,Math.PI);S('seed',x,.62,z+s*.19,.07,.07,.07,CREAM);S('seed',x,.72,z+s*.19,.03,.03,.03,RUBY,true)}
      if(kind==='jelly'){S('flute',x,.5,z+s*.19,.05,.17,.05,'#ffc2dc');S('box',x+.1,.43,z+s*.19,.08,.08,.08,RUBY,false,.4,.7,.3)}
    }
  }
  aframe(-16.9,11.2,INK,'DRIPBURGER','HOUSE STACKS','stack')
  aframe(-15.75,5.2,JLILAC,'JELLY MILK',['PUDDING','GUMMY  CUP'],'jelly')
  aframe(-15.75,3.2,RED,'MELT HOUSE',['SCOOPS THAT','HIT HOME'],'melt')
  // order kiosk header (L4/E at x -15.3..-14.7, z 1.5..2.5, h 1.8)
  B(-15.38,-14.62,0,.007,1.42,2.58,'#36152f')                            // painted floor contact shadow
  B(-15.32,-14.68,1.8,2.05,1.45,2.55,INK)
  for(const [f,x] of [['w',-15.33],['e',-14.67]]){const k=F(f,x,0,2.0);k.text('ORDER HERE',0,1.93,.01,.95,.2,PINK,CREAM)}
  B(-15.3,-14.7,1.2,1.5,1.5,2.5,INK2);B(-15.31,-15.27,1.25,1.45,1.55,2.45,CYAN,true)    // tablet face toward the lane
  // c35: allergen / ingredients cue at the order point, on both faces of the kiosk pedestal (lane side and dining side), below the tablet, in the
  // cream-on-ink sign style the counters use. Plain wording only: guests ask staff, no dietary claims.
  for(const [f,x] of [['w',-15.33],['e',-14.67]]){const k=F(f,x,0,2.0);k.q('box',0,.98,0,.84,.36,.02,LIME);k.text('ASK ABOUT',0,1.06,.012,.76,.14,CREAM,INK);k.text('INGREDIENTS',0,.9,.012,.76,.14,CREAM,INK)}
  // pickup (the L4/I table at x -15.45..-14.55, z 10.25..11.95 after the canteen seat): separate from ordering. Burger2 seat, issue 1: the old two-post gantry
  // (a 2.4 m wide header at 2.5..2.75 m with orange ready lights on its east face) stood in the sightline from the dining edge to the
  // Dripburger wordmark. It is now a single-post blade at the north end of the table (z 10.15; a post at z 7.9 split the wordmark in the dining-edge view), 1 m across and edge-on from the east, so it
  // reads from the lane (both faces, north and south) and from the Loop but hides nothing behind it. Bags lie flat at 0.9..1.0 m.
  rod(-15.0,10.15,0,2.2,.04,INK)
  B(-15.5,-14.5,2.19,2.81,10.12,10.18,INK)                                     // the blade, 0.06 m thick, edge-on from the east
  for(const f of ['s','n']){
    const k=F(f,-15.0,0,10.15)
    k.text('PICKUP',0,2.65,.035,.92,.26,LIME,INK)
    for(let i=-1;i<=1;i++)k.q('box',i*.3,2.36,.04,.2,.1,.02,ORANGE,true)       // ready lights, now on the blade
  }
  // canteen seat moved the L4/I table to z 10.25..11.95, so the bags follow it
  for(let i=0;i<4;i++){const z=10.45+i*.38;B(-15.25,-14.95,.9,.96,z,z+.3,i%2?CREAM:'#ffe6f0');B(-15.25,-14.95,.96,.99,z,z+.3,LIME)}
  S('seed',-15.0,.97,11.8,.07,.05,.07,LEAF,true)
  // tray-slide on the east side toward DIN with a "now serving" board visible from the tables
  // Hung from the ceiling (burger2 seat, issue 1): it used to stand on two posts at 2.15..2.65 m, right in the sightline from the
  // dining edge to the Dripburger wordmark. Now 3.75..4.3 m, double-sided, on two short ceiling rods; nothing below 3.7 m remains here.
  for(const [f,x] of [['e',-14.1],['w',-14.1]]){const ns=F(f,x,0,9.0);ns.q('box',0,4.02,0,1.5,.56,.05,INK);ns.text('NOW SERVING',0,4.02,.04,1.36,.3,INK,LIME)}
  rod(-14.1,8.35,4.25,4.78,.025,INK2);rod(-14.1,9.65,4.25,4.78,.025,INK2)
  // the floating Sprout stack: the burger rebuilt in the air above the queue (gallery: look up), exploded, held by lit rods
  // Moved north from z 7.9 to the queue head (burger2 seat, issue 1): at 7.9 it hung exactly between the dining edge and the Dripburger
  // wordmark and hid its middle. At z 10.92 it sits over the head of the line, clear of the wordmark (z 6.4..10.0) from the dining side.
  const SZ=10.92
  burger(-16.75,2.998,SZ,.944,true)
  for(const dz of [-.47,.47]){
    rod(-16.75,SZ+dz,4.32,4.8,.034,CHEESE)
    S('post',-16.75,4.50,SZ+dz,.068,.05,.068,'#d98d06')                  // toasted brass bun-top mounting collar
    S('post',-16.75,4.535,SZ+dz,.054,.022,.054,'#ffde79')
    S('post',-16.75,4.77,SZ+dz,.09,.05,.09,PLUM)                         // ceiling mount escutcheon
  }
  B(-16.86,-16.64,4.72,4.80,SZ-.54,SZ+.54,'#790e2d')                     // pendant ceiling canopy boss
  B(-16.80,-16.70,4.704,4.722,SZ-.42,SZ+.42,'#61ffd1',true)              // matching mint-cyan canopy strip
  // Recessed chrome-trimmed soffit fascia rails above the line, carried on the burgundy beams.
  for(const z of [2.53,4.03,5.53,10.42]){
    const hw=z===10.42?.125:.15
    B(-20.12,-16.62,4.55,4.78,z-hw,z+hw,'#ab1234')
    B(-20.12,-16.66,4.485,4.555,z-(hw-.03),z+(hw-.03),'#640b24')
    B(-20.10,-16.85,4.478,4.492,z-.082,z-.054,'#c7b8c9')                 // brushed chrome soffit trim flanges
    B(-20.10,-16.85,4.478,4.492,z+.054,z+.082,'#c7b8c9')
    B(-20.08,-17.05,4.456,4.482,z-.048,z+.048,'#61ffd1',true)            // recessed mint-cyan light cove
  }
  // pass 3: the dark soffit read as a lid; paint it as a warm crimson/rose coffered ceiling (one lit slab per bay, alternating tone, 0.015 m thick,
  // 0.02 m under the slab so nothing z-fights). Cheap: 8 boxes, shared lit material keys.
  {
    const zs=[.4,2.53-.15,2.53+.15,4.03-.15,4.03+.15,5.53-.15,5.53+.15,10.42-.125,10.42+.125,11.8]
    for(let i=0;i<zs.length-1;i+=2)B(-21.0,-13.2,4.775,4.79,zs[i],zs[i+1],i%4?'#c01c4a':'#d2285a',true)
    for(let i=1;i<zs.length-1;i+=2)B(-21.0,-13.2,4.775,4.79,zs[i],zs[i+1],'#8c1038',true)
  }
 }
 // c35 (dining pass): TRAY RETURN for the guest canteen. There was none: a guest finishing at the Canopy dining tables had nowhere to take the trays.
 // A three-shelf rack on the open deck just north of the dining carpet (x -13.0..-12.4, z 7.8..9.0; the carpet ends at z 7.5, the Loop is z 12+, so
 // the pickup-to-tables route and the lift approach stay clear). The sign header is 2.2 m up on both east and west faces so it reads over the chair
 // backs from the seating; shelves are open on all four sides so a trolley or a child can reach any one.
 {
  group('burger1')
  const X0=-13.0,X1=-12.4,Z0=7.8,Z1=9.0,xm=(X0+X1)/2,zm=(Z0+Z1)/2
  B(X0-.06,X1+.06,0,.007,Z0-.06,Z1+.06,'#36152f')                        // painted floor contact shadow
  for(const x of [X0+.03,X1-.03])for(const z of [Z0+.03,Z1-.03])rod(x,z,0,2.2,.022,INK2)
  for(const h of [.28,.6,.92])B(X0,X1,h,h+.035,Z0,Z1,h===.92?CREAM:TEAL)
  B(X0,X1,0,.06,Z0,Z1,INK2)
  // stacked trays lying flat on each shelf: ink, violet, cyan rims, slightly offset so the stack reads as handled
  const tc=[VIOLET,CYAN,PINK,LIME]
  for(const [i,h] of [.28,.6,.92].entries())for(let k=0;k<3;k++){
    const z=Z0+.12+k*.34+rnd(i*3+k)*.05,x=xm-.2+rnd(i*5+k+1)*.1
    B(x,x+.36,h+.035,h+.075,z,z+.28,INK);B(x+.02,x+.34,h+.075,h+.09,z+.02,z+.26,tc[(i+k)%4])
  }
  for(const [f,x] of [['e',X1+.02],['w',X0-.02]]){
    const k=F(f,x,0,zm)
    k.q('box',0,2.05,0,1.14,.34,.03,INK)
    k.text('TRAY RETURN',.08,2.05,.02,.92,.26,INK,LIME)
    k.q('box',-.45,2.05,.02,.1,.2,.02,LIME);k.q('box',-.45,2.05,.035,.07,.14,.02,INK)            // tray icon: rim and well
  }
 }
 // night: warm glow behind the line, pink halo behind the marquee, lime ring under the stack
 {
  group('night1')
  B(-34.3,-22.9,2.7,2.75,11.18,11.24,PINK,true)
  B(-34.3,-22.9,3.96,4.0,11.16,11.24,LIME,true)                    // lime lit top edge: the marquee reads from the Loop at night
  S('post',-16.75,.04,10.4,.95,.01,.95,'#ffd9a0',true)
  S('post',-17.0,.04,3.9,.9,.01,.9,'#ffb2c8',true)
  group('burger1')
 }
}

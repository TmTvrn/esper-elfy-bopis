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
import conePrint from './logos/melthouse-cone-print.png?inline'
const Y=6
// ---- palette: Steven's splash page (ink, lime, hot pink, cyan, cream) + #24 Melt House + #18/#20 Jelly Milk ----
const INK='#2a1650',INK2='#150b2e',LIME='#c9f23c',PINK='#ff4fa8',CYAN='#3fe0d8',CREAM='#fbf0d4',ORANGE='#ff9a5a',VIOLET='#7a4bd8',LILAC='#c9a8ff'
const BUN='#f0a23e',BUN2='#d98a2c',PATTY='#4a2f2a',CHEESE='#ffc933',LEAF='#7bdc57',BEET='#e0457b',MUSH='#6b4a3a',STEEL='#aebfc4',STEEL2='#2f3a45'
const BROWN='#4a2118',RED='#c8312a',YEL='#f4b43a',TEAL='#2f8f86',BLUE='#2f6fb0',CHOC='#4b2a1c',WAFFLE='#d9a55a'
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
 // The hero burger. Layers are built from the bottom up; gap > 0 floats them apart (the Sky Canteen ceiling stack).
 function burger(x,h,z,r,gap=0,seed=0){
   let y=h
   const lay=(t,fn)=>{fn(y+t/2);y+=t+gap}
   lay(.17*r,m=>S('post',x,m,z,r,.17*r,r,BUN2))                                    // heel
   lay(.06*r,m=>{S('post',x,m,z,r*.93,.06*r,r*.93,'#ff8f6b')                       // sauce
     for(let i=0;i<5;i++){const t=i*1.26+seed;S('seed',x+cos(t)*r*.9,m-.01*r,z+sin(t)*r*.9,.1*r,.06*r,.1*r,'#ff8f6b')}})
   lay(.05*r,m=>S('post',x,m,z,r*.92,.05*r,r*.92,BEET))                            // beet slice
   lay(.09*r,m=>{S('post',x,m-.02*r,z,r*.8,.04*r,r*.8,'#5bb940')                    // frill
     for(let i=0;i<12;i++){const t=i*tau/12+seed;S('stone',x+cos(t)*r*.88,m+.02*r*sin(i*2.1),z+sin(t)*r*.88,.2*r,.06*r,.2*r,i%2?LEAF:'#a6ec6a',false,0,t,0)}})
   lay(.18*r,m=>{S('post',x,m,z,r*.94,.18*r,r*.94,PATTY)                          // black-bean patty
     for(let i=0;i<9;i++){const t=i*2.4+seed;S('seed',x+cos(t)*r*.6*rnd(i+seed),m+.08*r,z+sin(t)*r*.6*rnd(i+3+seed),.07*r,.04*r,.07*r,i%2?'#2a1b24':'#7a4a3a')}})
   lay(.04*r,m=>{S('box',x,m,z,r*1.55,.04*r,r*1.55,CHEESE,false,0,.78,0)           // melted golden sauce with corner drips
     for(let i=0;i<4;i++){const t=.78+i*Math.PI/2;S('box',x+cos(t)*r*.97,m-.1*r,z+sin(t)*r*.97,.1*r,.2*r,.1*r,CHEESE)}})
   lay(.18*r,m=>S('post',x,m,z,r*.94,.18*r,r*.94,PATTY))
   lay(.2*r,m=>{for(let i=0;i<3;i++){const t=i*2.1+seed;S('dome',x+cos(t)*r*.4,m-.1*r,z+sin(t)*r*.4,r*.45,.26*r,r*.45,MUSH)}   // portobello caps
     S('post',x,m-.08*r,z,r*.5,.06*r,r*.5,'#c9a98a')})
   lay(.26*r,m=>{for(let i=0;i<16;i++){const t=i*2.4+seed,u=r*.7*rnd(i+seed+7)             // crispy onion strings
     S('post',x+cos(t)*u,m-.04*r+(i%4)*.04*r,z+sin(t)*u,.035*r,r*.75,.035*r,i%3?'#e89232':'#f4b858',false,rnd(i)*3,t,rnd(i+9)*3)}})
   lay(.07*r,m=>{S('round',x,m,z,r*.7,.06*r,r*.7,'#ff9a8c')                           // sauce crown and drips
     for(let i=0;i<6;i++){const t=i*1.05+seed;S('box',x+cos(t)*r*.62,m-.08*r,z+sin(t)*r*.62,.07*r,.2*r,.07*r,'#ff9a8c')}})
   S('dome',x,y,z,r*1.02,.56*r,r*1.02,BUN)                                               // crown bun
   for(let i=0;i<18;i++){const t=i*2.4+seed,a=.15+.75*rnd(i+seed+11),rr=r*.95*Math.cos(a)*(.4+.6*rnd(i)),hh=.56*r*Math.sin(a)
     S('seed',x+cos(t)*rr,y+hh*.97,z+sin(t)*rr,.05*r,.025*r,.05*r,CREAM)}
   return y+.56*r
 }
 // stainless fixtures
 const steel=(x0,x1,h0,h1,z0,z1)=>B(x0,x1,h0,h1,z0,z1,STEEL)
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
  // heat-lamp pass rail above the counter back edge, with wrapped burgers waiting
  for(const z of [5.95,8.1,10.15])rod(-18.4,z,1.1,1.75,.02,STEEL)
  B(-18.45,-18.35,1.72,1.78,5.9,10.25,ORANGE,true)
  for(let i=0;i<5;i++){const z=6.3+i*.8
    B(-18.33,-18.05,1.1,1.32,z-.11,z+.11,i%2?PINK:CYAN)               // paper wrapper
    S('dome',-18.19,1.32,z,.13,.09,.13,BUN)}
  // hood: lower lip with warm light, flue to the ceiling, ingredient chute from the Source Garden
  B(-20.2,-19.0,2.25,2.7,5.9,10.3,STEEL)
  B(-19.05,-19.0,2.22,2.3,5.9,10.3,ORANGE,true)
  B(-20.2,-19.45,2.7,4.8,7.4,8.6,STEEL)
  B(-20.2,-19.45,4.3,4.4,7.4,8.6,LIME,true)
 }
 // =========================================================================================================
 // 2. THE COUNTERS, side by side (south to north): Jelly Milk, Melt House, Dripburger. Faces east, x -18.45..-17.55.
 // =========================================================================================================
 // ---- Dripburger counter z 5.7..10.3 ---------------------------------------------------------------------
 {
  B(-18.45,-17.55,0,.12,5.7,10.3,INK2)
  B(-18.45,-17.57,.12,1.06,5.7,10.3,INK)
  B(-18.55,-17.4,1.06,1.12,5.65,10.35,CREAM)                 // cream laminate top
  // checkerboard band, the splash page's floor motif
  for(let i=0;i<29;i++)for(let j=0;j<2;j++)B(-17.575,-17.54,.14+j*.11,.25+j*.11,5.74+i*.158,5.74+(i+1)*.158,(i+j)%2?LIME:VIOLET)
  const f=F('e',-17.55,0,0)
  // torn-paper sticker collage on the counter face (hot pink, cream, lime, cyan), taped
  const collage=[[5.95,.8,.62,.5,PINK,-.05],[6.75,.68,.7,.46,CREAM,.04],[7.55,.78,.62,.5,CYAN,-.03],[8.3,.7,.66,.48,LIME,.05],[9.0,.76,.7,.5,PINK,-.04],[9.85,.7,.5,.46,CREAM,.03]]
  for(const [z,hh,w,hq,c,tl] of collage)f.q('box',z-5.95+5.95,hh,.02,w,hq,.03,c,false,tl)
  // printed copy on the stickers
  f.text('ORDER HERE',6.75,.68,.045,.62,.17,CREAM,INK)
  f.text('EXTRA SAUCE',8.3,.7,.045,.6,.17,LIME,INK)
  f.text('STACK IT UP',9.0,.76,.045,.62,.17,PINK,CREAM)
  f.text('ROASTED HOT',7.55,.78,.045,.58,.15,CYAN,INK)
  // tape
  for(const z of [5.95,7.55,9.0])f.q('box',z+.2,1.0,.04,.3,.09,.02,LILAC,false,.35)
  wink('e',-17.55,.83,10.0,.38,.075)                           // A1 winking alien girl die-cut sticker, bottom-right of the face (top edge 1.02, under the laminate)
  // Guest-facing readers. Keep the cyan glass proud of its bezel, with a receipt slot below.
  for(const z of [6.4,8.7]){
    B(-18.1,-17.85,1.12,1.2,z,z+.3,INK2)
    B(-18.1,-17.88,1.2,1.42,z+.02,z+.28,INK2)
    B(-17.88,-17.872,1.225,1.395,z+.04,z+.26,CYAN,true)
    B(-17.85,-17.842,1.15,1.17,z+.06,z+.24,STEEL)
    B(-17.842,-17.837,1.155,1.165,z+.07,z+.23,INK2)
  }
  // display: a hero stack on a cake riser, flanked by drink cups
  S('post',-17.95,1.2,7.95,.32,.16,.32,INK2);S('post',-17.95,1.29,7.95,.36,.03,.36,LIME)
  burger(-17.95,1.31,7.95,.27,0,2)
  for(const [z,c] of [[7.3,PINK],[8.6,CYAN]]){S('flute',-17.9,1.26,z,.07,.28,.07,c);S('post',-17.9,1.42,z,.075,.03,.075,CREAM);beam([-17.9,Y+1.38,z],[-17.86,Y+1.62,z+.02],.012,PINK)}
  // pickup bag stack on the pickup end is handled with the L4/I table below
 }
 // ---- MELT HOUSE counter z 2.7..5.4, side by side with Dripburger ---------------------------------------------
 {
  B(-18.45,-17.55,0,.12,2.7,5.4,'#3a1a14')
  B(-18.45,-17.57,.12,1.0,2.7,5.4,RED)
  B(-18.55,-17.4,1.0,1.06,2.65,5.45,CREAM)
  // scalloped cream awning-trim along the face (teeth)
  for(let i=0;i<13;i++)S('half',-17.555,1,2.85+i*.2,.2,.13,.04,CREAM,false,0,Math.PI/2,Math.PI)
  const f=F('e',-17.55,0,0)
  f.q('box',4.05,.5,.02,2.5,.28,.03,YEL)                         // golden band on the counter face
  f.text('SCOOPS THAT HIT HOME',3.35,.5,.045,1.05,.21,BLUE,CREAM)
  f.disc(4.8,.48,.03,.16,.03,YEL);f.text('FRESH DAILY',4.8,.48,.065,.29,.07,YEL,BROWN)
  // Prices on the counter face, below the golden band: the wall menu rows sit behind the cone rack and read hidden from queue and cart eye.
  // Price rail on the counter-top lip (x -17.4, top 1.06). The queue rope (x -16.3, ~0.85 m) is 1.25 m in front of the counter face, so it projects
  // across any price on the face from either cart or standing eye; above the counter top the prices clear the rope from both.
  f.q('box',4.05,1.135,.16,2.62,.15,.03,CREAM)
  ;[['CLOUD CUP 4',3.2],['VANILLA CUP 4',4.05],['BERRY CUP 4',4.9]].forEach(([t,u])=>f.text(t,u,1.135,.18,.8,.13,BROWN,CREAM))
  // Keep the dipping wells behind the display. The steel rims sit below the ice cream.
  ;[CREAM,'#f2a9c4','#6b4030','#9fe0c0'].forEach((c,i)=>{
    const z=3.15+i*.52
    S('post',-18.17,1.07,z,.23,.02,.23,STEEL)
    S('post',-18.17,1.085,z,.2,.01,.2,c)
    S('seed',-18.17,1.09,z,.17,.08,.17,c)
  })
  // Five individual cone holders on a low teal rail.
  B(-17.85,-17.61,1.06,1.085,2.81,5.09,TEAL)
  for(let i=0;i<5;i++){
    const z=2.95+i*.5, x=-17.73
    S('flute',x,1.14,z,.085,.11,.085,STEEL)
    S('spire',x,1.22,z,.07,.3,.07,WAFFLE,false,Math.PI,0,0)
    S('post',x,1.36,z,.085,.07,.085,TEAL)
    S('seed',x,1.45,z,.1,.1,.1,i%2?CREAM:'#f2d3a4');S('seed',x,1.58,z,.08,.08,.08,CHOC)
    S('seed',x,1.67,z,.035,.035,.035,RUBY,true)
  }
  // Scoop resting beside the rack, handle toward the server.
  S('seed',-17.65,1.101,5.24,.085,.041,.075,STEEL)
  beam([-17.69,Y+1.09,5.24],[-17.99,Y+1.09,5.24],.016,STEEL)
  beam([-17.86,Y+1.09,5.24],[-18.04,Y+1.09,5.24],.03,CHOC)
  // vertical menu behind the counter (#24 palette: chocolate band, red field, cream wave, teal photo, yellow blob)
  const m=F('e',-20.155,0,4.05)
  m.q('box',0,2.0,0,1.5,2.7,.04,RED)
  m.q('box',0,3.15,.02,1.5,.55,.04,BROWN)
  m.q('seed',-.05,2.35,.02,.62,.4,.03,YEL);m.q('seed',.38,1.65,.025,.4,.28,.03,YEL)
  m.q('seed',-.5,1.35,.02,.5,.18,.03,CREAM)                                   // cream wave at the foot
  // Preview F3 (Art Room #45, f3-products-23-24-melt-house-r1): the 9:16 cone print fills the 1.17 m inset under the logo board, h 1.95..3.12, 0.658 m wide at
  // its natural aspect. It replaces the old hand-built teal photo, paper frame, faceted cone, drizzle and cherry, so no second scoop sits on the photograph.
  // The cherry on the #23 logo plane above is untouched. The prices are live text on the counter face.
  decal(conePrint,288,512,'e',-20.155,2.535,4.05,1.17,.062,'melt-house-cone-print')
  // logo plate (#23 approved as is), top. The approved logo texture (art-logos.mjs, 0.95 x 0.78 m, 4 cm in front of x -20.155)
  // is the sign: the old oval badge, name sign, ICE CREAM strip and finial are gone, replaced by a clean chocolate board with a cream trim.
  m.q('box',0,3.72,.055,1.12,.94,.03,CREAM);m.q('box',0,3.72,.075,1.04,.86,.03,BROWN)
  // (the old wall price rows were hidden behind the cone rack; the prices now live on the counter face)
  m.q('box',.45,1.0,.04,.5,.12,.03,BLUE,false,-.1);m.text('SCOOPS THAT HIT HOME',.45,1.0,.06,.48,.1,BLUE,CREAM)
  // sandwich board along the queue (cone illustration on one leg)
 }
 // ---- JELLY MILK counter z 0.9..2.5 (nearest the DIN side, next to Melt House) ---------------------------------
 {
  B(-18.45,-17.55,0,.12,.9,2.5,'#4a2f6a')
  B(-18.45,-17.57,.12,.95,.9,2.5,JPINK)
  B(-18.55,-17.4,.95,1.0,.85,2.55,CREAM)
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
 // dividers between the three stations (fins carry the brand colour above the counters)
 for(const [z,c] of [[2.6,INK],[5.55,INK]]){B(-18.5,-17.45,0,1.12,z-.025,z+.025,c);B(-18.5,-18.45,1.12,2.2,z-.025,z+.025,c)}
 // =========================================================================================================
 // 3. OVERHEAD MENU GANTRY over Dripburger (h 3.05..4.3, faces east) + the Jelly Milk ad + wordmark
 // =========================================================================================================
 {
  for(const z of [5.85,7.2,9.2,10.25])rod(-18.0,z,3.05,4.75,.03,INK2)
  const panels=[[5.9,7.15,'SIDES',['TWIST FRIES   3','LOADED TWISTS   4'],LIME,INK],[7.25,9.15,'BURGERS',['HOUSE STACK   6','CRUNCH DOUBLE   7'],PINK,CREAM],[9.25,10.25,'DRINKS',['CLOUD FIZZ  2','BLUE POP  2'],CYAN,INK]]
  const g=F('e',-17.93,0,0)
  for(const [z0,z1,head,rows,hc,hf] of panels){
    const zc=(z0+z1)/2,w=z1-z0
    g.q('box',zc,3.68,0,w,1.2,.12,INK)
    g.q('box',zc,3.68,.07,w-.08,1.12,.02,'#38206a')
    g.q('box',zc,4.0,.09,w-.1,.26,.03,hc);g.text(head,zc,4.0,.115,Math.min(w-.12,1.15),Math.min(.26,Math.min(w-.12,1.15)/4.4),hc,hf)
    // The taped relief uses the left half of the middle panel. Keep both
    // prices to its right and give the bottom row room above the lit edge.
    const hero=head==='BURGERS', width=hero ? .86 : w-.14
    rows.forEach((t,i)=>g.text(t,hero?zc+.432:zc,3.595-i*.283,.1,width,Math.min(.23,width/4.4),INK2,CREAM))
    g.q('box',zc,3.14,.09,w-.14,.04,.02,LIME,true)
  }
  // burger "photograph": cream polaroid with tape on the hero panel, a real stacked relief inside
  g.q('box',7.75,3.45,.12,.75,.62,.03,CREAM,false,-.05);g.q('box',7.75,3.52,.145,.67,.5,.03,'#4a2a7a')
  burger(-17.8,3.34,7.75,.12,0,5)
  g.q('box',7.4,3.85,.14,.28,.08,.02,LILAC,false,.4)
  // wordmark above (C1): the DRIPBURGER torn-paper wordmark art at its natural aspect, 0.5 m tall x 1.63 m, centred on the 3.7 x 0.5 m ink
  // plate (h 4.28..4.78; the Sky Canteen ceiling is 4.8, so the plate cannot grow taller; the art's own lettering band is about 0.25 m).
  // Lime and violet checker flanks fill the rest of the plate, the splash page's floor motif, and the A1 winking alien girl die-cut
  // sticker sits at the south end. The earlier canvas lettering (burger2 seat, then the BURGER BAR placeholder) is gone.
  const w=F('e',-17.93,0,0)
  w.q('box',8.22,4.52,.06,3.78,.54,.06,PINK,false,.0)
  w.q('box',8.2,4.53,.1,3.7,.5,.04,INK)
  for(const [z0,z1] of [[6.45,7.3],[9.1,9.95]])for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    w.q('box',z0+(i+.5)*(z1-z0)/5,4.53+(j-1)*.15,.115,(z1-z0)/5,.15,.02,(i+j)%2?LIME:VIOLET)
  }
  dripmark('e',-17.93,4.53,8.2,.5,.13)
  wink('e',-17.93,4.53,6.1,.52,.13)
  // spicy sauce bottle charm hanging from the gantry end
  beam([-17.9,Y+3.05,10.28],[-17.9,Y+2.85,10.28],.01,PINK)
  S('flute',-17.9,2.7,10.28,.045,.2,.045,RED);S('post',-17.9,2.82,10.28,.03,.07,.03,LEAF)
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
  a.q('box',0,2.3,0,1.6,2.2,.04,'#4a1d6b')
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
  // lane runner: checker strip on the floor, x -17.4..-16.3, z 0.9..10.9 (the queue stays inside the room, never in the Loop)
  for(let i=0;i<20;i++)for(let j=0;j<2;j++)B(-17.4+j*.55,-17.4+(j+1)*.55,0,.03,.9+i*.5,.9+(i+1)*.5,(i+j)%2?VIOLET:LIME)
  // stanchions with pink rope along the east edge of the lane, a gap at the head (z 11.2) and the foot (z 0.5)
  const posts=[]
  for(let z=1.0;z<=10.6;z+=1.6)posts.push(z)
  posts.forEach(z=>{rod(-16.3,z,0,.95,.03,INK2);S('seed',-16.3,.99,z,.06,.06,.06,PINK)})
  for(let i=1;i<posts.length;i++)beam([-16.3,Y+.88,posts[i-1]],[-16.3,Y+.8,posts[i]],.012,PINK)
  // sandwich boards (A-frames, faces to north and south so the queue reads them head-on)
  // c35 (dining pass): the legs lean 0.18 rad but the face plate hung flat at 0.15 m, so the lower half of the face sat inside the board and the
  // sub-line (v .28, 0.11 m tall) showed only as a thin white bar at cart eye. The lean is now 0.06 rad, the face stands 0.17 m out (clear of the board
  // at every height) and the sub-line is one or two lines, 0.12 m each at v .30 / .18, so it reads at cart eye. Footprint (0.62 x 0.24) is unchanged.
  function aframe(x,z,c,head,sub,kind){
    const lines=Array.isArray(sub)?sub:[sub]
    for(const s of [-1,1]){
      S('box',x,.55,z+s*.12,.62,1.0,.04,INK2,false,s*.06,0,0)
      const f=F(s>0?'n':'s',x,0,z+s*.17)
      f.q('box',0,.58,.0,.56,.92,.03,c,false,0)
      f.text(head,0,.9,.02,.5,.16,INK,CREAM)
      lines.forEach((t,i)=>f.text(t,0,lines.length>1?.30-i*.13:.24,.02,.5,.12,CREAM,INK))
      if(kind==='stack')burger(x,.4,z+s*.19,.1,0,1)
      if(kind==='melt'){S('spire',x,.45,z+s*.19,.045,.18,.045,WAFFLE,false,Math.PI);S('seed',x,.62,z+s*.19,.07,.07,.07,CREAM);S('seed',x,.72,z+s*.19,.03,.03,.03,RUBY,true)}
      if(kind==='jelly'){S('flute',x,.5,z+s*.19,.05,.17,.05,'#ffc2dc');S('box',x+.1,.43,z+s*.19,.08,.08,.08,RUBY,false,.4,.7,.3)}
    }
  }
  aframe(-16.9,11.2,INK,'DRIPBURGER','HOUSE STACKS','stack')
  aframe(-15.75,5.2,JLILAC,'JELLY MILK',['PUDDING','GUMMY  CUP'],'jelly')
  aframe(-15.75,3.2,RED,'MELT HOUSE',['SCOOPS THAT','HIT HOME'],'melt')
  // order kiosk header (L4/E at x -15.3..-14.7, z 1.5..2.5, h 1.8)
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
  // wordmark and hid its middle. At z 10.55 it sits over the head of the line, clear of the wordmark (z 6.4..10.0) from the dining side.
  const SZ=10.55
  const top=burger(-16.75,3.45,SZ,.8,.06,0)
  for(const [dx,dz] of [[-.55,-.55],[.55,.55]])rod(-16.75+dx,SZ+dz,top-.1,4.78,.02,'#3b2a5e')
  S('band',-16.75,3.36,SZ,.9,.9,2.5,LIME,true,Math.PI/2)
 }
 // c35 (dining pass): TRAY RETURN for the guest canteen. There was none: a guest finishing at the Canopy dining tables had nowhere to take the trays.
 // A three-shelf rack on the open deck just north of the dining carpet (x -13.0..-12.4, z 7.8..9.0; the carpet ends at z 7.5, the Loop is z 12+, so
 // the pickup-to-tables route and the lift approach stay clear). The sign header is 2.2 m up on both east and west faces so it reads over the chair
 // backs from the seating; shelves are open on all four sides so a trolley or a child can reach any one.
 {
  group('burger1')
  const X0=-13.0,X1=-12.4,Z0=7.8,Z1=9.0,xm=(X0+X1)/2,zm=(Z0+Z1)/2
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

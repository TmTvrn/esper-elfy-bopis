// Art Room (#45) seat: art-burger. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Dripburger (the burger bar; its first name is retired) + Melt House + Jelly Milk in the Sky Canteen (L4, x -35.5..-13.5, z 0..12, floor y 6).
// Layout notes (see coordination/art-room/applied/burger.md):
//   - the layout's solid kitchen block (x -35.5..-22.2, h 1.7) carries the Source Garden on its roof
//   - the L4/W menu wall (x -20.8..-20.2, z 2..10) is the back of the visible kitchen line
//   - counters face east at x -17.55, queue lane x -17.4..-16.05, pickup is the L4/I table, ordering is counters + L4/E kiosk
import * as T from 'three'
import {V,ctx,cos,sin,plant,tau} from '../../core/scene-context.mjs'
// Art Room #45 A1: the winking alien girl die-cut sticker from Local Astra's sticker sheet (Products 58), split off as its own runtime copy
// in ./logos/ (alpha cleaned, die-cut edge kept), and the DRIPBURGER wordmark art (C1, Products 58, r2, same cleanup). The sheet's slogan
// stickers are NOT used (see applied/imgA1.md).
import alienArt from '../../../assets/logos/dripburger-alien-wink.png?inline'
import wordmarkArt from '../../../assets/logos/dripburger-wordmark.png?inline'
// Art Room #45 N4: the DRIPBURGER #58 menu photograph (Products 58, NB3 4K 4672 x 3504, 4:3, no lettering in it), runtime copy 512 x 384 (see applied/imgN4.md).
import {allergenRow} from '../../merchandise/allergen-friends.mjs'
const DISH={'TWIST FRIES':['gluten'],'LOADED TWISTS':['gluten','milk','soy'],'HOUSE STACK':['gluten','milk','sesame'],'CRUNCH DOUBLE':['gluten','egg','soy','sesame'],'CLOUD FIZZ':['milk'],'BLUE POP':['nuts']}
import menuPhoto from '../../../assets/logos/dripburger-menu.png?inline'
// Preview F3: Melt House 9:16 cone print (Products 23-24, 288 x 512 runtime copy of the F3 proof; see applied/prevF3.md).
import meltLogo from '../../../assets/logos/melt-house.png?inline'
import conePrint from '../../../assets/logos/melthouse-cone-print.png?inline'
// M03 Sky Canteen pendant: molded amber brioche bun enamel strip (512 x 128, 4:1 seamless wrap, mod + roughness + OpenGL normal).
import bunModArt from '../../../assets/materials/sky-canteen/m03-brioche-strip-mod-512x128.webp?inline'
import bunRoughArt from '../../../assets/materials/sky-canteen/m03-brioche-roughness-512x128.webp?inline'
import bunNormalArt from '../../../assets/materials/sky-canteen/m03-brioche-normal-gl-512x128.png?inline'
import {randomAt} from '../../core/random.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
const Y=6
// ---- palette: Steven's splash page (ink, lime, hot pink, cyan, cream) + #24 Melt House + #18/#20 Jelly Milk ----
const INK='#2a1650',INK2='#150b2e',LIME='#c9f23c',PINK='#ff4fa8',CYAN='#3fe0d8',CREAM='#fbf0d4',ORANGE='#ff9a5a',VIOLET='#7a4bd8',LILAC='#c9a8ff'
const BUN='#f0a23e',BUN2='#d98a2c',PATTY='#4a2f2a',CHEESE='#ffc933',LEAF='#7bdc57',BEET='#e0457b',MUSH='#6b4a3a',STEEL='#aebfc4',STEEL2='#2f3a45'
const BLUE='#2265a5',BROWN='#622d22'
const RED='#c8312a',YEL='#f4b43a',TEAL='#2f8f86',WAFFLE='#d9a55a'
const JPINK='#ff7fb6',JLILAC='#b48ae6',RUBY='#d6203f',FLAN='#e8a03a',JAM='#c8102e',SKIN='#9fb4ff',MINT='#9ff0d8'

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
     const t=loader.load(url,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;texCache.set(url,t)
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
 // One vertex-colour batch for the pendant ingredients and the four smaller menu/counter models, plus an isolated M03 batch for the pendant upper bun.
 const stackPos=[],stackRGB=[],stackIndex=[],stackUV=[]
 const bunPos=[],bunRGB=[],bunIndex=[],bunUV=[]
 let bunCols=0,bunRows=0
 const stackBatch={pos:stackPos,rgb:stackRGB,index:stackIndex,uv:stackUV}
 const bunBatch={pos:bunPos,rgb:bunRGB,index:bunIndex,uv:bunUV}
 function burger(x,h,z,r,lamp=false){
   const n=lamp?48:16
   // Radial profiles run from the underside to the crown. Duplicate the seam for wrap UVs.
   function shell(rows,shape=()=>[0,0],target=stackBatch){
     const {pos,rgb,index,uv}=target,start=pos.length/3,isBun=target===bunBatch
     if(isBun){bunCols=n+1;bunRows=rows.length}
     for(const [j,[radius,height,ink,flex=0]] of rows.entries()){
       for(let i=0;i<=n;i++){
         const a=i*tau/n,[dr,dy]=shape(a),d=r*(radius+dr*flex)
         pos.push(x+d*cos(a),Y+h+r*(height+dy*flex),-z-d*sin(a))
         const shade=isBun&&!radius?.9:.9+.1*cos(a+.82)+.035*sin(7*a)
         const tint=new T.Color(ink).multiplyScalar(shade)
         rgb.push(tint.r,tint.g,tint.b)
         uv.push(i/n,j/(rows.length-1))
         if(i&&j){
           const q=start+j*(n+1)+i,p=q-n-1
           if(rows[j-1][0])index.push(p-1,p,q)
           if(radius)index.push(p-1,q,q-1)
         }
       }
     }
   }
   if(lamp){
     // Warm opal diffuser recessed above a rolled brass reveal and lime luminous bezel.
     shell([[0,-.042,'#fffef2'],[.73,-.042,'#fffcc6'],[.816,-.038,'#fff290'],
       [.828,-.066,'#ffb414'],[.871,-.079,'#fb8e09'],[.954,-.079,'#e0ff17'],
       [.994,-.046,'#eaff39'],[1,.095,'#d5fa10'],[.968,.138,'#b5db07'],[.81,.175,'#658505'],[0,.175,'#364200']])
   }else shell([[0,0,BUN2],[.87,0,BUN2],[1,.07,BUN],[.98,.163,'#ffbd54'],[0,.17,BUN2]])
   // The lettuce edge is a continuous folded ribbon, with a darker return visible from below.
   shell([[0,.12,'#435808'],[.83,.124,'#618807'],[1.016,.197,'#8cbd00',.68],
     [1.073,.238,'#b8e408',1],[1.065,.327,'#d9fb25',1],[.89,.389,'#9abf00',.24],[0,.414,'#446100']],
     a=>[.032*cos(6*a),.064*cos((lamp?12:8)*a)+.014*sin(4*a)])
   shell([[0,.353,'#8a0c27'],[.902,.356,'#ad0829'],[.973,.393,'#ec1036'],
     [.973,.55,'#ff2148'],[.932,.577,'#be082b'],[0,.577,'#720725']])
   shell([[0,.56,'#300e19'],[.87,.566,'#42111a'],[.937,.612,'#57221e',.6],
     [.952,.749,'#733128',1],[.92,.846,'#46151b',.6],[.82,.898,'#2a1019'],[0,.9,'#32101b']],
     a=>[.013*sin(7*a)+.008*cos(13*a),.018*cos(5*a)])
   // Fold the cheddar corners over the patty. Keep the rim thickness through the dips.
   shell([[0,.856,'#873408'],[.901,.855,'#b44d04'],[.997,.871,'#ec8702',1],
     [1.035,.89,'#ffae00',1],[1.028,.947,'#ffe04c',1],[.991,.975,'#ffcf06',.96],
     [.902,1.029,'#ffaf00',.16],[0,1.035,'#ec8502']],
     a=>{const fold=Math.pow((1+cos(4*(a+1.05)))/2,3)
       return [.054*fold,-.212*fold-.018*cos(8*a+.52)]})
   shell([[0,.999,'#78300c'],[.888,1.001,'#893511'],[.975,1.046,'#b8480e'],
     [1,1.155,'#d46114'],[.953,1.29,'#f57a17'],[.842,1.439,'#ff8d21'],
     [.669,1.561,'#ffa335'],[.443,1.637,'#ffb546'],[.218,1.669,'#ffc258'],[0,1.68,'#ffbe48']],
     undefined,lamp?bunBatch:stackBatch)
   if(lamp)for(const [count,d,level,slope] of [[12,.935,1.337,-1.03],[7,.665,1.577,-.51],[4,.254,1.678,-.16]]){
     for(let i=0;i<count;i++){
       const a=i*tau/count+.14
       S('box',x+d*r*cos(a),h+level*r,z+d*r*sin(a),.125*r,.038*r,.077*r,'#ffeb98',true,0,a,slope)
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
 // Nothing between .2 and 2 m stands proud of x -19.6: the aisle behind the counter stays 1.1 m wide for the crew.
 // =========================================================================================================
 {
  // splash-back of the wall, ticket rail, back-bar
  B(-20.2,-20.15,1.25,2.1,5.9,10.3,STEEL)
  B(-20.2,-20.1,.0,2.1,10.0,10.3,INK)                         // wall extension to the counter end
  B(-20.15,-20.0,1.9,1.96,6.0,10.2,ORANGE,true)              // lit ticket rail
  for(let i=0;i<9;i++)B(-20.0,-19.96,1.6,1.9,6.2+i*.44,6.2+i*.44+.26,i%2?CREAM:'#ffe6f0')   // order tickets
  // griddle with eight patties
  B(-20.15,-19.65,0,.86,5.95,7.4,STEEL);B(-20.15,-19.65,.86,.92,5.95,7.4,STEEL2)
  for(let i=0;i<8;i++)S('post',-20.02+.24*(i%2),.97,6.25+.34*Math.floor(i/2),.1,.05,.1,PATTY)
  B(-19.65,-19.6,.2,.6,6.1,7.2,ORANGE,true)                 // flame glow through the cabinet front
  // fryer pair with twisted fries baskets
  for(const z of [7.55,8.1]){
    B(-20.15,-19.65,0,.9,z,z+.48,STEEL)
    B(-20.1,-19.7,.9,.93,z+.04,z+.44,'#ff8a2b',true)
    B(-19.95,-19.75,.95,1.0,z+.1,z+.38,STEEL2)
    for(let i=0;i<4;i++)S('stone',-19.85,1.05,z+.12+i*.07,.09,.05,.04,'#ffd052',false,0,i,0)
  }
  // assembly table with ingredient tubs
  B(-20.15,-19.65,0,.9,8.75,10.0,STEEL);B(-20.15,-19.65,.9,.93,8.75,10.0,CREAM)
  ;[LEAF,BEET,MUSH,'#f4b858','#ff9a8c'].forEach((c,i)=>{B(-20.08,-19.73,.93,1.05,8.82+i*.23,8.82+i*.23+.19,c)})
  // Juice shelf beside the pickup window. Each fruit has a tiny leaf.
  B(-20.16,-20.09,1.12,2.18,5.96,8.08,'#8f7b9e')                         // soft mauve back panel behind juice shelf
  B(-20.08,-19.64,1.385,1.42,5.94,8.02,'#4a2854')                        // baked under-shelf shadow strip
  B(-20.08,-19.6,1.42,1.49,5.91,8.03,CREAM)
  for(const z of [6.05,7.92])B(-20.06,-19.68,1.26,1.42,z-.02,z+.02,STEEL2)
  for(let i=0;i<4;i++){
    const z=6.2+.47*i,c=[JPINK,LILAC,'#ffdc69',LIME][i]
    B(-20.07,-19.63,1.49,1.83,z-.2,z+.2,c)
    S('tri',-19.85,1.83,z,.44,.1,.4,c)
    B(-19.87,-19.83,1.92,1.95,z-.2,z+.2,c)
    S('round',-19.623,1.65,z,.016,.095,.086,[RUBY,VIOLET,ORANGE,JAM][i])
    S('stone',-19.616,1.75,z+.03,.02,.034,.066,TEAL,false,.5)
  }
  // Dark-plum architectural pass pilasters & recessed pass-through window frame behind the cyclops
  for(const [z0,z1] of [[5.80,5.98],[10.18,10.36]]){
    B(-20.15,-19.68,1.12,2.22,z0,z1,PLUM)
    B(-19.72,-19.6,1.12,2.22,z0+.025,z1-.025,'#57265e')
  }
  B(-19.72,-19.62,1.12,2.17,8.08,8.18,'#421d47')                         // pass window left jamb
  B(-19.72,-19.62,1.12,2.17,9.98,10.08,'#421d47')                        // pass window right jamb
  B(-19.72,-19.62,2.07,2.17,8.08,10.08,'#421d47')                        // pass window lintel
  B(-19.66,-19.60,1.12,2.09,8.16,8.20,'#d4cde0')                         // crisp inner window trim
  B(-19.66,-19.60,1.12,2.09,9.96,10.00,'#d4cde0')
  B(-19.66,-19.60,2.05,2.09,8.16,10.00,'#d4cde0')
  // Apron and antennae of the little cyclops in the pass.
  const a=F('e',-19.86,1.55,8.69)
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
  B(-19.55,-18.915,2.19,2.37,5.82,10.36,CREAM)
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
  slab(-17.94,5.63,10.37,.99,.13,1.05,CREAM)
  slab(-17.94,5.622,10.378,1.046,.024,1.066,'#dce6eb')                   // sculpted chrome counter bullnose
  slab(-17.94,5.626,10.374,1.028,.018,1.06,'#8d9ca6')                   // lower chrome shadow bevel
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
 // Melt House & Jelly Milk showcase. Local points below are [across the counter (north), height above L4, east].
 {
  // Three tight vertex-color batches: opaque shop/showcase (burger1), expressive scoop artist (people1),
  // and one shared RGBA translucent glass/crystal gleam batch (burger1). Total delta vs Pass 1: +2 draw calls.
  const opaque={p:[],c:[]},cast={p:[],c:[]},glaze={p:[],c:[]},palette=new Map()
  let dst=opaque
  const tint=(c,k=1)=>{
    if(!palette.has(c))palette.set(c,new T.Color(c))
    const {r,g,b}=palette.get(c)
    return [Math.min(1,r*k),Math.min(1,g*k),Math.min(1,b*k)]
  }
  function tri(a,b,c,ca,cb=ca,cc=ca,k=1){
    for(const [p,col] of [[a,ca],[b,cb],[c,cc]]){
      dst.p.push(p[2],Y+p[1],-p[0])
      dst.c.push(...tint(col,k))
    }
  }
  function quad(a,b,c,d,lo,hi=lo,k=1){
    tri(a,b,c,lo,lo,hi,k)
    tri(a,c,d,lo,hi,hi,k*.92)
  }
  function gtri(a,b,c,ca,aa,cb=ca,ab=aa,cc=ca,ac=aa){
    for(const [p,col,al] of [[a,ca,aa],[b,cb,ab],[c,cc,ac]]){
      glaze.p.push(p[2],Y+p[1],-p[0])
      glaze.c.push(...tint(col,1),al)
    }
  }
  function gquad(a,b,c,d,lo,alo,hi=lo,ahi=alo){
    gtri(a,b,c,lo,alo,lo,alo,hi,ahi)
    gtri(a,c,d,lo,alo,hi,ahi,hi,ahi)
  }
  
  function join(a,b,lo,hi=lo,shade=true,lift=0){
    for(let i=0,n=a.length;i<n;i++){
      const j=(i+1)%n,k=shade?.78+.26*cos(i*tau/n+.55)+lift:1
      quad(a[i],a[j],b[j],b[i],lo,hi,k)
    }
  }
  function cap(pts,p,c,k=1){
    pts.forEach((a,i)=>tri(a,pts[(i+1)%pts.length],p,c,c,c,k*(i%2?.95:1.02)))
  }
  // Spun profiles, with optional sideways offsets for the curled tips and tilted cap.
  function spin(u,h,x,n,rows,closed=false,shade=true){
    let prev
    rows.forEach(([dy,r,c,du=0,dx=0,depth=r],i)=>{
      const ring=aroundCircle(n,a=>[u+du+r*sin(a),h+dy,x+dx+depth*cos(a)])
      if(i)join(prev,ring,rows[i-1][2],c,shade)
      if(i===rows.length-1||(!i&&closed))cap(ring,[u+du,h+dy,x+dx],c)
      prev=ring
    })
  }
  function gem([u,h,x],w,t,d,c,shine=c,n=6){
    const ring=aroundCircle(n,a=>[u+w*sin(a),h,x+d*cos(a)])
    cap(ring,[u,h-t,x],c,.88)
    ring.forEach((v,i)=>tri(v,ring[(i+1)%n],[u,h+t,x],c,c,shine,.82+.24*cos(i*tau/n)))
  }
  function star3d([u,h,x],ro,ri,d,c,shine,rot=0){
    const ring=aroundCircle(10,(a,i)=>{const r=i%2?ri:ro;return [u+r*sin(a+rot),h+r*cos(a+rot),x]})
    const front=[u,h,x+d],back=[u,h,x-d]
    ring.forEach((v,i)=>{
      const nxt=ring[(i+1)%10]
      tri(v,nxt,front,i%2?c:shine,i%2?shine:c,shine,i%2?.96:1.08)
      tri(nxt,v,back,c,c,c,.78)
    })
  }
  function sphereFac([u,h,x],ru,rh,rx,cLo,cMid,cHi,segs=10,rings=5,tiltU=0,tiltX=0){
    const cu=cos(tiltU),su=sin(tiltU),cx=cos(tiltX),sx=sin(tiltX)
    const pt=(du,dh,dx)=>{
      const h1=dh*cx-dx*sx,x1=dh*sx+dx*cx
      return [u+du*cu-h1*su,h+du*su+h1*cu,x+x1]
    }
    let prev
    for(let r=0;r<=rings;r++){
      const phi=r*Math.PI/rings,sp=sin(phi),cp=cos(phi)
      const col=r<=1?cHi:r>=rings-1?cLo:cMid
      if(r===0){prev=pt(0,rh,0);continue}
      if(r===rings){cap(prev,pt(0,-rh,0),cLo,.9);break}
      const ring=aroundCircle(segs,a=>pt(ru*sp*sin(a),rh*cp,rx*sp*cos(a)))
      if(r===1)ring.forEach((v,i)=>tri(prev,v,ring[(i+1)%segs],cHi,col,col,.92+.14*cos(i*tau/segs)))
      else join(prev,ring,r===2?cHi:cMid,col)
      prev=ring
    }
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
      const ring=aroundCircle(n,a=>v.clone().addScaledVector(side,s*cos(a)).addScaledVector(up,s*sin(a)).toArray())
      if(i)join(previous,ring,c)
      if(!i||i===pts.length-1)cap(ring,v.toArray(),c)
      previous=ring
    })
  }
  const brass='#ffb442',brassHi='#ffe896',lemon='#fff49a',rose='#ff4062',wine='#620e36',cocoa='#49182a',aqua='#69efe0',silver='#dce5f3'
  const f=F('e',-17.55,0,0)
  // Closed bullnose counter with stepped brass plinth moldings and crisp faceted crimson body panels.
  const outline=(h,r,x=-18)=>aroundCircle(16,(a,i)=>{
    const t=(i%8)*Math.PI/7+(i<8?0:Math.PI)
    return [(i<8?5.02:3.09)+r*sin(t),h,x+r*cos(t)]
  })
  const body=[[.003,.56,'#340e27'],[.008,.54,'#5c1b39'],[.015,.414,'#210c24'],[.085,.41,'#47163d'],
    [.095,.425,brass],[.106,.43,brassHi],[.118,.46,'#5c0a29'],[.134,.466,'#7d0b2c'],
    [.35,.462,'#9c0b2e'],[.83,.462,'#e9193e'],[.962,.462,'#7c0b2c'],
    [.968,.535,'#932849'],[.987,.563,'#e99983'],[1,.567,'#74547a'],[1.013,.569,'#ffe6c4'],
    [1.042,.569,'#fff4d8'],[1.06,.537,'#ffc999']]
  let prior
  body.forEach(([h,r,c],i)=>{
    const line=outline(h,r,h>.965?-17.98:-18)
    if(i)join(prior,line,body[i-1][2],c,false)
    if(i===body.length-1)cap(line,[4.05,h,-17.98],'#ffe4c8')
    prior=line
  })
  // Back of the dipping fridge. Flush drawers, cool air slots, recessed grips.
  for(let i=0;i<3;i++){
    const z=3.38+i*.67
    B(-18.474,-18.45,.185,.867,z-.31,z+.31,wine)
    B(-18.481,-18.472,.23,.832,z-.28,z+.28,i===2?STEEL2:'#a51739')
    B(-18.49,-18.48,.724,.788,z-.18,z+.18,INK2)
    B(-18.497,-18.49,.768,.79,z-.16,z+.16,brass)
    if(i===2)for(let j=0;j<5;j++)B(-18.486,-18.48,.28+j*.068,.306+j*.068,z-.22,z+.22,INK2)
  }
    // One clean cream scalloped cloth that follows the bullnose: the target's counter has no lettering or relief under it.
    {
      const front=u=>{const d=u<3.09?3.09-u:u>5.02?u-5.02:0;return -17.98+Math.sqrt(Math.max(0,.578*.578-d*d))}
      const n=8,u0=2.58,w=(5.53-u0)/n
      for(let i=0;i<n;i++){
        const mid=u0+(i+.5)*w
        const arc=(drop,k)=>Array.from({length:9},(_,j)=>{const a=j*Math.PI/8,u=mid-w/2*cos(a);return [u,drop-.17*sin(a),front(u)+k]})
        for(const [top,drop,k,c] of [[.93,.895,-.012,'#5c0820'],[1.05,.92,0,'#fff3d6']]){
          const edge=arc(drop,k)
          for(let j=0;j<8;j++)quad([edge[j][0],top,edge[j][2]],edge[j],edge[j+1],[edge[j+1][0],top,edge[j+1][2]],c)
        }
      }
    }
  // Foreground Melt House stanchion jewel finials (z 2.6, 4.2, 5.8) + golden hanging ice-cream spoon charm on close post (z 4.2).
  for(const zs of [2.6,4.2,5.8]){
    sphereFac([zs,.99,-16.05],.093,.093,.093,'#9e0c56','#ff3d9c','#ffbae2',10,5)
    gem([zs,1.032,-15.972],.024,.024,.014,'#ffd8f0','#ffffff',5)
    spin(zs,.858,-16.05,10,[[0,.048,'#b56a1d'],[.018,.053,brass],[.036,.048,brassHi],[.046,.044,'#a86018']])
  }
  // Souvenir seals repeat on each demonstration cuff, the take-home packs and the handoff cup.
  const flavour=['#834fdf','#592028','#db0b43','#009aa4','#ff6e06']
  const sleeve=['#c198ff','#ffda91','#ff76b1','#5debcc','#ffce30']
  function seal(u,h,x,r,i){
    const p=(a,b,d=0)=>[u+a*r,h+b*r,x+d*r]
    cap(aroundCircle(10,t=>p(1.12*sin(t),1.12*cos(t),-.02)),p(0,0,.02),brass)
    cap(aroundCircle(9,t=>p(sin(t),cos(t))),p(0,0,.08),'#fff7d6')
    const c=flavour[i]
    if(i===0||i===3)pipe([[.77,-.1],[.58,.13],[.39,.04],[.28,.46],[-.16,.59],[-.54,.34],[-.61,-.13],[-.34,-.48],[.04,-.4],[.2,-.16],[.03,.11],[-.21,0]].map(([a,b])=>p(a,b,.14)),.125*r,c,3)
    else if(i===1){
      gem(p(0,.21,.1),r*.7,r*.47,r*.22,c)
      gem(p(.17,-.21,.1),r*.24,r*.54,r*.19,c)
    }else if(i===2){
      for(const [a,b] of [[-.36,-.21],[.36,-.21],[0,.36]])gem(p(a,b,.13),r*.37,r*.37,r*.22,c,rose)
    }else for(let j=0;j<6;j++)tri(p(0,0,.13),p(.78*sin(j*tau/6),.78*cos(j*tau/6),.13),p(.78*sin(j*tau/6+.83),.78*cos(j*tau/6+.83),.13),c)
  }
    // Five big soft-serve cones in one simple row: one flat colour per scoop so each reads from the queue.
    const cream=[
      ['#7a3fd0','#b378f5','#d9b6ff'],
      ['#e0a95f','#ffe2a8','#fff6dc'],
      ['#c70f66','#ff4296','#ff8cc4'],
      ['#1f9f8c','#66e0c0','#b9fbe4'],
      ['#e08a00','#ffc414','#ffe566']]
    for(let i=0;i<5;i++){
      const u=2.82+.5*i,x=-17.74,h=1.06,[low,base,high]=cream[i]
      spin(u,h,x,9,[[0,.085,'#b96a08'],[.3,.17,'#f7a91e'],[.31,.195,'#ffd45a'],[.355,.19,'#ffc534']],true)
      let ring,colour
      ;[[.34,.17,low],[.38,.25,base],[.44,.235,high],[.47,.16,low],[.51,.205,base],[.56,.175,high],
        [.59,.105,low],[.63,.14,base],[.68,.09,high],[.76,.004,high]].forEach(([y,r,c],j)=>{
        const next=aroundCircle(12,(a,k)=>{const rad=r*(k%2?.93:1.05),b=a+j*.17;return [u+sin(b)*rad,h+y+(j>8?.0:.012*sin(a*2+i)),x+cos(b)*rad]})
        if(j)join(ring,next,colour,c)
        ring=next;colour=c
      })
    }
    // Plain deep-red Melt House tower: the logo cloud and one framed cone print, nothing crossing them.
    B(-20.19,-20.12,.98,3.55,3.09,5.01,'#5c0a2a')
    B(-20.16,-20,1,3.5,3.15,4.95,CHERRY)
    B(-20,-19.985,1,3.5,4.78,4.95,'#8f0c2c')
    decal(meltLogo,256,211,'e',-20,3.66,4.05,1.74,.09,'melt-house-cloud')
    // Stepped gilded frame around the intact cone advertisement print.
    B(-20,-19.96,1.74,2.82,3.64,4.46,CREAM)
    B(-19.97,-19.945,1.78,2.78,3.68,4.42,'#14807c')
    decal(conePrint,288,512,'e',-20,2.28,4.05,.94,.07,'melt-house-cone-print')
  // Warm backlit arched back-wall tub shelves (top: nested scalloped cups, mid: gable carry cartons, bottom: snap-lid tubs).
  B(-20.19,-20.055,1.095,3.049,5.005,5.817,INK2)
  for(let row=0;row<3;row++){
    const h=1.51+row*.409
    B(-20.06,-19.644,h-.047,h,5,5.831,cocoa)
    B(-19.656,-19.628,h-.036,h+.004,5,5.831,brass,true)
    B(-19.634,-19.622,h-.012,h+.004,5.01,5.82,brassHi,true)
    B(-19.994,-19.698,h-.054,h-.032,5.06,5.77,'#ffd985',true)
    for(let j=0;j<3;j++){
      const z=5.147+j*.264,x=-19.79
      const c=sleeve[j],k=flavour[j]
      spin(z,h+.002,x,7,[[0,.116,wine]])
      if(row===1){
        if(j===2){
          // Vacant sold-out spot with tiny brass shelf tag & subtle coaster mark
          B(-19.634,-19.622,h-.032,h-.010,z-.038,z+.038,CREAM)
          continue
        }
        // Faceted gable-top take-home carry carton with pitched cream flap & arched cut-out handle
        B(x-.102,x+.102,h+.005,h+.215,z-.111,z+.111,c)
        quad([z-.111,h+.215,x+.102],[z+.111,h+.215,x+.102],[z+.092,h+.272,x+.022],[z-.092,h+.272,x+.022],cream[j][2],'#fff9e6')
        quad([z-.111,h+.215,x-.102],[z+.111,h+.215,x-.102],[z+.092,h+.272,x-.022],[z-.092,h+.272,x-.022],c,cream[j][2])
        pipe([[z-.082,h+.255,x],[z-.056,h+.318,x],[z+.056,h+.318,x],[z+.082,h+.255,x]],.020,c,5)
        seal(z,h+.098,x+.105,.065,j)
      }else{
        spin(z,h,x,9,[[.007,.076,k],[.148,.108,c],[.176,.110,CREAM],[.196,.111,k]])
        seal(z,h+.092,x+.101,.059,j)
        if(row===2){
          // Nested pleated scalloped souvenir cups stacked 3-high on the top shelf
          for(let m=0;m<2;m++){
            const ring=aroundCircle(12,(a,i)=>[z+.118*sin(a),h+.230+.058*m+(i%2?.018:0),x+.118*cos(a)])
            join(aroundCircle(12,a=>[z+.094*sin(a),h+.178+.058*m,x+.094*cos(a)]),ring,k,m?c:lemon)
            cap(ring,[z,h+.200+.058*m,x],wine)
          }
        }
      }
    }
  }
  // Recessed stainless dipping deck + 4 steel bain-marie wells + tidy chilled topping bowls + brass waffle-cone dispenser + spoon rinse cup.
  B(-18.42,-18.02,1.055,1.072,2.92,4.96,'#bac8d4')
  B(-18.43,-18.01,1.066,1.076,2.91,4.97,'#e8f1f8')
  for(let j=0;j<4;j++){
    const z=3.15+j*.525,x=-18.239
    spin(z,1.062,x,10,[[0,.219,STEEL2],[.031,.211,silver],[.035,.188,CREAM],[.020,.170,INK2]])
    if(j%2)spin(z,1.082,x,9,[[.001,.161,cream[j][0]],[.018,.156,cream[j][1]],[.052,.076,cream[j][2]]])
    else{
      spin(z,1.093,x,9,[[0,.188,'#9392a4'],[.022,.170,silver],[.036,.038,'#d7dfed']])
      pipe([[z,1.125,x],[z,1.162,x]],.028,brass)
    }
  }
  // Tidy chilled topping bowls (ruby berries, golden mango cubes, dark chocolate crisps) beside the scooper.
  for(let i=0;i<3;i++){
    const z=4.98+i*.14,x=-18.30
    spin(z,1.062,x,9,[[0,.052,STEEL2],[.054,.068,silver],[.064,.064,'#f0f6fc'],[.052,.056,INK2]])
    const topCol=[['#c90e3e','#ff6ba8'],['#eb7a08','#ffe366'],['#451828','#9c4b2d']][i]
    for(let k=0;k<4;k++){
      const a=k*tau/4+i*.6
      gem([z+.024*sin(a),1.124+(k%2)*.010,x+.024*cos(a)],.019,.017,.019,topCol[0],topCol[1],5)
    }
    pipe([[z+.01,1.115,x-.01],[z+.048,1.185,x-.025]],.006,brass,4)
  }
  // Stainless spoon rinse cup with gleaming spoons tucked beside the scooper & behind the till (matching 08.png).
  spin(5.42,1.062,-18.17,9,[[0,.068,STEEL2],[.148,.084,silver],[.162,.074,INK2]])
  for(let i=-1;i<=1;i++){
    const p=[5.42+.055*i,1.318+.036*cos(i*2.6),-18.18+.030*i]
    pipe([[5.42,1.14,-18.18],p],.0085,silver,4)
    gem(p,.022,.038,.014,silver,'#ffffff')
  }
  // Angled checkout till tucked inside the north curved end, facing the queue, with glowing buttons and curling chit.
  B(-18.068,-17.742,1.06,1.151,5.252,5.481,PLUM)
  S('box',-17.926,1.196,5.362,.34,.094,.225,brass,false,0,0,-.5)
  S('box',-17.901,1.228,5.362,.315,.053,.217,INK,false,0,0,-.5)
  for(let i=0;i<3;i++)S('box',-17.853,1.242,5.295+.068*i,.081,.019,.057,[aqua,lemon,rose][i],true,0,0,-.5)
  B(-17.753,-17.729,1.101,1.127,5.3,5.418,INK2)
  const ticket=[[1.115,-17.729],[1.134,-17.672],[1.122,-17.635],[1.081,-17.617],[1.066,-17.57]]
  for(let i=1;i<ticket.length;i++)quad([5.31,...ticket[i-1]],[5.408,...ticket[i-1]],[5.408,...ticket[i]],[5.31,...ticket[i]],'#fff5da')

  // ---- EXPRESSIVE SKY-BLUE ALIEN ICE-CREAM SCOOPER (routed to people1 group!) ----
  dst=cast
  {
    const U=5.282,D=-18.746,skin='#42c4d4',skinHi='#8cf4ee',skinLo='#1e7c96',dark='#173359'
    const p=(a,h,d)=>[U+a,h,D+d]
    // Legs & boots
    for(const s of [-1,1]){
      pipe([p(.086*s,.77,0),p(.105*s,.39,-.045),p(.108*s,.104,.02)],[.078,.059,.047],dark,7)
      spin(U+s*.108,.02,D+.04,8,[[0,.086,PLUM,0,0,.14],[.049,.095,dark,0,0,.149],[.13,.057,skin,0,-.022]])
    }
    // Crisp pastel collared shirt + pleated crimson/berry apron + tie bow + brass spoon clasp
    spin(U,.55,D,10,[[0,.22,wine],[.033,.232,brass],[.087,.220,RUBY],[.44,.148,wine],[.63,.164,rose],[.774,.208,CREAM],[.824,.082,'#fff3d4']],true)
    // Pleated crimson apron front facets & crisp pastel collar lapels
    for(let j=-2;j<=2;j++)tri(p(j*.066,.612,.232-.02*j*j),p(j*.066+.052,.612,.220-.022*j*j),p(j*.047,1.024,.152-.012*j*j),rose,RUBY,wine)
    for(const s of [-1,1]){
      // Crisp pointed pastel cream collar lapels framing the neck
      tri(p(0,1.33,.132),p(s*.138,1.29,.122),p(s*.065,1.22,.166),'#fffaf0',CREAM,'#ffe5c4')
      // Back apron bow & red shoulder straps with crisp cream trim piping
      pipe([p(0,1,-.146),p(s*.112,1.053,-.144),p(s*.06,.971,-.157),p(0,1,-.146),p(s*.084,.794,-.223)],.019,CREAM)
      pipe([p(.158*s,1.318,.067),p(.092*s,1.2,.155),p(.074*s,1.091,.152)],.025,RUBY)
      pipe([p(.144*s,1.314,.078),p(.082*s,1.202,.162),p(.066*s,1.094,.160)],.008,CREAM,4)
    }
    // Gleaming brass spoon clasp pin on the apron bib
    pipe([p(-.038,1.156,.172),p(.044,1.236,.178)],.013,brass)
    gem(p(.048,1.242,.180),.028,.038,.020,brass,lemon)
    pipe([p(0,1.327,.036),p(0,1.508,.071)],.072,skin)
    // Sky-blue dewdrop alien head with twin sculpted side ear-fin lobes
    spin(U,1.397,D+.065,12,[[0,.074,skinLo,.053],[.078,.184,skin,.025],[.208,.256,skin],
      [.330,.242,skinHi,-.034,-.032],[.414,.174,aqua,-.088,-.076],[.468,.086,'#c8fff2',-.166,-.107],[.480,.010,skin,-.258,-.142]],true)
    for(const s of [-1,1]){
      sphereFac(p(.220*s,1.552,.038),.088,.098,.086,skinLo,skin,skinHi,8,4)
      gem(p(.258*s,1.576,.082),.022,.028,.014,skinHi,'#ffffff',4)
    }
    // Midnight crescent face mask sculpted cleanly inside cast (zero burger1 dependency!)
    sphereFac(p(.046,1.578,.244),.184,.154,.094,'#140a26','#211338','#352059',12,6,-.22,.28)
    // Wide sparkling amber-gold almond eyes with luminous irises & twin white star catchlights
    for(const [a,h,d,w,tilt] of [[-.014,1.576,.334,.064,-.26],[.158,1.542,.312,.042,.22]]){
      sphereFac(p(a,h,d),w,.036,.022,'#e68a00','#ffcc14','#fff799',8,4,tilt,.18)
      gem(p(a+.012,h+.010,d+.020),.019,.020,.010,'#fffde0','#ffffff',4)
      gem(p(a-.014,h-.008,d+.018),.010,.010,.008,'#ffffff','#fff49a',4)
    }
    // Hovering glassy freckles & warm welcoming smile
    gem(p(-.174,1.561,.255),.018,.020,.016,lemon,'#ffffff')
    gem(p(-.136,1.531,.259),.012,.013,.012,brass,lemon)
    pipe([p(.032,1.474,.278),p(.078,1.460,.282),p(.118,1.474,.276)],.008,'#ff7fa8',4)
    // Crisp folded pastel ivory soda-jerk service cap with crimson stripe
    spin(U-.125,1.798,D+.031,8,[[0,.114,'#a33829'],[.044,.138,CREAM,-.01],[.062,.132,rose,-.026],
      [.142,.188,'#fffdf0',-.052],[.184,.116,'#ffe1bd',-.070]],true)
    gem(p(-.118,1.862,.146),.016,.016,.012,brass,lemon,5)
    // Welcoming arms, gleaming silver hinged ice-cream scoop with white sparkle star, and berry souvenir cup
    const hand=p(.064,1.352,.397),cup=p(.208,1.171,.44),bowl=p(.202,1.456,.470)
    for(const s of [-1,1]){
      const elbow=p(.243*s,s<0?1.113:1.026,.204)
      pipe([p(.143*s,1.312,.008),p(.21*s,1.216,.091),elbow],[.086,.082,.050],'#ffe6bc',7)
      pipe([elbow,s<0?p(-.174,1.163,.304):p(.266,1.064,.358),s<0?hand:cup],[.043,.045,.032],skin,7)
    }
    pipe([p(.008,1.314,.371),bowl],.015,brass)
    pipe([hand,p(.088,1.404,.416),p(.136,1.434,.442)],.012,silver)
    gem(p(.139,1.412,.455),.031,.031,.022,brass,lemon)
    for(let j=0;j<2;j++)pipe([hand,p(.061+j*.035,1.382,.412),p(.047+j*.04,1.368,.428)],.014,aqua)
    spin(bowl[0],bowl[1],bowl[2],10,[[-.048,.075,'#f5f0ff'],[-.031,.079,'#565071'],[.032,.064,silver],[.052,.030,'#ffffff']],true)
    // Gleaming metallic 4-point highlight sparkle on the silver scoop
    gem(p(.216,1.482,.532),.012,.046,.009,'#ffffff')
    gem(p(.216,1.482,.532),.044,.010,.009,'#fffbe0')
    // Souvenir berry cup held in left hand with freshly scooped pink berry ball
    spin(cup[0],cup[1],cup[2],10,[[0,.066,flavour[2]],[.14,.101,sleeve[2]],[.158,.107,CREAM]],true)
    seal(cup[0],cup[1]+.083,cup[2]+.094,.041,2)
    spin(cup[0],1.358,cup[2]+.026,10,[[0,.052,RUBY],[.020,.074,PINK],[.058,.072,'#ffd0ec'],[.082,.038,rose]],true)
    gem(p(.224,1.414,.510),.012,.016,.008,'#ffe6f5','#ffffff',4)
  }

  // ---- JELLY MILK COUNTER & ILLUMINATED GLASS PASTRY/PARFAIT SHOWCASE (z 1.2..2.5) ----
  // The case is drawn 1.6 m long and pressed to 1.22 m, so the lane past the pans stays 1.2 m wide.
  dst=opaque
  const nz=z=>2.55-(2.55-z)*.76,marks=[opaque.p.length,glaze.p.length]
  {
    const B=(x0,x1,h0,h1,z0,z1,c,lit)=>box((x0+x1)/2,Y+(h0+h1)/2,(nz(z0)+nz(z1))/2,x1-x0,h1-h0,nz(z1)-nz(z0),c,0,0,0,lit)
    B(-18.54,-17.46,0,.007,.82,2.58,'#36152f')                             // painted floor contact shadow
    B(-18.45,-17.55,0,.12,.9,2.5,'#4a2f6a')
    B(-18.46,-17.54,.007,.036,.89,2.51,INK2)                               // recessed plinth toe-kick
    B(-17.55,-17.534,.044,.080,.98,2.42,'#877696')                         // brushed steel kickplate rail
    B(-18.46,-17.54,.108,.126,.89,2.51,brass)                              // gilded counter base molding trim
    B(-18.45,-17.57,.12,.95,.9,2.5,JPINK)
    B(-18.55,-17.4,.95,1.0,.85,2.55,CREAM)
    B(-17.42,-17.392,.962,.986,.85,2.55,'#dce6eb')                         // chrome counter edge rail
    const jq=F('e',-17.55,0,0),jf={...jq,q:(k,u,v,n,w,...r)=>jq.q(k,nz(u),v,n,w*.82,...r),disc:(u,...r)=>jq.disc(nz(u),...r),text:(q,u,v,n,w,...r)=>jq.text(q,nz(u),v,n,w*.82,...r)}
    jf.q('box',1.7,.5,.014,1.55,.38,.034,'#7a4ec2')                        // beveled outer lavender molding
    jf.q('box',1.7,.5,.024,1.5,.34,.03,JLILAC)
    jf.q('box',1.7,.325,.036,1.52,.016,.014,'#d9c4ff')                     // plaque lower catchlight rail
    jf.text('JELLY MILK',1.7,.5,.045,1.1,.24,JLILAC,CREAM)
    // Five glowing brass-bezeled warm sconce bubbles along the pink counter fascia (matching 08.png)
    for(let i=0;i<5;i++){
      const zb=1.06+i*.32
      jf.disc(zb,.845,.026,.076,.024,brass)
      jf.q('seed',zb,.845,.046,.056,.056,.028,'#fff4c2',true)
    }
    // Illuminated brass-framed beveled glass pastry/parfait showcase (z 0.95..2.45, h 1.00..1.98)
    const u0=.95,u1=2.45,xb=-18.39,xf=-17.64,xt=-17.84,h0=1.00,h1=1.78,h2=1.96
    // Warm sunlit peach-to-rose backlit interior back panel + frosted marble base deck
    quad([u0,h0+.04,xb+.01],[u1,h0+.04,xb+.01],[u1,h2-.02,xb+.01],[u0,h2-.02,xb+.01],'#d98aa8','#ffdfc4')
    B(-18.41,-17.62,1.0,1.045,.94,2.46,'#ffe8d4')
    B(-17.63,-17.61,1.005,1.045,.94,2.46,brass,true)
    // Mitered golden brass showcase frame posts, chamfered front-top struts & glowing top cornice
    for(const u of [u0,u1]){
      pipe([[u,h0+.02,xb],[u,h2,xb],[u,h2,xt],[u,h1,xf],[u,h0+.02,xf],[u,h0+.02,xb]],.026,brass,6)
      pipe([[u,h1,xf+.012],[u,h2,xt+.012]],.011,brassHi,4)
    }
    pipe([[u0,h2,xb],[u1,h2,xb]],.026,brass,6)
    pipe([[u0,h2,xt],[u1,h2,xt]],.028,brassHi,6)
    pipe([[u0,h1,xf],[u1,h1,xf]],.024,brassHi,6)
    // Warm glowing top interior LED strip & backlit brass-trimmed shelves
    B(-18.28,-17.90,1.925,1.958,.99,2.41,'#fff2b2',true)
    for(const [hh,fx] of [[1.29,-17.69],[1.56,-17.74]]){
      B(-18.36,fx,hh,hh+.022,.98,2.42,'#ffe9cc')
      B(fx-.02,fx+.006,hh-.004,hh+.024,.97,2.43,brass,true)
      B(-18.30,fx-.04,hh-.016,hh,.99,2.41,'#ffdf96',true)
    }
    // Three delectable showcase rows aligned at the glass (top: layered Jelly Milk parfaits, mid: ruby gummies, bottom: golden flan).
    for(let i=0;i<5;i++){
      const z=1.18+i*.26,xTop=-17.92,xMid=-17.86,xBot=-17.85
      // Top shelf: multi-tier glowing pink/peach layered Jelly Milk parfait cup + ruby pearls + domed lid + striped straw
      spin(z,1.584,xTop,10,[
        [0,.052,'#c71e63'],[.038,.058,'#e6347e'],
        [.044,.060,'#ffb88c'],[.098,.068,'#ffd0a6'],
        [.104,.070,'#ff87be'],[.156,.076,'#ffc4e2'],
        [.162,.079,'#fff8eb'],[.178,.082,CREAM]])
      // Tiny glowing berry jelly pearls peeking through the lower cup face
      for(const du of [-.028,0,.028])gem([z+du,1.612,xTop+.056],.011,.011,.008,'#ff3885','#ffe0f0',4)
      // Domed frosted parfait lid with highlight ring & angled pink-and-cream straw
      spin(z,1.762,xTop,10,[[0,.082,'#ffe4f2'],[.032,.072,'#fff5fb'],[.058,.044,'#ffffff'],[.066,.024,'#e8d4ff']])
      pipe([[z,1.815,xTop],[z+.018,1.868,xTop+.024],[z+.036,1.918,xTop+.048]],.0085,PINK,5)
      pipe([[z+.010,1.844,xTop+.013],[z+.024,1.884,xTop+.032]],.0095,CREAM,5)
      // Middle shelf: tilted jewel ruby gummy cubes on crisp cream-gold mini trays with bright specular facets
      spin(z,1.314,xMid,8,[[0,.084,brass],[.008,.080,CREAM]])
      S('box',xMid,1.405,nz(z),.134,.134,.134,RUBY,false,.38,.72,.28)
      gem([z+.024,1.445,xMid+.074],.020,.026,.012,'#ff7ca0','#ffffff',4)
      gem([z-.022,1.385,xMid+.072],.014,.014,.010,'#ff4a7c','#ffc4d8',4)
      // Bottom shelf: squat golden-caramel puddings (flan) on scalloped cream porcelain plates with glossy ruby caps
      spin(z,1.046,xBot,10,[[0,.108,brass],[.010,.116,CREAM],[.020,.104,'#fffaf0']])
      spin(z,1.064,xBot,10,[[0,.088,'#d6841c'],[.058,.084,FLAN],[.102,.074,'#ffcf59'],[.110,.076,'#a30b29'],[.128,.068,JAM],[.144,.044,'#ff3b5c']])
      gem([z+.024,1.196,xBot+.046],.014,.010,.008,'#ff9eb2','#ffffff',4)
    }
    // Translucent beveled glass enclosure panes + crisp GameCube diagonal specular reflection ribbons (shared glaze batch).
    gquad([u0+.02,h0+.04,xf],[u1-.02,h0+.04,xf],[u1-.02,h1,xf],[u0+.02,h1,xf],'#d8f6ff',.13,'#fff8eb',.18)
    gquad([u0+.02,h1,xf],[u1-.02,h1,xf],[u1-.02,h2,xt],[u0+.02,h2,xt],'#ffffff',.22,'#d4f4ff',.16)
    gquad([u0,h0+.04,xb],[u0,h0+.04,xf],[u0,h1,xf],[u0,h1,xb],'#cceeff',.14,'#fff4e0',.16)
    gquad([u1,h0+.04,xf],[u1,h0+.04,xb],[u1,h1,xb],[u1,h1,xf],'#cceeff',.14,'#fff4e0',.16)
    // Diagonal crisp white/aqua specular glass glints across the front and chamfered top glass
    for(const [ua,ub,al] of [[1.10,1.22,.52],[1.26,1.31,.38],[1.88,1.98,.46],[2.18,2.24,.34]]){
      gquad([ua,h0+.09,xf+.004],[ub,h0+.09,xf+.004],[ub+.16,h1-.03,xf+.004],[ua+.16,h1-.03,xf+.004],'#ffffff',al,'#e0fbff',al*.85)
      gquad([ua+.16,h1+.01,xf-.007],[ub+.16,h1+.01,xf-.007],[ub+.21,h2-.01,xt+.016],[ua+.21,h2-.01,xt+.016],'#ffffff',al*1.1,'#fff9e6',al*.9)
    }
  }
  ;[opaque,glaze].forEach((q,n)=>{for(let i=marks[n]+2;i<q.p.length;i+=3)q.p[i]=-nz(-q.p[i])})
  // the half door of the kitchen stands open against the wall; two marks on the floor show where it swings
  B(-18.05,-17.95,0,1.02,.02,.1,INK2);S('seed',-18,1.06,.06,.06,.06,.06,JPINK)
  B(-19.02,-18.07,.2,.92,.045,.085,JPINK);B(-19.02,-18.07,.9,.95,.03,.1,CREAM);B(-19.02,-18.07,.18,.22,.035,.095,brass)
  S('post',-18.55,.6,.095,.15,.02,.15,brass,false,Math.PI/2);S('post',-18.55,.6,.105,.12,.02,.12,CREAM,false,Math.PI/2)
  for(const x of[-18.44,-17.6])B(x,x+.05,.004,.012,.12,1.1,JPINK)

  // Emit the three tight BufferGeometry meshes: opaque Melt House + showcase, people1 scooper, and RGBA glassware.
  const emit=(batch,targetGroup,name,isGlaze=false)=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(batch.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(batch.c,isGlaze?4:3))
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:isGlaze,depthWrite:!isGlaze})
    if(isGlaze)mat.forceSinglePass=true
    const m=new T.Mesh(g,mat)
    m.name=name
    targetGroup.add(m)
  }
  emit(opaque,ctx.groups.burger1,'Melt House • folded sugar, sample counter and pastry case')
  emit(cast,group('people1'),'Melt House • scoop artist')
  group('burger1')
  emit(glaze,ctx.groups.burger1,'Melt House • showcase glass and crystal gleam',true)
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
    // under every dish the small characters of what is in it (park/allergens.mjs)
    items.forEach((label,i)=>{
      a.textAlign='left'
      a.fillText(label,left,178+103*i,W-left-84)
      a.textAlign='right'
      a.fillText(prices[i],W-18,190+103*i)
      allergenRow(a,DISH[label],left+4,205+103*i,17)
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
  const a=F('e',-20.145,0,2.2)                                         // on the wall; the kitchen door is south of it
  a.q('box',0,2.3,-.03,1.72,2.32,.04,INK2)                               // stepped outer shadow backing
  a.q('box',0,2.3,0,1.6,2.2,.04,'#4a1d6b')
  a.q('box',0,3.44,.015,1.66,.10,.07,JPINK)                              // pink top cornice cap
  a.q('seed',-.15,3.1,.02,.75,.55,.03,JPINK);a.q('seed',.5,1.85,.02,.5,.4,.03,YEL)                // colour blobs behind
  a.q('half',-.05,2.0,.05,1.0,.75,.04,CREAM)                                                      // arch window
  a.q('box',-.05,2.0,.05,1.0,.01,.04,CREAM)
  pip('e',-20.1,2.35,2.15,.34,'portrait')
  a.q('flute',.25,1.9,.12,.1,.3,.1,'#ffc2dc');a.q('post',.25,2.07,.12,.11,.04,.11,JLILAC)             // cup in hand
  beam([-20.1,Y+2.05,2.45],[-20.1,Y+2.3,2.5],.012,PINK)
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
      for(let q=0;q<5;q++){const t=q*tau/5+s+k;S('stone',x+cos(t)*.38,hh+.18,z+sin(t)*.38,.2,.18+.06*randomAt(k+s+q),.2,[LEAF,'#a6ec6a','#47a67c'][(q+s)%3])}}
    S('seed',x,H+.12,z,.15,.15,.15,PINK,true)
  })
  // canopy frame tying the towers, with a lit lime strip
  for(const z of [3.6,8.2])beam([-33.2,Y+3.8,z],[-26.0,Y+3.15,z],.045,'#3b2a5e')
  for(const x of [-33.2,-29.6,-26.0])beam([x,Y+3.8-(x+33.2)*.09,3.6],[x,Y+3.8-(x+33.2)*.09,8.2],.045,'#3b2a5e')
  // front planter beds along the north edge (facing the Loop) and a low bed on the east edge
  B(-35,-23,top,top+.5,10.2,10.9,'#5a3b2f');B(-35,-23,top+.5,top+.55,10.2,10.9,TEAL)
  for(let i=0;i<9;i++)plant(-34.4+i*1.3,top+.5,10.55,.55+.12*randomAt(i),i%3)
  B(-23.3,-22.5,top,top+.45,1.4,10.0,'#5a3b2f')
  for(let i=0;i<7;i++)plant(-22.9,top+.45,1.8+i*1.2,.4+.1*randomAt(i+4),(i+1)%3)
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
  for(let i=0;i<8;i++)nf.q('box',-3.0+i*.86,.5,.02,.5,.28,.03,i%2?LIME:CYAN,false,randomAt(i)*.2-.1)
 }
 // =========================================================================================================
 // 5. QUEUE, ORDER AND PICKUP, SANDWICH BOARDS, THE FLOATING STACK
 // =========================================================================================================
 {
  // stanchions with pink rope along the east edge of the lane, open from the wall to z 2.6 and from z 7.4 to the oven, so people walk on with their tray to the tables
  const posts=[]
  for(let z=2.6;z<=7.5;z+=1.6)posts.push(z)
  posts.forEach(z=>{
    S('post',-16.05,.0035,z,.145,.007,.145,'#36152f')                     // painted floor contact shadow
    S('post',-16.05,.024,z,.112,.034,.112,INK2)                           // weighted stanchion base disc
    S('post',-16.05,.048,z,.058,.018,.058,'#c8d6de')                      // chrome base collar
    rod(-16.05,z,0,.95,.03,INK2)
    S('post',-16.05,.876,z,.042,.024,.042,'#f2c155')                      // brass rope collar
    S('post',-16.05,.922,z,.046,.022,.046,'#d8e3e8')                      // chrome finial neck ring
    S('seed',-16.05,.99,z,.084,.084,.084,PINK)
  })
  for(let i=1;i<posts.length;i++)for(let k=0;k<4;k++){
    const point=t=>[-16.05,Y+.876-.063*sin(t*Math.PI),posts[i-1]+1.6*t]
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
  aframe(-15.38,5.2,JLILAC,'JELLY MILK',['PUDDING','GUMMY  CUP'],'jelly')
  aframe(-15.38,3.2,RED,'MELT HOUSE',['SCOOPS THAT','HIT HOME'],'melt')
  // order kiosk header (L4/E at x -15.3..-14.7, z 1.5..2.5, h 1.8)
  B(-15.38,-14.62,0,.007,1.42,2.58,'#36152f')                            // painted floor contact shadow
  B(-15.32,-14.68,1.8,2.05,1.45,2.55,INK)
  for(const [f,x] of [['w',-15.33],['e',-14.67]]){const k=F(f,x,0,2.0);k.text('ORDER HERE',0,1.93,.01,.95,.2,PINK,CREAM)}
  B(-15.3,-14.7,1.2,1.5,1.53,2.5,INK2);B(-15.31,-15.27,1.25,1.45,1.55,2.45,CYAN,true)    // tablet face toward the lane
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
  // Set the mount slightly west to frame the whole pendant from the order rail.
  const SZ=10.92,SX=-17.04
  burger(SX,2.95,SZ,.905,true)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(stackPos,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(stackRGB,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(stackUV,2))
  geometry.setIndex(stackIndex)
  const stacks=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true}))
  stacks.name='Dripburger · pendant and samples'
  ctx.groups.burger1.add(stacks)
  // M03 Sky Canteen pendant: isolated upper molded amber bun dome (1.81 m across, 0.616 m rise, 5.69 m wrap, 9 profile steps).
  const bunGeo=new T.BufferGeometry()
  bunGeo.setAttribute('position',new T.Float32BufferAttribute(bunPos,3))
  bunGeo.setAttribute('color',new T.Float32BufferAttribute(bunRGB,3))
  bunGeo.setAttribute('uv',new T.Float32BufferAttribute(bunUV,2))
  bunGeo.setIndex(bunIndex)
  bunGeo.computeVertexNormals()
  // Weld U=0/U=1 seam normals and pin axial pole normals so no vertical lighting crease or polar pinch appears.
  const bunNrm=bunGeo.attributes.normal
  for(let i=0;i<bunCols;i++){bunNrm.setXYZ(i,0,-1,0);bunNrm.setXYZ((bunRows-1)*bunCols+i,0,1,0)}
  for(let j=1;j<bunRows-1;j++){
    const a=j*bunCols,b=a+bunCols-1
    const nx=bunNrm.getX(a)+bunNrm.getX(b),ny=bunNrm.getY(a)+bunNrm.getY(b),nz=bunNrm.getZ(a)+bunNrm.getZ(b)
    const len=Math.hypot(nx,ny,nz)||1
    bunNrm.setXYZ(a,nx/len,ny/len,nz/len);bunNrm.setXYZ(b,nx/len,ny/len,nz/len)
  }
  bunNrm.needsUpdate=true
  const bunTex=(url,colorSpace)=>{
    const t=loader.load(url,requestRedraw)
    t.colorSpace=colorSpace;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=4
    return t
  }
  const bunMat=new T.MeshStandardMaterial({
    color:'#dcdcdc',
    vertexColors:true,
    map:bunTex(bunModArt,T.SRGBColorSpace),
    roughnessMap:bunTex(bunRoughArt,T.NoColorSpace),
    emissive:'#ffffff',emissiveIntensity:.42,
    roughness:1.0,
    metalness:0.0,
    normalMap:bunTex(bunNormalArt,T.NoColorSpace),
    normalScale:new T.Vector2(.45,.45)
  })
  bunMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
  bunMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
  const bun=new T.Mesh(bunGeo,bunMat)
  bun.name='Dripburger · pendant upper bun (M03)'
  ctx.groups.burger1.add(bun)
  for(const dz of [-.47,.47]){
    rod(SX,SZ+dz,4.25,4.8,.034,CHEESE)
    S('post',SX,4.402,SZ+dz,.068,.05,.068,'#d98d06')                  // toasted brass bun-top mounting collar
    S('post',SX,4.438,SZ+dz,.054,.022,.054,'#ffde79')
    S('post',SX,4.77,SZ+dz,.09,.05,.09,PLUM)                         // ceiling mount escutcheon
  }
  B(SX-.11,SX+.11,4.72,4.80,SZ-.54,SZ+.54,'#790e2d')                     // pendant ceiling canopy boss
  B(SX-.05,SX+.05,4.704,4.722,SZ-.42,SZ+.42,'#61ffd1',true)              // matching mint-cyan canopy strip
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
    const z=Z0+.12+k*.34+randomAt(i*3+k)*.05,x=xm-.2+randomAt(i*5+k+1)*.1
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

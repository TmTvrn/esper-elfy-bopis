// Art Room (#45) seat: art-products. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Presentation only: nothing here touches the 3,629-row schedule, stock.json or the 204 / 690 inventory. Every piece is a
// blockout translation of a chosen image, kept inside food service: Star Post (the snack checkout, level 0) and the Sky
// Canteen (level 1). Guests at Star Post come in from the west, so the east-wall pieces face -x; Sky Canteen guests
// face the menu wall from the east, so those pieces face +x.
//   Chromabyte platform ......... Products #7   Star Post south-east corner  (-9.0, 1.95)
//   Bluebellion + Citralore jars  Products #4/#9 above S1/W beside Quantum Cookies (-7.5, 2.2..3.6)
//   Ghost Cream freezer chest ... Products #14   Star Post frozen chest      (-9.45, 6.2)
//   Icespore slush machine ...... Products #16   Sky Canteen north end of the menu wall (-19.95, 11.0)
//   Bloom Tonic + Fireroot cooler Products #2/#12-13  Sky Canteen north wall (-16.95, 11.45)
//   Jelly Milk dessert cart ..... Studio #85/#28 Sky Canteen by the order kiosk
//   Daily Pour cobalt cup ....... Studio #25/#76 + Products #11  Sky Canteen south end of the menu wall
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'

const PI=Math.PI, INK='#231d40', IVORY='#fff2cd'
const W=-PI/2   // sign / disc angle that faces west (-x); +PI/2 faces east
const Y0=ctx.D.levels['0']+.08, Y1=ctx.D.levels['1']+.08

export default function build(){
 const {box,put,beam,sign,group}=ctx
 // Cylinder whose axis runs along plan x (a disc that faces west or east). r is the radius, t the thickness.
 const discX=(x,y,z,r,t,c,lit=false)=>put('post',x,y,z,r,t,r,c,0,0,PI/2,lit)
 const col=(x,y,z,r,h,c,lit=false)=>put('post',x,y+h/2,z,r,h,r,c,0,0,0,lit)   // y is the bottom
 const ball=(x,y,z,rx,ry,rz,c,lit=false,kind='round')=>put(kind,x,y,z,rx,ry,rz,c,0,0,0,lit)

 // ---------------------------------------------------------------------------------------------------------------
 // Star Post · Chromabyte platform display (Products #7, preferred). Plant and package on a small glass platform,
 // spare stock in an open cabinet underneath. Terminates the south aisle like a small weenie, 1.3 m from the wall.
 // ---------------------------------------------------------------------------------------------------------------
 group('details0')
 {
  // The Site rock outcrop pokes into the corner up to z 1.05 (x -9.7..-7.8), so the plinth starts at z 1.3.
  const cx=-9.0, cz=1.95, L=1.3, SKIN='#98305f', SKIN2='#7c2450', BODY='#f1e6cf', DEEP='#3a2060', POUCH='#4a1d70'
  const GREEN='#8fd13a', GOLD='#ffb52e', MAGENTA='#e0307f', CREAM='#ffe7b0', GLASS='#9a6cff', GLOW='#d4b8ff', RED='#d93f45'
  const slabY=Y0+.78
  // open stock cabinet: two sides, back, floor, deck, one shelf
  box(cx,Y0+.04,cz,.9,.08,L+.04,DEEP)
  for(const s of [-1,1])box(cx,Y0+.39,cz+s*L/2,.9,.74,.05,BODY)
  box(cx+.42,Y0+.39,cz,.05,.74,L,DEEP)
  box(cx,Y0+.765,cz,.94,.05,L+.08,BODY)
  box(cx+.02,Y0+.385,cz,.84,.03,L-.05,BODY)
  box(cx-.46,Y0+.04,cz,.02,.04,L+.06,GLOW,0,0,0,true)                 // lit kick strip along the west foot
  // stock under the platform: twelve pouches in two rows, each with its tricolour window and cream logo bar
  for(const [row,y] of [[0,Y0+.085],[1,Y0+.42]])for(let i=0;i<6;i++){
   const z=cz-.5+i*.2, h=.25
   box(cx-.12,y+h/2,z,.1,h,.17,POUCH)
   box(cx-.12,y+h-.012,z,.105,.024,.175,DEEP)
   box(cx-.175,y+h*.88,z,.012,.035,.13,CREAM)
   put('seed',cx-.172,y+h*.45,z,.012,.06,.06,[RED,GREEN,GOLD][(i+row)%3])
  }
  // the glass slab and its glowing rim
  box(cx,slabY+.01,cz,1.0,.08,L+.1,GLASS)
  box(cx-.5,slabY+.01,cz,.02,.05,L+.12,GLOW,0,0,0,true)
  box(cx,slabY-.035,cz,.94,.012,L,GLOW,0,0,0,true)
  // the big pouch (south half of the slab): purple, tricolour window, cream wordmark
  {
   const px=cx+.08, pz=cz-.36, ph=.6, pw=.4, pd=.16, py=slabY+.05
   box(px,py+ph/2,pz,pd,ph,pw,POUCH)
   box(px,py+ph-.02,pz,pd+.01,.04,pw+.01,DEEP)
   put('seed',px-pd/2-.002,py+ph*.42,pz,.012,.15,.15,'#2a1040')
   for(const [dz,dy,c,r] of [[-.07,.05,GREEN,.07],[.06,.07,RED,.065],[-.01,-.055,GOLD,.075],[.08,-.06,GREEN,.045],[-.09,-.06,MAGENTA,.045]])
     put('seed',px-pd/2-.012,py+ph*.42+dy,pz+dz,.016,r,r*1.15,c)
   sign('Chromabyte',px-pd/2-.006,py+ph*.83,pz,pw*.92,pw*.92*.22,POUCH,W,CREAM)
   put('tri',px-pd/2-.005,py+ph*.68,pz-.13,.02,.05,.16,'#1fd1c3',0,0,0,true)   // teal swoosh
  }
  // the small grid disc and the sliced tuber (north half of the slab). Cut face toward the aisle, trefoil section.
  {
   const tx=cx+.02, tz=cz+.37, ty=slabY+.05
   put('post',tx,ty+.018,tz,.3,.036,.3,'#8db0ff')
   put('band',tx,ty+.04,tz,.3,.3,.3,'#d9e6ff',PI/2,0,0,true)
   const lobes=[[0,.2,MAGENTA],[-.1,.04,GREEN],[.1,.04,GOLD]]   // [dz, dy, cut colour]
   lobes.forEach(([dz,dy,c],i)=>{
    put('stone',tx+.24,ty+.19+dy,tz+dz,.28,.12,.12,i?SKIN:SKIN2,0,.2*(i-1),0)   // scaly skin body, running back from the cut
    ball(tx-.035,ty+.19+dy,tz+dz,.03,.1,.1,c)                                      // cut face lobe
    for(let k=0;k<3;k++){const a=tau*k/3+i;ball(tx-.065,ty+.19+dy+.035*sin(a),tz+dz+.035*cos(a),.008,.012,.012,'#5a1a3a',false,'seed')}
   })
   ball(tx+.15,ty+.19,tz,.12,.16,.17,SKIN2,false,'stone')
   // curling stalks that end in gold hex gems
   for(const [dz,dh] of [[-.09,.4],[.07,.48],[.16,.32]]){
    beam([tx+.2,ty+.33,tz+dz*.6],[tx+.24,ty+.33+dh*.55,tz+dz*1.3],.012,'#6a8f3a')
    beam([tx+.24,ty+.33+dh*.55,tz+dz*1.3],[tx+.2,ty+.33+dh,tz+dz*1.8],.01,'#6a8f3a')
    put('stone',tx+.2,ty+.35+dh,tz+dz*1.8,.04,.05,.04,'#ffd23a',0,.5,0,true)
   }
   for(let k=0;k<5;k++)box(tx-.1-.03*(k%2),ty+.012,tz-.2+k*.1,.025,.02,.025,[GOLD,RED,GREEN][k%3])  // crumbs
  }
  // header board on two back posts, plus a lit trefoil topper that reads down the whole south aisle
  for(const s of [-1,1])beam([cx+.46,Y0,cz+s*(L/2+.1)],[cx+.46,Y0+2.95,cz+s*(L/2+.1)],.035,INK)
  sign('Chromabyte',cx+.44,Y0+2.72,cz,L+.2,.46,POUCH,W,CREAM)
  box(cx+.45,Y0+2.98,cz,.04,.06,L+.3,GLOW,0,0,0,true)
  ball(cx+.44,Y0+3.28,cz-.2,.21,.21,.21,GREEN,true)
  ball(cx+.44,Y0+3.28,cz+.2,.21,.21,.21,GOLD,true)
  ball(cx+.44,Y0+3.6,cz,.21,.21,.21,MAGENTA,true)
  sign('Tricolor crisps',cx+.43,Y0+2.38,cz,1.1,.2,DEEP,W,GOLD)
 }

 // ---------------------------------------------------------------------------------------------------------------
 // Star Post · jam billboard above the S1/W cold wall, over Quantum Cookies (Products #4 middle jar with its lightning
 // seal, #9 Citralore jar beside it as a separate brand). Oversized so it reads from the aisle; the real jars stay on the shelf.
 // ---------------------------------------------------------------------------------------------------------------
 {
  const x=-7.55, top=Y0+2.1
  box(x+.12,top+.02,2.9,.55,.04,2.5,IVORY)                       // shelf board on top of the cold wall
  box(x+.36,top+.5,2.9,.04,.95,2.5,'#2e2a6e')                    // backboard
  box(x+.335,top+.96,2.9,.02,.04,2.5,'#9aa8ff',0,0,0,true)
  // Bluebellion: deep blue-violet jar, pale label, black lid, lightning-bolt tamper seal
  {
   const z=2.15, r=.25
   col(x,top+.04,z,r,.5,'#4b3fb0')
   col(x,top+.2,z,r+.006,.2,'#cfd8ff')
   col(x,top+.54,z,r+.006,.07,'#1e1a2b')
   sign('Bluebellion',x-r-.01,top+.3,z,.4,.1,'#cfd8ff',W,'#2b2a8c')
   box(x-r-.01,top+.62,z,.012,.15,.06,'#ffd23a',0,0,.3,true)
   box(x-r-.012,top+.57,z+.025,.012,.12,.05,'#ffd23a',0,0,-.45,true)
  }
  // Citralore: amber jar with a clip lid and a peach label carrying the teal peel mark
  {
   const z=3.65, r=.25
   col(x,top+.04,z,r,.48,'#f2a23c')
   col(x,top+.2,z,r+.006,.2,'#f7a48c')
   col(x,top+.52,z,r+.02,.05,'#e9fbff')
   box(x,top+.58,z,.07,.08,.04,'#aac3c8')
   beam([x-r-.02,top+.52,z+.14],[x-r-.02,top+.3,z+.2],.012,'#aac3c8')
   discX(x-r-.014,top+.28,z,.075,.014,'#27a39a',true)
   sign('Citralore',x-r-.01,top+.17,z,.4,.09,'#f7a48c',W,'#7a2f3a')
  }
  sign('Jam shelf',x+.33,top+.83,2.9,1.2,.2,'#2e2a6e',W,'#cfd8ff')
 }

 // ---------------------------------------------------------------------------------------------------------------
 // Star Post · Ghost Cream freezer chest (Products #14): simple white packaging, the ghost, and a spiral lid that
 // repeats the soft-serve swirl underneath. Stocked in the snack-area frozen chest.
 // ---------------------------------------------------------------------------------------------------------------
 {
  const cx=-9.55, cz=6.2, WH='#f6f1fa', LAV='#bfa0e3', LAV2='#d9c2f2'
  box(cx,Y0+.46,cz,.9,.78,2.0,WH)
  box(cx-.04,Y0+.06,cz,.8,.1,1.9,'#8e77b8')
  box(cx,Y0+.8,cz,.96,.07,2.06,LAV)
  box(cx,Y0+.62,cz,.78,.06,1.88,'#5a4a86')                       // inner well edge
  // the stock: two lines of cups, each wearing its spiral lid
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const x=cx+s*.2, z=cz-.75+i*.3
   put('flute',x,Y0+.68,z,.085,.14,.085,WH,PI,0,0)
   col(x,Y0+.745,z,.09,.03,LAV)
   col(x,Y0+.775,z,.065,.03,LAV2)
   put('spire',x,Y0+.865,z,.04,.1,.04,LAV)
   put('seed',x-.082,Y0+.7,z-.02,.008,.014,.008,'#1a1626');put('seed',x-.082,Y0+.7,z+.02,.008,.014,.008,'#1a1626')
  }
  // two sliding glass panes, left slightly proud of the other
  box(cx,Y0+.865,cz-.5,.84,.025,.95,'#cdeff2')
  box(cx+.02,Y0+.9,cz+.5,.84,.025,.95,'#cdeff2')
  sign('Ghost Cream',cx-.485,Y0+.42,cz,1.0,.2,WH,W,'#2b2340')
  // hanging cup: a giant ghost cup with the spiral lid, readable from the queue
  const hy=Y0+3.0
  beam([cx,Y0+4.5,cz],[cx,hy+.9,cz],.018,INK)
  put('flute',cx,hy+.28,cz,.36,.58,.36,WH,PI,0,0)
  for(let i=0;i<4;i++)col(cx,hy+.55+i*.09,cz,[.37,.29,.21,.13][i],.1,i%2?LAV2:LAV)
  put('spire',cx,hy+1.05,cz,.07,.2,.07,LAV)
  put('stone',cx,hy+1.23,cz,.09,.09,.09,'#b98cff',0,0,0,true)
  // ghost glyph: dark outline with the white body inside, two eyes and a mouth
  const gx=cx-.31
  put('half',gx,hy+.25,cz,.28,.26,.02,'#1a1626',0,PI/2,0);box(gx,hy+.15,cz,.02,.2,.28,'#1a1626')
  put('half',gx-.004,hy+.25,cz,.22,.22,.02,WH,0,PI/2,0);box(gx-.004,hy+.15,cz,.02,.2,.22,WH)
  for(const s of [-1,1])put('seed',gx-.014,hy+.28,cz+s*.045,.006,.02,.014,'#1a1626')
  put('seed',gx-.014,hy+.22,cz,.006,.012,.02,'#1a1626')
  sign('Ghost Cream',cx-.3,hy+.44,cz,.4,.08,WH,W,'#2b2340')
 }

 // ---------------------------------------------------------------------------------------------------------------
 // Sky Canteen (level 1) · customer snack and drink pieces. Guests stand east of the L4/W menu wall (x -20.2).
 // ---------------------------------------------------------------------------------------------------------------
 group('details1')
 // Icespore slush machine (Products #16): droplet reservoir with a glowing mushroom mark, chrome drip tray, glowing slush.
 // Faces east, toward the queue. Enlarged to counter-showpiece size so the glow reads across the Canteen.
 {
  const x=-19.95, z=11.0, VI='#3b2a9a', CY='#46dff0', CH='#c3ccd6', k=1.3
  box(x,Y1+.5,z,.8,1.0,1.3,'#9b4964')
  box(x,Y1+1.02,z,.86,.05,1.36,'#36ae97')
  box(x,Y1+1.03,z-.64,.9,.02,.04,CY,0,0,0,true)                      // lit edge strip on the counter top
  box(x-.08,Y1+1.02+.36*k,z,.5*k,.72*k,.62*k,VI)                      // machine body
  box(x+.1,Y1+1.02+.5*k,z,.12,.5*k,.5*k,'#2a1d66')                   // proud front panel
  ball(x+.17,Y1+1.02+.98*k,z-.1,.2*k,.24*k,.2*k,CY,true,'seed')       // droplet bulb on the front
  put('spire',x+.17,Y1+1.02+1.34*k,z-.1,.19*k,.34*k,.19*k,CY,0,0,0,true)
  box(x+.375,Y1+1.02+.98*k,z-.1,.03,.2*k,.05,'#ffffff',0,0,0,true)    // mushroom mark: stem and cap
  put('half',x+.375,Y1+1.02+1.1*k,z-.1,.03,.1*k,.2*k,'#ffffff',0,0,0,true)
  box(x+.17,Y1+1.02+.72*k,z+.27*k,.1,.66*k,.2*k,'#9ad7ff',0,0,0,true)  // slush reservoir window beside it
  put('stone',x+.17,Y1+1.02+1.1*k,z+.27*k,.09*k,.07*k,.09*k,'#e9fbff',0,0,0,true)
  box(x+.27,Y1+1.02+.3*k,z-.1,.14,.08,.34,'#ffd23a')                  // dispense handle
  box(x+.3,Y1+1.1,z-.1,.4,.03,.55,CH)                                 // drip tray
  put('flute',x+.34,Y1+1.2,z-.1,.075,.14,.075,'#e9fbff',PI,0,0)
  ball(x+.34,Y1+1.26,z-.1,.068,.05,.068,CY,true,'seed')               // glowing slush in the branded cup
  sign('Icespore',x+.405,Y1+.62,z,1.05,.24,VI,PI/2,'#7fe8ff')
  box(x+.395,Y1+.82,z,.01,.03,1.05,CY,0,0,0,true)
 }
 // Bloom Tonic bottles and Fireroot tubs in a grab-and-go cooler on the north wall (Products #2, #12-13)
 {
  const x0=-18.7, x1=-15.2, z=11.45, d=.8, W0=-16.95
  box(W0,Y1+.05,z,x1-x0,.1,d,'#5a2c47')
  box(W0,Y1+1.95,z,x1-x0,.1,d,'#9b4964')
  for(const x of [x0,x1])box(x,Y1+1.0,z,.06,1.9,d,'#9b4964')
  box(W0,Y1+1.0,z+d/2-.02,x1-x0,1.9,.04,'#3a2230')
  for(const y of [.62,1.12,1.62])box(W0,Y1+y,z,x1-x0-.1,.025,d-.1,'#c3ccd6')
  // Bloom Tonic: peach-pink bottle, pink label, clear neck, petals in the drink (top two shelves)
  for(const y of [1.12,1.62])for(let i=0;i<14;i++){
   const bx=x0+.2+i*.245, bz=z-.12
   col(bx,Y1+y+.014,bz,.04,.17,'#f4a58d')
   col(bx,Y1+y+.06,bz,.0415,.08,'#ffd6e6')
   col(bx,Y1+y+.185,bz,.016,.09,'#dff4f0')
   col(bx,Y1+y+.275,bz,.021,.015,'#e8e8f0')
   put('stone',bx,Y1+y+.1,bz,.015,.012,.015,i%2?'#ff7aa8':'#a98be8')
  }
  // Fireroot: clear tub of red kimchi-like strips, kraft sleeve, clear lid (middle shelf)
  for(let i=0;i<12;i++){
   const bx=x0+.2+i*.28, bz=z-.1
   col(bx,Y1+.636,bz,.09,.11,'#d4442b')
   col(bx,Y1+.66,bz,.094,.05,'#c9a26c')
   col(bx,Y1+.746,bz,.092,.02,'#f2f4f4')
  }
  // pale lit glass doors with the Bloom Tonic petal mark and the Fireroot flame
  box(W0,Y1+1.0,z+d/2+.005,x1-x0-.1,1.78,.012,'#cdeff2',0,0,0,true)
  sign('Grab & go',W0,Y1+2.25,z-d/2,2.4,.4,'#36ae97',0,'#fff1c4')
  box(W0,Y1+1.9,z-d/2+.04,x1-x0,.04,.06,'#fff1c4',0,0,0,true)
 }
 // Jelly Milk dessert cart (Studio #85, #28): clear pudding cups with red heart gummies, kept apart from the blue drink
 {
  const x=-17.2, z=0.9
  box(x,Y1+.48,z,.8,.96,1.5,'#7a3a6a')
  box(x,Y1+.99,z,.86,.06,1.56,'#36ae97')
  for(let i=0;i<5;i++){
   const cz=z-.58+i*.29
   col(x,Y1+1.02,cz,.095,.1,'#fbe39a')
   put('flute',x,Y1+1.1,cz,.1,.13,.1,'#e9fbff',PI,0,0)
   ball(x,Y1+1.18,cz,.065,.032,.065,'#e8283c',true,'seed')
  }
  box(x,Y1+1.62,z,.04,.9,.04,INK)
  sign('Jelly Milk',x+.01,Y1+2.0,z,1.3,.34,'#7a3a6a',PI/2,'#ffd6e6')
  ball(x+.03,Y1+1.62,z-.55,.07,.065,.07,'#e8283c',true,'seed')
 }
 // Daily Pour cobalt cup (Studio #25/#76, Products #11): speckled blue donut stand, cobalt bowl with a cream pour. No "coffee" in the name.
 {
  const x=-19.9, z=.85, BL='#8fb1d4'
  put('post',x,Y1+.06,z,.4,.12,.4,BL)
  const ring=new T.Mesh(new T.TorusGeometry(.26,.14,8,18),new T.MeshStandardMaterial({color:BL,flatShading:true}))
  ring.position.copy(V(x,Y1+.5,z));ring.rotation.y=PI/2;ctx.groups.details1.add(ring)
  put('post',x,Y1+.98,z,.38,.1,.38,BL)
  put('dome',x,Y1+1.06,z,.46,.2,.46,'#1b3f9a',PI,0,0)
  put('post',x,Y1+1.066,z,.43,.012,.43,'#2f66e0',0,0,0,true)
  put('band',x,Y1+1.075,z,.17,.17,.17,'#f3e6c8',PI/2,0,0,true)
  beam([x,Y1+1.07,z],[x,Y1+1.65,z],.016,'#fff1d6',true)
  sign('Daily Pour',x+.1,Y1+1.95,z,.9,.26,'#f08a32',PI/2,'#2c1a3a')
 }
}

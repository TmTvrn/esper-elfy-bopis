// Art Room (#45) seat: art-products. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Presentation only: nothing here touches the 3,629-row schedule, stock.json or the 204 IDs / 690 units.
//
// Steven's direction: all packaged food and drink sits together in one small food court beside the Sky Canteen and Canopy
// dining, and the vegetarian burger place (Sprout Riot) keeps Melt House ice cream and Jelly Milk side by side as its desserts.
//
//  PANTRY ROW (level 1 plaza, x -26.2..-17.7, z 12.4..16.0, against the north wall of the Sky Canteen)
//    The plaza north of L4 is a grey floor with a free pocket between the west lift lobby (x <= -26.6), the bench at
//    (-19.2, 13), the Spindle screen (x >= -17.6, z 14), the grove (z >= 19) and the 14.2 m hub ring (every piece is more
//    than 21 m from the spring centre). It keeps a 1.6 m shopping aisle (z 13.2..14.8) and a 3 m through lane north of it.
//    Back row (z 12.4..13.0, faces north): bottled-drink coolers (Bloom Tonic, Fireroot, Cap Fizz, Moonmilk, Petalwhip)
//      and the Prismmilk endcap.
//    Front row (z 14.8..15.7, faces south): Chromabyte platform, snack and jam gondola (Licoria, Mintkind, Embercup,
//      Bluebellion, Citralore), Ghost Cream freezer, Icespore counter, Daily Pour cup stand.
//    Shared language: plum body, teal top, ivory sign plates, a header rail with teal / ivory / orange pennants, one
//    "Pantry Row" sign. Brand pieces keep their own colours.
//  SPROUT RIOT (Sky Canteen, the L4/W menu wall at x -20.8..-20.2): Melt House dessert counter with a vertical menu at
//    the north end (-20.5, 11.05) and the Jelly Milk cart beside it (-19.1, 11.3).
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'

const PI=Math.PI, INK='#231d40', IVORY='#fff2cd', PLUM='#9b4964', TEAL='#36ae97', ORANGE='#ff964d'
const Y1=ctx.D.levels['1']+.08

// A frame places geometry authored around a local origin (front faces -x, back +x, lz across) at plan (nx, nz) turned
// phi radians anticlockwise seen from above: phi 0 faces west, PI/2 south, PI east, -PI/2 north.
function frame(nx,nz,phi){
 const c=cos(phi), s=sin(phi), qY=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),phi)
 const P=(lx,lz)=>[nx+lx*c-lz*s, nz+lx*s+lz*c]
 const put=(kind,x,y,z,w,h,d,col,rx=0,ry=0,rz=0,lit=false)=>{
  const [X,Z]=P(x,z)
  const ql=rx?.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))
  ctx.put(kind,X,y,Z,w,h,d,col,qY.clone().multiply(ql),0,0,lit)
 }
 const box=(x,y,z,w,h,d,col,rx,ry,rz,lit)=>put('box',x,y,z,w,h,d,col,rx,ry,rz,lit)
 const beam=(a,b,r,col,lit=false)=>{const [x1,z1]=P(a[0],a[2]),[x2,z2]=P(b[0],b[2]);ctx.beam([x1,a[1],z1],[x2,b[1],z2],r,col,lit)}
 const sign=(str,x,y,z,w,h,col,angle,fg)=>{const [X,Z]=P(x,z);ctx.sign(str,X,y,Z,w,h,col,angle+phi,fg)}
 const col=(x,y,z,r,h,c,lit=false)=>put('post',x,y+h/2,z,r,h,r,c,0,0,0,lit)       // y is the bottom
 const discX=(x,y,z,r,t,c,lit=false)=>put('post',x,y,z,r,t,r,c,0,0,PI/2,lit)      // disc facing the front
 const ball=(x,y,z,rx,ry,rz,c,lit=false,kind='round')=>put(kind,x,y,z,rx,ry,rz,c,0,0,0,lit)
 const mesh=(o,x,y,z)=>{const [X,Z]=P(x,z);o.position.copy(V(X,y,Z));o.rotation.y+=phi;ctx.groups.details1.add(o)}
 return {put,box,beam,sign,col,discX,ball,mesh,P}
}
const W=-PI/2   // sign angle that faces the authored front (west)

// ---- Chromabyte platform display (Products #7) --------------------------------------------------------------------
function chromabyte(F,B){
 const {box,put,beam,sign,ball}=F
 const cx=0, cz=0, L=1.3, SKIN='#98305f', SKIN2='#7c2450', BODY='#f1e6cf', DEEP='#3a2060', POUCH='#4a1d70'
 const GREEN='#8fd13a', GOLD='#ffb52e', MAGENTA='#e0307f', CREAM='#ffe7b0', GLASS='#9a6cff', GLOW='#d4b8ff', RED='#d93f45'
 const slabY=B+.78
 // open stock cabinet underneath: two sides, back, floor, deck, one shelf
 box(cx,B+.04,cz,.9,.08,L+.04,DEEP)
 for(const s of [-1,1])box(cx,B+.39,cz+s*L/2,.9,.74,.05,BODY)
 box(cx+.42,B+.39,cz,.05,.74,L,DEEP)
 box(cx,B+.765,cz,.94,.05,L+.08,BODY)
 box(cx+.02,B+.385,cz,.84,.03,L-.05,BODY)
 box(cx-.46,B+.04,cz,.02,.04,L+.06,GLOW,0,0,0,true)
 // twelve spare pouches in two rows, each with a cream logo bar and a tricolour window
 for(const [row,y] of [[0,B+.085],[1,B+.42]])for(let i=0;i<6;i++){
  const z=cz-.5+i*.2, h=.25
  box(cx-.12,y+h/2,z,.1,h,.17,POUCH)
  box(cx-.12,y+h-.012,z,.105,.024,.175,DEEP)
  box(cx-.175,y+h*.88,z,.012,.035,.13,CREAM)
  put('seed',cx-.172,y+h*.45,z,.012,.06,.06,[RED,GREEN,GOLD][(i+row)%3])
 }
 // glass slab with a glowing rim
 box(cx,slabY+.01,cz,1.0,.08,L+.1,GLASS)
 box(cx-.5,slabY+.01,cz,.02,.05,L+.12,GLOW,0,0,0,true)
 box(cx,slabY-.035,cz,.94,.012,L,GLOW,0,0,0,true)
 // big pouch on one half: purple, tricolour window, cream wordmark
 {
  const px=cx+.08, pz=cz-.36, ph=.6, pw=.4, pd=.16, py=slabY+.05
  box(px,py+ph/2,pz,pd,ph,pw,POUCH)
  box(px,py+ph-.02,pz,pd+.01,.04,pw+.01,DEEP)
  put('seed',px-pd/2-.002,py+ph*.42,pz,.012,.15,.15,'#2a1040')
  for(const [dz,dy,c,r] of [[-.07,.05,GREEN,.07],[.06,.07,RED,.065],[-.01,-.055,GOLD,.075],[.08,-.06,GREEN,.045],[-.09,-.06,MAGENTA,.045]])
   put('seed',px-pd/2-.012,py+ph*.42+dy,pz+dz,.016,r,r*1.15,c)
  sign('Chromabyte',px-pd/2-.006,py+ph*.83,pz,pw*.92,pw*.92*.22,POUCH,W,CREAM)
  put('tri',px-pd/2-.005,py+ph*.68,pz-.13,.02,.05,.16,'#1fd1c3',0,0,0,true)
 }
 // grid disc and the sliced alien tuber: trefoil cut face toward the guest, scaly skin, gold gem stalks
 {
  const tx=cx+.02, tz=cz+.37, ty=slabY+.05
  put('post',tx,ty+.018,tz,.3,.036,.3,'#8db0ff')
  put('band',tx,ty+.04,tz,.3,.3,.3,'#d9e6ff',PI/2,0,0,true)
  const lobes=[[0,.2,MAGENTA],[-.1,.04,GREEN],[.1,.04,GOLD]]
  lobes.forEach(([dz,dy,c],i)=>{
   put('stone',tx+.24,ty+.19+dy,tz+dz,.28,.12,.12,i?SKIN:SKIN2,0,.2*(i-1),0)
   ball(tx-.035,ty+.19+dy,tz+dz,.03,.1,.1,c)
   for(let k=0;k<3;k++){const a=tau*k/3+i;ball(tx-.065,ty+.19+dy+.035*sin(a),tz+dz+.035*cos(a),.008,.012,.012,'#5a1a3a',false,'seed')}
  })
  ball(tx+.15,ty+.19,tz,.12,.16,.17,SKIN2,false,'stone')
  for(const [dz,dh] of [[-.09,.4],[.07,.48],[.16,.32]]){
   beam([tx+.2,ty+.33,tz+dz*.6],[tx+.24,ty+.33+dh*.55,tz+dz*1.3],.012,'#6a8f3a')
   beam([tx+.24,ty+.33+dh*.55,tz+dz*1.3],[tx+.2,ty+.33+dh,tz+dz*1.8],.01,'#6a8f3a')
   put('stone',tx+.2,ty+.35+dh,tz+dz*1.8,.04,.05,.04,'#ffd23a',0,.5,0,true)
  }
  for(let k=0;k<5;k++)box(tx-.1-.03*(k%2),ty+.012,tz-.2+k*.1,.025,.02,.025,[GOLD,RED,GREEN][k%3])
 }
 // header board on two back posts and a small lit trefoil topper (kept under the lintel that crosses the plaza)
 for(const s of [-1,1])beam([cx+.46,B,cz+s*(L/2+.1)],[cx+.46,B+2.62,cz+s*(L/2+.1)],.035,INK)
 sign('Chromabyte',cx+.44,B+2.4,cz,L+.2,.44,POUCH,W,CREAM)
 sign('Tricolor crisps',cx+.43,B+2.04,cz,1.1,.2,DEEP,W,GOLD)
 box(cx+.45,B+2.66,cz,.04,.06,L+.3,GLOW,0,0,0,true)
 ball(cx+.44,B+2.93,cz-.14,.15,.15,.15,GREEN,true)
 ball(cx+.44,B+2.93,cz+.14,.15,.15,.15,GOLD,true)
 ball(cx+.44,B+3.17,cz,.15,.15,.15,MAGENTA,true)
}

// ---- Snack and jam gondola: Licoria #21, Mintkind #25, Embercup/Nutricoven #33-35, Bluebellion #4, Citralore #9 -------
function gondola(F,B){
 const {box,put,sign,col,discX,ball}=F
 const L=2.0, D=.6
 box(0,B+.15,0,D,.3,L,PLUM)                                            // base block
 box(D/2-.03,B+.7,0,.06,1.4,L,'#3a2230')                              // back panel
 for(const s of [-1,1])box(0,B+.7,s*(L/2-.025),D,1.4,.05,PLUM)         // end panels
 for(const y of [.45,.85,1.2])box(-.02,B+y,0,D-.1,.03,L-.16,'#c3ccd6')
 box(0,B+1.42,0,D+.06,.05,L+.06,TEAL)
 // top shelf: Licoria, black pouch, gold spiral logo, ruby strand curling out of the window (#21)
 for(let i=0;i<4;i++){
  const z=-.7+i*.22
  box(-.05,B+.45+.12+.04,z,.09,.24,.16,'#16121f')
  discX(-.1,B+.45+.2,z,.045,.012,'#d9a441',true)
  box(-.105,B+.45+.1,z,.012,.1,.06,'#b11e4f')
  put('seed',-.12,B+.45+.08,z+.02,.02,.04,.012,'#e0306a')
 }
 // Embercup and Nutricoven tins: maroon and brown cylinders with gold lids and glowing cauldron marks (#33-35)
 for(let i=0;i<3;i++){
  const z=.15+i*.26
  col(-.05,B+.45+.015,z,.075,.15,i?'#7a3b2a':'#7a1f2c')
  col(-.05,B+.45+.165,z,.08,.025,'#d9a441')
  discX(-.126,B+.45+.09,z,.032,.01,'#ff9a3a',true)
  if(i===2)ball(-.05,B+.45+.215,z,.04,.025,.04,'#e24fa8',true,'seed')   // mushroom atop the lid
 }
 // middle shelf: Mintkind sliding tins on a glass platform, a leaf mint showing in the open slot (#25)
 box(-.02,B+.85+.02,-.35,.34,.02,1.1,'#a9f0e0',0,0,0,true)
 for(let i=0;i<5;i++){
  const z=-.78+i*.2
  box(-.03,B+.85+.06,z,.14,.04,.17,TEAL)
  box(-.105,B+.85+.063,z,.01,.025,.1,'#2a8070')
  put('seed',-.105,B+.85+.07,z+.035,.012,.012,.028,'#8de05a')
  put('seed',-.105,B+.85+.07,z-.04,.012,.012,.012,'#ffffff')
 }
 // jam shelf: Bluebellion and Citralore as retail jars, oversized so they read across the court (#4 middle jar with bolt, #9)
 {
  const z=-.5, r=.15
  col(-.03,B+1.45,z,r,.3,'#4b3fb0'); col(-.03,B+1.55,z,r+.004,.13,'#cfd8ff'); col(-.03,B+1.75,z,r+.004,.05,'#1e1a2b')
  sign('Bluebellion',-.03-r-.01,B+1.62,z,.27,.07,'#cfd8ff',W,'#2b2a8c')
  box(-.03-r-.008,B+1.82,z,.01,.1,.04,'#ffd23a',0,0,.3,true);box(-.03-r-.01,B+1.78,z+.02,.01,.08,.035,'#ffd23a',0,0,-.45,true)
 }
 {
  const z=.15, r=.15
  col(-.03,B+1.45,z,r,.29,'#f2a23c'); col(-.03,B+1.54,z,r+.004,.13,'#f7a48c'); col(-.03,B+1.74,z,r+.02,.035,'#e9fbff')
  discX(-.03-r-.01,B+1.6,z,.05,.01,'#27a39a',true)
  sign('Citralore',-.03-r-.01,B+1.5,z,.27,.06,'#f7a48c',W,'#7a2f3a')
 }
 // header
 box(.1,B+2.12,0,.04,.34,L,'#3a2230')
 sign('Snacks and jams',-.0,B+2.12,0,L-.1,.3,'#3a2230',W,IVORY)
 for(const s of [-1,1])box(.1,B+1.77,s*(L/2-.03),.05,.7,.05,'#3a2230')
}

// ---- Ghost Cream freezer (Products #14): white packaging, the ghost, a spiral lid over the swirl -------------------
function ghost(F,B){
 const {box,put,beam,sign,col}=F
 const WH='#f6f1fa', LAV='#bfa0e3', LAV2='#d9c2f2'
 box(0,B+.46,0,.9,.78,2.0,WH)
 box(-.04,B+.06,0,.8,.1,1.9,'#8e77b8')
 box(0,B+.8,0,.96,.07,2.06,LAV)
 box(0,B+.62,0,.78,.06,1.88,'#5a4a86')
 for(const s of [-1,1])for(let i=0;i<6;i++){
  const x=s*.2, z=-.75+i*.3
  put('flute',x,B+.68,z,.085,.14,.085,WH,PI,0,0)
  col(x,B+.745-.015,z,.09,.03,LAV); col(x,B+.775-.015,z,.065,.03,LAV2)
  put('spire',x,B+.865,z,.04,.1,.04,LAV)
  put('seed',x-.082,B+.7,z-.02,.008,.014,.008,'#1a1626'); put('seed',x-.082,B+.7,z+.02,.008,.014,.008,'#1a1626')
 }
 box(0,B+.865,-.5,.84,.025,.95,'#cdeff2'); box(.02,B+.9,.5,.84,.025,.95,'#cdeff2')
 sign('Ghost Cream',-.485,B+.42,0,1.0,.2,WH,W,'#2b2340')
 // giant cup hung from the header rail on a short arm (rail is 0.6 m behind the chest)
 const hy=B+1.78
 put('flute',0,hy+.2,0,.25,.4,.25,WH,PI,0,0)
 for(let i=0;i<4;i++)col(0,hy+.4+i*.065,0,[.26,.2,.145,.09][i],.07,i%2?LAV2:LAV)
 put('spire',0,hy+.78,0,.05,.14,.05,LAV)
 put('stone',0,hy+.9,0,.06,.06,.06,'#b98cff',0,0,0,true)
 beam([0,hy+.94,0],[0,B+2.96,0],.015,INK)
 beam([0,B+2.96,0],[.6,B+2.96,0],.02,INK)
 const gx=-.22
 put('half',gx,hy+.17,0,.2,.2,.02,'#1a1626',0,PI/2,0); box(gx,hy+.1,0,.02,.14,.2,'#1a1626')
 put('half',gx-.004,hy+.17,0,.16,.16,.02,WH,0,PI/2,0); box(gx-.004,hy+.1,0,.02,.14,.16,WH)
 for(const s of [-1,1])put('seed',gx-.014,hy+.2,s*.032,.006,.014,.01,'#1a1626')
 put('seed',gx-.014,hy+.155,0,.006,.009,.014,'#1a1626')
}

// ---- Icespore slush machine (Products #16): droplet reservoir, glowing mushroom mark, glowing slush ---------------
function icespore(F,B){
 const {box,put,sign,ball}=F
 const VI='#3b2a9a', CY='#46dff0', CH='#c3ccd6', k=1.1
 box(0,B+.5,0,.8,1.0,1.3,PLUM)
 box(0,B+1.02,0,.86,.05,1.36,TEAL)
 box(-.44,B+1.03,0,.02,.02,1.3,CY,0,0,0,true)
 box(.08,B+1.02+.36*k,0,.5*k,.72*k,.62*k,VI)
 box(-.1,B+1.02+.5*k,0,.12,.5*k,.5*k,'#2a1d66')
 ball(-.17,B+1.02+.98*k,-.1,.2*k,.24*k,.2*k,CY,true,'seed')
 put('spire',-.17,B+1.02+1.34*k,-.1,.19*k,.34*k,.19*k,CY,0,0,0,true)
 box(-.375,B+1.02+.98*k,-.1,.03,.2*k,.05,'#ffffff',0,0,0,true)
 put('half',-.375,B+1.02+1.1*k,-.1,.03,.1*k,.2*k,'#ffffff',0,0,0,true)
 box(-.17,B+1.02+.72*k,.27*k,.1,.66*k,.2*k,'#9ad7ff',0,0,0,true)
 put('stone',-.17,B+1.02+1.1*k,.27*k,.09*k,.07*k,.09*k,'#e9fbff',0,0,0,true)
 box(-.27,B+1.02+.3*k,-.1,.14,.08,.34,'#ffd23a')
 box(-.3,B+1.1,-.1,.4,.03,.55,CH)
 put('flute',-.34,B+1.2,-.1,.075,.14,.075,'#e9fbff',PI,0,0)
 ball(-.34,B+1.26,-.1,.068,.05,.068,CY,true,'seed')
 sign('Icespore',-.405,B+.62,0,1.05,.24,VI,W,'#7fe8ff')
 box(-.395,B+.82,0,.01,.03,1.05,CY,0,0,0,true)
}

// ---- Daily Pour cup stand (Studio #25/#76 + Products #11): blue speckled donut stand, cobalt bowl; no "coffee" ----
function dailyPour(F,B){
 const {put,beam,sign,mesh}=F
 const BL='#8fb1d4'
 put('post',0,B+.06,0,.4,.12,.4,BL)
 const ring=new T.Mesh(new T.TorusGeometry(.26,.14,8,18),new T.MeshStandardMaterial({color:BL,flatShading:true}))
 ring.rotation.y=PI/2
 mesh(ring,0,B+.5,0)
 put('post',0,B+.98,0,.38,.1,.38,BL)
 put('dome',0,B+1.06,0,.46,.2,.46,'#1b3f9a',PI,0,0)
 put('post',0,B+1.066,0,.43,.012,.43,'#2f66e0',0,0,0,true)
 put('band',0,B+1.075,0,.17,.17,.17,'#f3e6c8',PI/2,0,0,true)
 beam([0,B+1.07,0],[0,B+1.65,0],.016,'#fff1d6',true)
 sign('Daily Pour',-.1,B+1.95,0,.9,.26,'#f08a32',W,'#2c1a3a')
}

// ---- Bottled-drink coolers: a plum cabinet, open front, lit pale back. kind picks the stock ---------------------
function cooler(F,B,len,kind){
 const {box,put,sign,col,ball}=F
 const d=.8
 box(0,B+.05,0,d,.1,len,'#5a2c47')
 box(0,B+1.95,0,d,.1,len,PLUM)
 for(const z of [-len/2,len/2])box(0,B+1.0,z,d,1.9,.06,PLUM)
 box(d/2-.02,B+1.0,0,.04,1.9,len,'#3a2230')
 box(d/2-.045,B+1.0,0,.012,1.78,len-.1,'#cdeff2',0,0,0,true)
 for(const y of [.62,1.12,1.62])box(0,B+y,0,d-.1,.025,len-.1,'#c3ccd6')
 const n=(p)=>Math.floor((len-.4)/p)
 if(kind==='tonic'){
  // Bloom Tonic (#2): peach-pink bottle, pink label, petals floating in the drink, top two shelves
  for(const y of [1.12,1.62])for(let i=0,m=n(.245);i<=m;i++){
   const z=-len/2+.22+i*.245, x=.12
   col(x,B+y+.014,z,.04,.17,'#f4a58d'); col(x,B+y+.06,z,.0415,.08,'#ffd6e6')
   col(x,B+y+.185,z,.016,.09,'#dff4f0'); col(x,B+y+.275,z,.021,.015,'#e8e8f0')
   put('stone',x,B+y+.1,z,.015,.012,.015,i%2?'#ff7aa8':'#a98be8')
  }
  // Fireroot (#12-13): clear tub of red strips, kraft sleeve, clear lid
  for(let i=0,m=n(.28);i<=m;i++){
   const z=-len/2+.25+i*.28, x=.1
   col(x,B+.636,z,.09,.11,'#d4442b'); col(x,B+.66,z,.094,.05,'#c9a26c'); col(x,B+.746,z,.092,.02,'#f2f4f4')
  }
 }
 if(kind==='moon'){
  // Cap Fizz (#31): amber ridged bottle, cream wrap label, mushroom-cap closure with blue gills
  for(let i=0,m=n(.26);i<=m;i++){
   const z=-len/2+.22+i*.26, x=.12
   col(x,B+1.62+.014,z,.046,.05,'#c9731f'); col(x,B+1.62+.06,z,.04,.13,'#d98a2b'); col(x,B+1.62+.12,z,.0415,.07,'#f1e1c0')
   col(x,B+1.62+.19,z,.017,.08,'#c9731f')
   put('dome',x,B+1.62+.27,z,.042,.03,.042,'#e8553a'); col(x,B+1.62+.265,z,.03,.008,'#3a8ff0')
   put('seed',x-.05,B+1.62+.16,z,.01,.01,.01,'#ffd23a',0,0,0,true)
  }
  // Moonmilk (#29-30): crescent vessel, dusty rose with a navy shadow, milk from a pointed tip
  for(let i=0,m=n(.3);i<=m;i++){
   const z=-len/2+.25+i*.3, x=.1
   put('seed',x,B+1.12+.09,z,.07,.09,.07,'#c98a85'); put('seed',x-.025,B+1.12+.1,z+.032,.065,.085,.065,'#27254f')
   put('spire',x,B+1.12+.19,z-.04,.015,.07,.015,'#f0e0c8',0,0,.8)
   col(x,B+1.12+.0,z,.05,.015,'#f0e0c8')
  }
  // Petalwhip (#36): glass jar of speckled pink, fill level high, white lid; refrigerated
  for(let i=0,m=n(.3);i<=m;i++){
   const z=-len/2+.25+i*.3, x=.1
   col(x,B+.62+.014,z,.075,.11,'#ff7eb0'); put('seed',x-.03,B+.62+.1,z+.02,.008,.008,.008,'#1a1626')
   col(x,B+.62+.125,z,.08,.025,'#fbfbfb')
  }
 }
 sign(kind==='tonic'?'Bottles':'Chilled',-d/2-.01,B+2.15,0,Math.min(len-.2,2.2),.3,'#36ae97',W,'#fff1c4')
}

// ---- Prismmilk endcap (Products #42): four-drink carrier, blue purple orange pink with glowing bases, two columns ---
function prismmilk(F,B){
 const {box,put,sign,col}=F
 const COL=['#3aa8ff','#9a6cff','#ffa23a','#ff6fb5'], w=1.3, d=.6
 box(.02,B+.05,0,d,.1,w,'#5a2c47'); box(.02,B+2.0,0,d,.1,w,PLUM)
 for(const z of [-w/2,w/2])box(.02,B+1.0,z,d,1.96,.05,PLUM)
 box(d/2,B+1.0,0,.04,1.9,w,'#3a2230')
 for(const cz of [-.31,.31])for(let t=0;t<4;t++){
  const y=B+.18+t*.45
  box(-.02,y,cz,.36,.02,.56,'#cdeff2')                                    // clear carrier tray
  box(-.19,y+.075,cz,.012,.13,.56,'#cdeff2',0,0,0,true)
  COL.forEach((c,i)=>{
   const z=cz-.21+i*.14
   box(-.02,y+.02,z,.3,.012,.1,c,0,0,0,true)                             // glowing base
   col(-.02,y+.012,z,.034,.1,c); col(-.02,y+.11,z,.016,.03,'#ffffff'); col(-.02,y+.14,z,.02,.016,'#ffffff')
  })
 }
 sign('Prismmilk',-d/2-.0,B+2.25,0,w,.3,'#2d8f9a',W,'#e9fbff')
}

// ---- Melt House dessert counter (Products #23 logo as approved, #24 scene as a vertical menu) -------------------------
function meltHouse(F,B){
 const {box,put,sign,col,ball,beam}=F
 const CHOC='#4a2420', CREAM='#fff2d6', RED='#c93a2f', TEALM='#2fa3a8', GOLDW='#f0a030'
 // counter
 box(0,B+.5,0,.8,1.0,1.7,PLUM); box(0,B+1.02,0,.86,.05,1.76,TEAL)
 box(-.44,B+.8,0,.02,.06,1.7,RED,0,0,0,true)
 // recognisable cone, one subtle change: a ribbon-twist cone band and a pale-mint top scoop (#24)
 put('spire',-.15,B+1.3,.35,.12,.4,.12,'#d9a45c',PI,0,0)
 for(const h of [.07,.13])box(-.15,B+1.3+h,.35,.245-h*.5,.012,.245-h*.5,'#b07a38')
 ball(-.15,B+1.57,.35,.16,.13,.16,'#fff2d6'); ball(-.15,B+1.7,.35,.12,.1,.12,'#8a4a2a')
 ball(-.15,B+1.8,.35,.035,.035,.035,'#e8283c',true,'seed')
 put('post',-.15,B+1.07,-.4,.07,.02,.07,'#c3ccd6')
 // vertical menu behind the counter: brown board, teal side column with a cone, red side column with a scoop, yellow wave
 const mx=.38
 box(mx,B+1.6,0,.06,2.2,1.9,CHOC)
 box(mx-.04,B+1.65,-.7,.03,1.9,.42,TEALM); box(mx-.04,B+1.65,.7,.03,1.9,.42,RED)
 box(mx-.04,B+1.7,0,.03,1.7,.9,TEALM)                                    // teal panel behind the logo
 for(let i=0;i<4;i++)box(mx-.045,B+.62+i*.07,-.0,.03,.05,1.9,i%2?GOLDW:'#f7c34a')   // splash wave along the bottom
 // logo badge: cream cloud, chocolate wordmark, red ribbon, cherry on top (#23)
 put('seed',mx-.07,B+2.0,0,.025,.38,.62,CREAM)
 sign('Melt House',mx-.1,B+2.04,0,.95,.3,CREAM,W,CHOC)
 sign('Ice Cream',mx-.1,B+1.8,0,.72,.17,RED,W,CREAM)
 ball(mx-.1,B+2.4,0,.05,.05,.05,'#e8283c',true,'seed')
 for(const z of [-.7,.7]){                                               // little cone and scoop motifs on the side columns
  put('spire',mx-.07,B+1.55,z,.06,.25,.06,'#d9a45c',PI,0,0)
  ball(mx-.07,B+1.73,z,.075,.06,.075,z<0?'#fff2d6':'#8a4a2a')
 }
 sign('Scoops that hit home',mx-.07,B+2.45,0,1.5,.18,TEALM,W,CREAM)
}

// ---- Jelly Milk dessert cart (Studio #85, #28; Products #18-20): pudding cups with red heart gummies ---------------
function jelly(F,B){
 const {box,put,sign,col,ball}=F
 box(0,B+.48,0,.8,.96,1.5,'#7a3a6a'); box(0,B+.99,0,.86,.06,1.56,TEAL)
 for(let i=0;i<5;i++){
  const cz=-.58+i*.29
  col(0,B+1.02,cz,.095,.1,'#fbe39a'); put('flute',0,B+1.1,cz,.1,.13,.1,'#e9fbff',PI,0,0)
  ball(0,B+1.18,cz,.065,.032,.065,'#e8283c',true,'seed')
 }
 box(.3,B+1.55,0,.04,1.1,1.5,'#4a1f4a')
 sign('Jelly Milk',.27,B+1.75,0,1.3,.4,'#4a1f4a',W,'#ffd6e6')
 sign('Pudding cups',.27,B+1.4,0,1.2,.2,'#7a3a6a',W,'#fff1c4')
 ball(-.05,B+1.92,-.55,.07,.065,.07,'#e8283c',true,'seed')
}

// ---------------------------------------------------------------------------------------------------------------
export default function build(){
 const {group,box,put,beam,sign}=ctx
 group('details1')
 const A=frame(0,0,0)
 const SOUTH=PI/2, NORTH=-PI/2, EAST=PI

 // ---- Pantry Row: back row of coolers against the Sky Canteen's north wall, facing north ------------------------
 const zc=12.8
 cooler(frame(-24.6,zc,NORTH),Y1,3.2,'tonic')
 cooler(frame(-21.75,zc,NORTH),Y1,2.3,'moon')
 prismmilk(frame(-19.9,12.75,NORTH),Y1)
 // ---- front row, facing south -------------------------------------------------------------------------------
 const zf=15.25
 chromabyte(frame(-25.3,zf,SOUTH),Y1)
 gondola(frame(-23.4,zf,SOUTH),Y1)
 ghost(frame(-21.2,zf,SOUTH),Y1)
 icespore(frame(-19.35,zf,SOUTH),Y1)
 dailyPour(frame(-18.1,zf,SOUTH),Y1)
 // ---- shared identity: header rail, pennants and one sign ---------------------------------------------------
 {
  const x0=-26.0, x1=-17.7, zr=15.85, y=Y1+3.0
  beam([x0,y,zr],[x1,y,zr],.035,INK)
  for(const x of [x0,-22.3,x1])beam([x,Y1,zr],[x,y,zr],.03,INK)
  for(let i=0;i<17;i++){
   const x=x0+.25+i*.48
   put('tri',x,y-.3,zr-.02,.3,.3,.02,[TEAL,IVORY,ORANGE][i%3],PI,0,0)
  }
  sign('Pantry Row',-22.1,y+.32,zr-.03,2.8,.5,'#7a3a6a',0,'#ffe7b0')
  sign('Packaged food and drink',-22.1,y+.0,zr-.03,2.2,.22,'#36ae97',0,'#fff1c4')
  box(-17.62,Y1+1.4,15.25,.06,2.8,.06,INK)
  sign('Pantry Row',-17.6,Y1+2.6,15.25,1.5,.3,'#7a3a6a',PI/2,'#ffe7b0')
  box(-26.0,y+.05,12.5,.04,.06,.04,INK)
  sign('Pantry Row',-22.2,Y1+2.7,12.45,2.0,.34,'#7a3a6a',PI,'#ffe7b0')
 }

 // ---- Sprout Riot, the vegetarian burger place (Sky Canteen L4/W menu wall): Melt House and Jelly Milk side by side -----
 meltHouse(frame(-20.5,11.05,EAST),Y1)
 jelly(frame(-19.1,11.3,SOUTH),Y1)
 sign('Sprout Riot',-20.45,Y1+2.65,6,3.4,.5,'#3b8a4a',PI/2,'#fff1c4')
 sign('Plant burgers',-20.43,Y1+2.28,6,2.0,.22,'#2a5f34',PI/2,'#fff1c4')
 // sandwich board for Melt House along the queue (#24)
 for(const s of [-1,1])beam([-19.0,Y1,9.7+s*.22],[-19.0+0,Y1+.95,9.7],.02,'#4a2420')
 box(-18.99,Y1+.55,9.7,.03,.7,.5,'#fff2d6'); sign('Melt House',-18.97,Y1+.72,9.7,.46,.14,'#4a2420',PI/2,'#fff2d6'); sign('Scoops',-18.97,Y1+.5,9.7,.4,.1,'#c93a2f',PI/2,'#fff2d6')
}

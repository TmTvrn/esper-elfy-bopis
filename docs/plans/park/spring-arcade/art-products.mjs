// Art Room (#45) seat: art-products. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Presentation only: nothing here touches the 3,629-row schedule, stock.json or the 204 IDs / 690 units.
//
// Steven's direction: all packaged food and drink sits together in one small food court beside the Sky Canteen and Canopy
// dining, and the vegetarian burger place has its own seat (art-burger.mjs).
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
//  Products 59-79 (pantry2 seat): Solarchew sits in the cookie bay beside Quantum Cookies; a new north-facing drinks bay east of it
//    (x -21.6..-18.0, z 15.95..16.55) holds the Sunpogo cooler section and the Sporesip vial rack; SipZip towers are capsule bottles.
//  The vegetarian burger place (Sprout Riot, Melt House, Jelly Milk) belongs to the burger seat (art-burger.mjs), not this file.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'
import quantumCarton from './logos/quantum-carton.png?inline'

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
 // A flat canvas plate for logos that need more than one colour (sign() draws a single-colour word).
 const plate=(key,cw,ch,draw,x,y,z,w,h,angle=W)=>{
  const [X,Z]=P(x,z), o=new T.Mesh(new T.PlaneGeometry(w,h),canvasMat(key,cw,ch,draw))
  o.position.copy(V(X,y,Z));o.rotation.y=angle+phi;ctx.groups.details1.add(o)
 }
 // A flat image face (transparent PNG, ?inline data URI, natural aspect) on a pack, facing the authored front like plate().
 const face=(url,x,y,z,w,h)=>{
  const [X,Z]=P(x,z), o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture(url),transparent:true,alphaTest:.02}))
  o.position.copy(V(X,y,Z));o.rotation.y=W+phi;ctx.groups.details1.add(o)
 }
 // a smooth tube through local points [x, y, z]
 const tubeP=(pts,r,c,lit=false,smooth=true)=>ctx.tube(pts.map(([x,y,z])=>{const [X,Z]=P(x,z);return [X,y,Z]}),r,c,lit,smooth)
 // an Archimedean spiral of local points around (cx, cy, cz): flat on a top face ('up') or standing on the front ('front')
 const spiral=(cx,cy,cz,rMax,turns,plane,rMin=.006)=>Array.from({length:Math.ceil(turns*9)+1},(_,i,n)=>{
  const t=i/Math.ceil(turns*9), th=t*turns*tau, r=rMin+(rMax-rMin)*t
  return plane==='up'?[cx+cos(th)*r,cy,cz+sin(th)*r]:[cx,cy+sin(th)*r,cz+cos(th)*r]
 })
 return {put,box,beam,sign,col,discX,ball,mesh,plate,face,tubeP,spiral,P}
}
const W=-PI/2   // sign angle that faces the authored front (west)
// Image faces load asynchronously, so ask the viewer for another frame when one arrives.
const loader=new T.TextureLoader(), textures=new Map()
function texture(url){
 if(!textures.has(url)){
  const t=loader.load(url,()=>globalThis.study?.draw?.())
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.set(url,t)
 }
 return textures.get(url)
}

// ---- canvas plates: logos with a different colour per letter, cached like sign() does ---------------------------------
const mats=new Map()
function canvasMat(key,cw,ch,draw){
 if(!mats.has(key)){
  const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
  draw(cv.getContext('2d'),cw,ch)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  mats.set(key,new T.MeshBasicMaterial({map:t}))
 }
 return mats.get(key)
}
// Bubble lettering: each letter its own colour, a soft glow and a pale rim so it reads as gel. Fits the canvas width.
function bubble(a,str,cols,cw,ch,glow=16,font='"Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif'){
 let px=ch*.82;a.font=`900 ${px}px ${font}`
 const wd=[...str].map(c=>a.measureText(c).width), tot=wd.reduce((u,v)=>u+v,0)
 if(tot>cw*.92){px*=cw*.92/tot;a.font=`900 ${px}px ${font}`;for(let i=0;i<wd.length;i++)wd[i]=a.measureText(str[i]).width}
 let x=(cw-wd.reduce((u,v)=>u+v,0))/2
 a.textBaseline='middle';a.textAlign='left';a.lineJoin='round'
 ;[...str].forEach((c,i)=>{
  a.shadowColor=cols[i%cols.length];a.shadowBlur=glow;a.fillStyle=cols[i%cols.length]
  a.strokeStyle='rgba(255,255,255,.7)';a.lineWidth=px*.045
  a.strokeText(c,x,ch*.54);a.fillText(c,x,ch*.54)
  a.shadowBlur=0;a.fillStyle='rgba(255,255,255,.32)';a.fillText(c,x-px*.012,ch*.54-px*.028)
  x+=wd[i]
 })
 a.shadowBlur=0
}

// Pantry Row banner: plum plate, ivory name, a teal strip and three tiny pack silhouettes (jar, bottle, pouch) in the court's colours.
function prBanner(a,w,h){
 a.fillStyle='#7a3a6a';a.fillRect(0,0,w,h)
 a.fillStyle='#36ae97';a.fillRect(0,h*.78,w,h*.22)
 a.fillStyle='#ffe7b0';a.font='900 104px "Arial Black","Trebuchet MS",Verdana,sans-serif';a.textAlign='center';a.textBaseline='middle'
 a.fillText('PANTRY ROW',w*.5,h*.4,w*.86)
 a.fillStyle='#fff1c4';a.font='700 28px "Trebuchet MS",Verdana,sans-serif'
 if(a.letterSpacing!==undefined)a.letterSpacing='6px'
 a.fillText('PACKAGED FOOD AND DRINK',w*.5,h*.89,w*.8)
 a.fillStyle='#ff964d';a.fillRect(w*.04,h*.12,w*.05,h*.5);a.fillRect(w*.91,h*.12,w*.05,h*.5)
}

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
 // burger2 seat (issue 4): the second header tier 'Tricolor crisps' under the Chromabyte board is gone; one tier per bay.
 box(cx+.45,B+2.66,cz,.04,.06,L+.3,GLOW,0,0,0,true)
 ball(cx+.44,B+2.93,cz-.14,.15,.15,.15,GREEN,true)
 ball(cx+.44,B+2.93,cz+.14,.15,.15,.15,GOLD,true)
 ball(cx+.44,B+3.17,cz,.15,.15,.15,MAGENTA,true)
}

// ---- Snack and jam gondola: Licoria #21 (beside Chromabyte), Embercup/Nutricoven #33-35, Bluebellion #4, Citralore #9 -------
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
 box(.2,B+.45+.14,.4,.03,.26,.8,'#ff9a3a',0,0,0,true)                   // warm glow and mushroom-coloured panel behind the tins (#33, #35)
 // Embercup and Nutricoven tins: maroon and brown cylinders with gold lids and glowing cauldron marks (#33-35)
 for(let i=0;i<3;i++){
  const z=.15+i*.26
  col(-.05,B+.45+.015,z,.075,.15,i?'#7a3b2a':'#7a1f2c')
  col(-.05,B+.45+.165,z,.08,.025,'#d9a441')
  discX(-.126,B+.45+.09,z,.032,.01,'#ff9a3a',true)
  if(i===2)ball(-.05,B+.45+.215,z,.04,.025,.04,'#e24fa8',true,'seed')   // mushroom atop the lid
 }
 // middle shelf: stock jars of Bluebellion (blue) and Citralore (amber), the same pair as the oversized jars above
 for(let i=0;i<4;i++){
  const z=-.78+i*.2
  col(-.04,B+.85+.015,z,.06,.13,i%2?'#f2a23c':'#4b3fb0'); col(-.04,B+.85+.08,z,.0615,.05,i%2?'#f7a48c':'#cfd8ff'); col(-.04,B+.85+.145,z,.062,.02,'#1e1a2b')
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
 blueberry(F,B)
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
 // Recess the drip tray within the counter edge. A short tap clears the slush dome.
 box(-.3,B+1.067,-.1,.25,.044,.48,CH)
 for(let i=-2;i<=2;i++)box(-.3,B+1.09,-.1+i*.083,.19,.004,.025,'#2a1d66')
 box(-.25,B+1.405,-.1,.2,.08,.34,'#ffd23a')
 F.col(-.31,B+1.315,-.1,.033,.05,'#2a1d66')
 F.beam([-.32,B+1.415,.015],[-.39,B+1.565,.015],.014,CH)
 ball(-.39,B+1.565,.015,.04,.04,.04,'#ffd23a')
 put('flute',-.31,B+1.162,-.1,.075,.14,.075,'#e9fbff',PI,0,0)
 ball(-.31,B+1.232,-.1,.068,.05,.068,CY,true,'seed')
 sign('Icespore',-.405,B+.62,0,1.05,.24,VI,W,'#7fe8ff')
 box(-.395,B+.82,0,.01,.03,1.05,CY,0,0,0,true)
}

// ---- SipZip bottle tower (Steven, Products review #60-64): SipZip is a reusable water bottle, not a toy and not a drink. ----
// Restyled toward #64: tall capsule bottles with a half-full glowing liquid, a pale gel shell above the waterline and a
// clear tape band wrapped on a slant, in the six colours of the #62 logo (cyan, blue, pink, orange, green, purple). Caps
// follow #60: a bent straw (blue, orange), a pink spout, a carry loop (green, cyan). The #62 logo sits on a dark plate with
// the two round i-dots as lit balls on the pole. Two towers (the blockout's whole SipZip stock): one beside the Canyon
// Daypack on the Adventure Club trail wall (High Orchard), one at the east end of Pantry Row, near the Sky Canteen cafe.
const SZ=[['#18c8e8','#bff1fa','loop'],['#2a5cff','#b8c9ff','straw'],['#ff3fa0','#ffc0df','spout'],['#ff8a1f','#ffd2a0','straw'],['#7fe030','#d4f6a8','loop'],['#8a4cf0','#d8c4fa','spout']]
function capsule(F,x,y,z,k,tilt){
 const {put,beam,col,ball}=F
 const [c,pale,cap]=SZ[k%6], r=.08, H=.34, Lq=.17
 ball(x,y+r,z,r*.99,r*.9,r*.99,c,true)                               // glowing liquid, round bottom
 col(x,y+r,z,r*.99,Lq,c,true)
 col(x,y+r+Lq-.004,z,r*1.0,.012,'#ffffff',true)                      // waterline
 col(x,y+r+Lq+.008,z,r*.985,H-2*r-Lq-.008,pale)                      // pale gel shell above the water
 ball(x,y+H-r,z,r*.985,r*.9,r*.985,pale)                             // capsule top
 col(x,y+H-.02,z,r*.72,.05,c)                                        // cap
 col(x,y+H+.03,z,r*.78,.012,'#ffffff')
 // clear tape band wrapped on a slant, as on the #60 pink bottle and the #64 capsules
 put('post',x,y+.2,z,r*1.13,.032,r*1.13,'#f3ecff',.42*tilt,0,.3*tilt)
 const t=y+H+.03
 if(cap==='straw'){beam([x,t,z],[x+.015,t+.12,z],.0075,c);beam([x+.015,t+.12,z],[x+.065,t+.16,z],.0075,c)}
 else if(cap==='spout'){beam([x,t,z],[x,t+.04,z],.016,c);beam([x,t+.04,z],[x-.04,t+.075,z],.014,c)}
 else{beam([x,t,z-.03],[x,t+.06,z-.03],.007,c);beam([x,t,z+.03],[x,t+.06,z+.03],.007,c);beam([x,t+.06,z-.03],[x,t+.06,z+.03],.007,c)}
}
function sipzip(F,B){
 const {put,box,sign,col,ball,plate}=F
 col(0,B,0,.5,.08,'#2a0f4a'); col(0,B+.08,0,.52,.015,'#18c8e8',true); col(0,B,0,.07,1.9,'#d9e4f2')
 for(let t=0;t<3;t++){
  const y=B+.35+t*.52, r=.36-t*.06
  col(0,y,0,r*2+.1,.04,'#efe6ff')
  const n=8-t*2
  for(let k=0;k<n;k++){
   const a=k*tau/n+t*.3
   capsule(F,cos(a)*r*.78,y+.04,sin(a)*r*.78,k+t*2,k%2?1:-1)
  }
 }
 ball(0,B+2.02,-.13,.1,.1,.1,'#ff8a1f',true)                          // the two i-dots from the logo
 ball(0,B+2.02,.13,.1,.1,.1,'#7fe030',true)
 box(-.31,B+2.42,0,.04,.34,.9,'#2a0f4a')
 plate('sipzip-logo',512,128,(a,w,h)=>{a.fillStyle='#1c0a33';a.fillRect(0,0,w,h);bubble(a,'SipZip',['#18c8e8','#2a5cff','#ff3fa0','#ff8a1f','#7fe030','#8a4cf0'],w,h)},-.335,B+2.42,0,.86,.3)
 SZ.forEach(([c],i)=>{box(-.31,B+2.2,-.3+i*.12,.03,.05,.09,c,0,0,0,true);ball(-.31,B+2.2,-.3+i*.12,.015,.05,.045,c,true)})
 sign('Water bottles',-.31,B+2.08,0,.7,.12,'#ffffff',W,'#2a0f4a')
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
 // burger2 seat (issue 4): the lit back used to be pale blue-white and read as a white void at cart eye. It is now a coloured lit panel
 // (teal behind the Bloom Tonic / Fireroot cooler, violet behind Cap Fizz / Moonmilk / Petalwhip), split into two lit bands so it
 // reads as a glowing back wall, with an ivory glow strip on each shelf's front edge and darker shelf boards.
 const BACK=kind==='tonic'?['#1f9a8c','#31bfae']:['#6a3590','#8a50b0']
 box(d/2-.045,B+.9,0,.012,1.0,len-.1,BACK[0],0,0,0,true)
 box(d/2-.045,B+1.58,0,.012,.76,len-.1,BACK[1],0,0,0,true)
 for(const y of [.62,1.12,1.62]){
  box(0,B+y,0,d-.1,.025,len-.1,'#8c7fa3')
  box(-d/2+.045,B+y+.008,0,.012,.014,len-.14,'#fff1c4',0,0,0,true)
 }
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


// ---- Blueberry Current (Products #164; #163 and #165 retired): an alien gel snack, not a swim school -----------------------
// #164 gives the starting point: glossy cobalt lettering with teal waves, purple berry blobs, a coral tail and gold and violet
// swooshes. The swim-school line is gone. New packaging: stand-up squeeze pouches with an orange screw spout, a teal wave band
// and a window of cobalt gel with a lit berry blob. The mascot is Tangy, an orange jelly-bean alien (orange sits opposite the
// cobalt blue): two antennae, big eyes, a wide grin, little foot nubs. Stock on the gondola's middle shelf, Tangy and an easel
// card on the 1.2 m shelf above, at gondola local lz 0.1..0.9.
const BC={blue:'#1f3bd8',deep:'#0f2090',teal:'#16a6b8',purple:'#8a4cf0',org:'#ff8a2a',cream:'#fff6e0',gel:'#7fe8f0'}
function bcLogo(a,w,h){
 a.fillStyle=BC.cream;a.fillRect(0,0,w,h)
 a.fillStyle=BC.org;a.beginPath();a.ellipse(w*.86,h*.2,w*.1,h*.12,-.5,0,tau);a.fill()                 // coral-orange tail from #164
 bubble(a,'Blueberry',[BC.blue,BC.blue,BC.blue,BC.purple,BC.blue,BC.blue,BC.blue,BC.blue,BC.blue],w,h*.52,10)
 a.save();a.translate(0,h*.46);bubble(a,'Current',[BC.blue,BC.teal,BC.teal,BC.teal,BC.teal,BC.teal,BC.teal],w,h*.52,10);a.restore()
 a.fillStyle=BC.teal;a.fillRect(w*.12,h*.93,w*.76,5)
 a.fillStyle='#ffc233';a.fillRect(w*.12,h*.93,w*.2,5);a.fillStyle=BC.purple;a.fillRect(w*.68,h*.93,w*.2,5)
}
function blueberry(F,B){
 const {box,put,col,ball,beam,plate}=F
 const y=B+.865
 for(let i=0;i<4;i++){
  const z=.12+i*.17
  box(-.04,y+.1,z,.07,.2,.15,BC.blue)                                             // stand-up pouch
  box(-.04,y+.012,z,.075,.024,.155,BC.deep)
  box(-.04,y+.206,z,.075,.012,.155,'#cfd8ff')                                     // sealed top
  col(-.04,y+.212,z,.02,.032,BC.org); col(-.04,y+.244,z,.024,.01,'#ffd9a8')       // orange screw spout
  box(-.0765,y+.05,z,.006,.075,.15,BC.teal)                                       // wave band
  put('seed',-.08,y+.135,z-.028,.006,.022,.02,BC.purple); put('seed',-.08,y+.16,z+.03,.006,.015,.015,BC.purple)
  put('seed',-.08,y+.115,z+.012,.008,.028,.034,BC.gel,0,0,0,i===1)                // gel window: one lit berry blob per row
 }
 // Tangy the mascot on the 1.2 m shelf
 const my=B+1.2+.015, mz=.2
 put('seed',-.05,my+.075,mz,.075,.075,.075,BC.org)                                // body
 put('seed',-.05,my+.025,mz,.08,.03,.08,'#e06a10')                                // darker belly
 for(const s of [-1,1]){
  put('seed',-.118,my+.095,mz+s*.032,.012,.026,.026,'#ffffff'); put('seed',-.126,my+.095,mz+s*.032,.006,.013,.013,'#1a1040')   // eyes
  beam([-.05,my+.14,mz+s*.03],[-.06,my+.185,mz+s*.055],.006,'#e06a10'); ball(-.06,my+.19,mz+s*.055,.012,.012,.012,BC.gel,false,'seed')   // antennae
  put('seed',-.1,my+.005,mz+s*.04,.03,.012,.03,'#e06a10')                         // foot nubs
 }
 put('seed',-.125,my+.055,mz,.008,.012,.034,'#7a2a00')                            // grin
 // easel card with the new logo, standing on the same shelf
 box(.0,B+1.2+.085,.62,.016,.17,.5,'#ffffff')
 plate('bc-logo',512,256,bcLogo,-.0085,B+1.2+.085,.62,.34,.17)
 box(-.07,B+1.2+.018,.62,.12,.01,.46,BC.blue)                                       // easel foot
}

// ---- Valve Mist (Products #179): a potion bottle, the glass body and colours kept, a new drinking spout -------------------
// From Astra's Sewer Mermaid study: a wide oblate glass body that runs teal to lilac with small rising bubbles, and two
// curling iridescent fins at the shoulders. Dropped: the spray nozzle, the valve wheel and the Drainlight plinth and logo.
// New spout: a cork stopper with a bent glass sip tube that ends in a flared lip, so it drinks rather than sprays.
// Four bottles on a lit teal tray on top of the drinks bay (east half) with an ivory tag, drinks bay local lz 0.35..1.6.
function valveBottle(F,x,y,z,k=1){
 const {put,col,beam,ball}=F
 put('round',x,y+.075*k,z,.115*k,.04*k,.115*k,'#a98af0')                           // lilac belly
 put('round',x,y+.098*k,z,.112*k,.06*k,.112*k,'#53d8c6',0,0,0,true)               // teal upper body, softly lit
 put('dome',x,y+.12*k,z,.075*k,.03*k,.075*k,'#d4f1f2')                            // glass shoulder
 for(const [dz,dy,r] of [[-.04,.06,.012],[.02,.08,.008],[-.01,.045,.006]])ball(x-.108*k,y+dy*k,z+dz*k,r*k*.6,r*k,r*k,'#e8fbff',false,'seed')   // bubbles
 col(x,y+.13*k,z,.028*k,.045*k,'#cfeefa')                                         // neck
 col(x,y+.172*k,z,.034*k,.014*k,'#d8c8ff')                                        // collar
 col(x,y+.185*k,z,.026*k,.03*k,'#c89a62')                                         // cork
 beam([x,y+.2*k,z],[x,y+.25*k,z],.008*k,'#cfeefa'); beam([x,y+.25*k,z],[x-.055*k,y+.27*k,z],.008*k,'#cfeefa')   // bent sip tube
 put('post',x-.065*k,y+.272*k,z,.014*k,.012*k,.014*k,'#d8c8ff',0,0,PI/3)           // flared lip
 for(const s of [-1,1])put('stone',x,y+.148*k,z+s*.095*k,.014*k,.05*k,.04*k,s>0?'#cdb8ff':'#b6f0ea',s*.7,0,0)   // curling shoulder fins
}
function valveMist(F,B){
 const {box,sign,plate}=F
 const y=B+1.445
 box(-.02,y+.006,.98,.54,.012,1.5,'#9fe6ff',0,0,0,true)                           // lit tray
 box(-.02,y+.014,.98,.5,.008,1.46,'#36ae97')
 for(let i=0;i<4;i++)valveBottle(F,-.03,y+.014,.4+i*.3,1)
 box(-.1,y+.05,1.6,.02,.1,.3,'#36ae97'); sign('Valve Mist',-.112,y+.05,1.6,.28,.08,'#36ae97',W,'#fff1c4')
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
 // Back face (C07): guests walking Pantry Row from the south met a blank maroon slab. Repeat the header and the four
 // flavour colours on the back panel (its face is at x d/2+.02) so the unit reads from both lanes.
 sign('Prismmilk',d/2+.03,B+2.25,0,w,.3,'#2d8f9a',W+PI,'#e9fbff')
 COL.forEach((c,i)=>{const z=-.39+i*.26;box(d/2+.03,B+1.72,z,.012,.2,.2,c,0,0,0,true);box(d/2+.03,B+1.5,z,.012,.03,.2,'#fff1c4')})
}

// ---- Solarchew (Products #65; #66 retired): sugar-coated cubes with green gel centres and starry eyes --------------------
// Steven kept the starry eyes, the sugar-coated cubes with green centres and a bitten cube shown on the pack, and asked for
// a new sun and new packaging. Original take: the sun is a "cube sun", a tilted square of sugar-crystal gold with sugar-crystal
// rays instead of wavy flames, three pink star eyes and a wide grin; the pouch is sunrise gold with an indigo band and a round
// window that shows a bitten cube. Drawn inside bay2 beside Quantum Cookies: a lower-shelf row of pouches, one big pouch and a
// tray of loose cubes on the bay's top (kept below the header sign), local x -0.05..0.1, lz -1.7..0.7.
const SOL={gold:'#ffc233',sun:'#ff8a1f',indigo:'#4b2a9a',pink:'#ff5f93',gel:'#a6f03a',sugar:'#fff6dd',star:'#ff2f7a',cream:'#fff0c8'}
function cube(F,x,y,z,s,bitten=false){
 const {box,put}=F
 if(!bitten){box(x,y+s/2,z,s,s,s,SOL.pink);for(const [a,b,c] of [[.3,.5,.51],[-.2,.51,-.1],[.1,-.51,.3]])put('seed',x+a*s,y+s*(.5+b*.9),z+c*s*.9,s*.07,s*.07,s*.07,SOL.sugar);return}
 // bitten: an L of pink with the corner nearest the guest missing, lime gel showing in the bite
 box(x,y+s*.25,z,s,s*.5,s,SOL.pink)
 box(x+s*.25,y+s*.75,z,s*.5,s*.5,s,SOL.pink)
 box(x-s*.25,y+s*.75,z+s*.25,s*.5,s*.5,s*.5,SOL.pink)
 box(x-s*.2,y+s*.76,z-s*.25,s*.62,s*.5,s*.5,SOL.gel,0,0,0,true)
 put('seed',x-s*.5,y+s*.9,z-s*.05,s*.07,s*.05,s*.07,SOL.sugar)
 put('seed',x-s*.1,y+s*1.02,z+s*.35,s*.07,s*.07,s*.07,SOL.sugar)
}
function cubeSun(F,x,y,z,r){
 const {put,box,ball}=F
 box(x,y,z,.012,r*2,r*2,SOL.sun,PI/4,0,0)                              // tilted square sun, edge toward the front
 box(x-.004,y,z,.012,r*1.5,r*1.5,SOL.gold,PI/4,0,0)
 for(let i=0;i<8;i++){const a=i*PI/4+PI/8;put('stone',x,y+cos(a)*r*1.55,z+sin(a)*r*1.55,r*.1,r*.2,r*.2,SOL.sugar,a,0,0)}   // sugar-crystal rays
 for(const s of [-1,0,1]){                                             // three starry eyes
  put('post',x-.008,y+r*.32+(s?0:r*.16),z+s*r*.52,r*.17,.01,r*.17,'#ffffff',0,0,PI/2)
  box(x-.016,y+r*.32+(s?0:r*.16),z+s*r*.52,.006,r*.2,r*.05,SOL.star,PI/4,0,0,true);box(x-.016,y+r*.32+(s?0:r*.16),z+s*r*.52,.006,r*.05,r*.2,SOL.star,PI/4,0,0,true)
 }
 ball(x-.01,y-r*.35,z,.008,r*.2,r*.55,SOL.star,false,'seed')            // grin
}
function solarchew(F,B){
 const {box,put,sign,col}=F
 // top of the bay: one big pouch and a tray of loose cubes
 const yb=B+1.445, zc=-.12
 box(0,yb+.19,zc,.09,.38,.32,SOL.gold)
 box(0,yb+.05,zc,.095,.1,.325,SOL.indigo)
 box(0,yb+.385,zc,.09,.02,.32,SOL.cream)
 cubeSun(F,-.05,yb+.26,zc,.065)
 put('post',-.05,yb+.05,zc-.09,.042,.012,.042,'#16121f',0,0,PI/2)
 box(-.058,yb+.04,zc-.09,.006,.05,.05,SOL.pink); box(-.062,yb+.057,zc-.075,.006,.026,.026,SOL.gel,0,0,0,true)    // bitten cube in the window
 sign('Solarchew',-.049,yb+.05,zc+.07,.19,.065,SOL.indigo,W,'#ffd23a')
 box(0,yb+.012,.46,.28,.024,.36,SOL.cream)
 for(let i=0;i<4;i++)cube(F,-.05+(i%2)*.1-.02,yb+.024,.36+(i>>1)*.2,.065)
 cube(F,-.04,yb+.024,.56,.075,true)
 // lower shelf: a row of pouches, front to the guest, with the sun and a pink cube
 for(let i=0;i<7;i++){
  const z=-1.62+i*.2
  box(-.03,B+.45+.13,z,.07,.25,.15,SOL.gold); box(-.03,B+.45+.035,z,.073,.07,.153,SOL.indigo)
  box(-.068,B+.45+.17,z,.008,.09,.09,SOL.sun,PI/4,0,0); box(-.073,B+.45+.17,z,.008,.045,.045,SOL.gold,PI/4,0,0)
  box(-.072,B+.45+.035,z,.006,.03,.09,SOL.cream)
 }
 box(-.305,B+.41,-.9,.02,.06,1.5,SOL.indigo); sign('Solarchew',-.317,B+.41,-.9,1.4,.06,SOL.indigo,W,'#ffd23a')
}

// ---- Quantum Cookies carton (C2-r3): printed face with three cut-out windows over modelled cookies ----------------------------------
// Windows as fractions of the art (centre x, centre y from the top, width, height) and the cookie behind each.
const QWIN=[[.52,.164,.299,.287,'#1fb0a0','teal'],[.258,.53,.289,.261,'#c4175f','rasp'],[.783,.53,.275,.253,'#f39a2b','tang']]
const QASPECT=384/347
// F: frame; lzc: centre across the bay; yb: base height; Wc: face width (height follows the art); detail: modelled domes, spirals and stars,
// else flat coloured discs (the small stock cartons).
function carton(F,lzc,yb,Wc,detail){
 const {box,put,face,tubeP,spiral}=F, Hc=Wc/QASPECT
 put('tri',-.012,yb-.003,lzc,Wc*.975,Hc*.98,.05,'#b9a8e8',0,PI/2,0)                // the iridescent side edge, just showing round the face
 put('tri',.0,yb,lzc,Wc*.93,Hc*.94,.06,'#1c2060',0,PI/2,0)                         // the navy body, front at x -.03 (the windows are .035 deep)
 face(quantumCarton,-.0665,yb+Hc/2,lzc,Wc,Hc)
 for(const [fx,fy,fw,fh,col,k] of QWIN){
  const z=lzc+(.5-fx)*Wc, y=yb+(1-fy)*Hc, rz=fw*Wc/2*.97, ry=fh*Hc/2*.97
  put('post',-.034,y,z,ry,.004,rz,'#14184a',0,0,PI/2)                              // the well floor
  if(!detail){put('post',-.045,y,z,ry*.9,.004,rz*.9,col,0,0,PI/2,true);continue}
  put('dome',-.034,y,z,ry*.93,.03,rz*.93,col,0,0,PI/2,true)                         // the cookie (self-lit, it sits in a deep well), apex toward the guest at x -.064
  const r=Math.min(rz,ry)
  tubeP(spiral(-.0625,y,z,r*.74,2.2,'front'),.0032,k==='teal'?'#8ff0df':k==='rasp'?'#ff7aa8':'#ffcf6a',true,true)
  if(k==='rasp'){for(let i=0;i<10;i++){const a=i*2.4,rr=r*(.3+.1*(i%5));put('seed',-.063,y+Math.sin(a)*rr,z+Math.cos(a)*rr,.004,.012,.006,'#f0b93a',0,0,a)}}
  else for(let i=0;i<5;i++){const a=i*1.3+(k==='tang'?.7:0),rr=r*(.5+.2*(i%2));const sy=y+Math.sin(a)*rr*(ry/rz),sz=z+Math.cos(a)*rr
   box(-.0635,sy,sz,.003,.018,.005,'#fff06a',0,0,0,true);box(-.0635,sy,sz,.003,.005,.018,'#fff06a',0,0,0,true);box(-.0635,sy,sz,.003,.012,.004,'#fff06a',PI/4,0,0,true)}
 }
}

// ---- Cookie, mint and pantry bay (faces the through lane): Quantum Cookies #44/#45/#102, Mintkind #25, Red Mill #50,
// Rootkind #53/#54, Sapstone broth #55 -------------------------------------------------------------------------------
function bay2(F,B){
 const {box,put,sign,col,discX,ball,beam,face,tubeP,spiral}=F
 const L=3.6, D=.6
 box(0,B+.15,0,D,.3,L,PLUM)
 box(D/2-.03,B+.9,0,.06,1.8,L,'#3a2230')
 for(const s of [-1,1])box(0,B+.9,s*(L/2-.025),D,1.8,.05,PLUM)
 for(const y of [.45,.85,1.2])box(-.02,B+y,0,D-.1,.03,L-.1,'#c3ccd6')
 box(0,B+1.42,0,D+.06,.05,L+.06,TEAL)
 // Quantum Cookies (Products #44-47, Image pass #45 A2 and C2-r3). Two pieces from Astra's masters:
 //  - the display case from products-44-47-quantum-cookies-r1.png: one violet tray with two wells (teal star-sprinkled swirl cookie, crimson cookie with
 //    gold grain) and the orange third cookie in the cutout, all on one plinth, with the translucent creature (chip pupils, startled mouth, coral fans,
 //    pearl antennae) peeking over the cutout. Exactly three portions.
 //  - the retail pack from c2-products-44-47-quantum-cookies-r3.png (Steven: "that quantum cookies is great"): ONE rounded-triangular navy carton with a
 //    flat base and three genuinely clear orbital windows (turquoise top, raspberry lower left, tangerine lower right), the creature in the centre, the
 //    sweeping gold "Quantum" and turquoise "COOKIES". It replaces the old pouch. The art (logos/quantum-carton.png, 384 x 347 px, 186 KB) is only the
 //    PRINTED areas, squared up from the 3/4 view, with the three windows cut out of its alpha; the cookies seen through them are modelled behind
 //    (spiral and star design), so nothing is printed twice. The older pouch art (r1/r2) is retired.
 // Cookies outside the case are teal spiral cookies with embedded sugar stars (the C2 design); nothing has a chocolate-chip look.
 {
  const YT=B+1.445, VIO='#5a28a8', DEEP='#3a1670', TEALC='#1fb0a0', CRIM='#c4175f', ORG='#f39a2b', CHIP='#5a2aa8'
  carton(F,-.80,YT,.44,true)                                                    // the retail carton, lz -1.02..-.58
  // plinth and tray: wells at lz -1.14 (teal) and -1.32 (crimson), cutout card at lz -1.60
  box(-.015,YT+.02,-1.40,.21,.04,.70,DEEP)
  box(-.015,YT+.055,-1.24,.21,.07,.37,VIO)
  box(-.119,YT+.092,-1.24,.012,.012,.37,'#7a46cc')                               // lit front lip
  for(const z of [-1.14,-1.32])box(-.015,YT+.092,z,.17,.006,.165,DEEP)             // well floors
  box(-.015,YT+.1,-1.23,.17,.03,.012,VIO)                                         // divider
  // teal swirl cookie with sugar stars
  put('dome',-.015,YT+.09,-1.14,.075,.045,.075,TEALC)
  tubeP(spiral(-.015,YT+.136,-1.14,.062,2.2,'up'),.006,'#8ff0df',false,true)
  for(const [dx,dz] of [[-.04,.03],[.03,.05],[.04,-.03],[-.02,-.05],[.0,.0]]){
   box(-.015+dx,YT+.128,-1.14+dz,.03,.004,.012,'#f6e35a',0,0,0,true); box(-.015+dx,YT+.128,-1.14+dz,.012,.004,.03,'#f6e35a',0,0,0,true)}
  // crimson cookie with gold grain
  put('dome',-.015,YT+.09,-1.32,.075,.045,.075,CRIM)
  tubeP(spiral(-.015,YT+.136,-1.32,.062,2.2,'up'),.006,'#ff7aa8',false,true)
  for(let i=0;i<9;i++){const a=i*2.4,r=.02+.014*(i%5);put('seed',-.015+cos(a)*r,YT+.128,-1.32+sin(a)*r,.011,.005,.0055,'#f0b93a',0,a,0)}
  // cutout card, attached to the plinth, with the orange third cookie standing in the hole
  box(.01,YT+.2,-1.60,.03,.32,.30,'#3d1a7a')
  box(.0,YT+.065,-1.60,.05,.05,.30,DEEP)
  box(-.0065,YT+.07,-1.60,.004,.016,.24,'#ff8a2a'); box(-.0065,YT+.1,-1.64,.004,.012,.2,'#1fb5c0')
  discX(-.002,YT+.2,-1.60,.112,.02,CHIP)                                       // collar of the hole
  discX(-.012,YT+.2,-1.60,.088,.03,ORG)
  tubeP(spiral(-.0275,YT+.2,-1.60,.07,2.1,'front'),.006,'#ffcf6a',false,true)
  for(const [dy,dz] of [[.05,.035],[-.04,.05],[.0,-.04],[-.055,-.025],[.06,-.03]])put('spire',-.036,YT+.2+dy,-1.60+dz,.013,.026,.013,CHIP,0,0,PI/2)
  // the translucent creature over the cutout: lilac body, big cream eyes with dark chip pupils, startled mouth, coral fans, pearl antennae
  {
   const cy=YT+.345, cz=-1.60
   put('round',.005,cy,cz,.05,.075,.10,'#8f84ff'); put('round',-.005,cy+.035,cz,.045,.04,.08,'#b9a3ff')
   for(const s of [-1,1]){
    put('seed',-.045,cy+.01,cz+s*.04,.017,.034,.034,'#fff3e0')
    put('seed',-.058,cy+.005,cz+s*.04,.008,.019,.019,'#3a1a14'); put('seed',-.066,cy+.014,cz+s*.034,.003,.006,.006,'#ffffff',0,0,0,true)
    for(let k=-1;k<=1;k++)put('tri',-.01,cy+.0+k*.012,cz+s*(.11+Math.abs(k)*.0),.045,.11,.012,['#ff7a8a','#ff9d5c','#ff5fa8'][k+1],0,PI/2,s*(1.1+k*.35))
    beam([-.01,cy+.03,cz+s*.15],[-.025,cy+.075,cz+s*.19],.003,'#ffc0ff'); put('seed',-.025,cy+.078,cz+s*.19,.011,.011,.011,'#fbeaff',0,0,0,true)
    box(-.05,cy-.065,cz+s*.035,.014,.07,.016,'#9b87ff')                         // hands over the rim of the cutout
   }
   put('seed',-.05,cy-.03,cz,.009,.017,.012,'#d94f9a')                          // the little startled mouth
   for(let k=-1;k<=1;k++){beam([0,cy+.07,cz+k*.012],[-.01,cy+.14,cz+k*.03],.003,'#ffc0ff');put('seed',-.01,cy+.145,cz+k*.03,.012,.012,.012,'#fbeaff',0,0,0,true)}
  }
  // lower shelf: stock cartons and a sampler plate of teal star cookies
  for(let i=0;i<3;i++)carton(F,-1.68+i*.17,B+.865,.15,false)
  // loose cookies outside the case follow the master's case cookies: bright teal spiral with embedded yellow sugar stars (the C2 spiral-cookie design),
  // three whole and one broken in two with crumbs, on a cream sampler plate. No dark chips anywhere.
  put('post',-.04,B+.865+.01,-.93,.15,.02,.15,'#fff2cd')
  const cookie=(x,z,r,rot)=>{
   const y=B+.865+.02
   put('dome',x,y,z,r,r*.55,r,TEALC)
   tubeP(spiral(x,y+r*.55,z,r*.78,2.1,'up'),.0045,'#8ff0df',false,true)
   for(let k=0;k<4;k++){const a=rot+k*1.6,rr=r*(.35+.18*(k%2));const sx=x+cos(a)*rr,sz=z+sin(a)*rr
    box(sx,y+r*.5,sz,.02,.004,.007,'#f6e35a',0,a,0,true);box(sx,y+r*.5,sz,.007,.004,.02,'#f6e35a',0,a,0,true)}
  }
  cookie(-.07,-.99,.05,0); cookie(-.1,-.88,.05,1.1); cookie(.0,-.84,.05,2.3)
  for(const s of [-1,1]){                                                               // the broken one: two crescents and a few crumbs
   put('dome',-.01,B+.865+.02,-.985+s*.03,.05,.03,.026,TEALC,0,0,s*.0)
   box(-.01,B+.865+.045,-.985+s*.03,.03,.004,.012,'#f6e35a',0,s*.5,0,true)
  }
  for(const [dx,dz] of [[.03,-.985],[.06,-.96],[.05,-1.03]])put('seed',dx,B+.865+.025,dz,.007,.005,.007,TEALC)
  sign('Quantum Cookies',-.29,B+.8,-1.28,.9,.06,'#3a1a78',W,'#ffe7b0')
 }
 // Mintkind (#25): sliding metal tins on a glass display platform, a leaf mint showing in the open slot
 box(-.02,B+.85+.02,-.12,.36,.02,1.0,'#a9f0e0',0,0,0,true)
 box(-.02,B+.85+.012,-.12,.4,.016,1.04,'#6dd5c0')
 for(let i=0;i<4;i++){
  const z=-.5+i*.24
  box(-.03,B+.85+.06,z,.14,.04,.17,TEAL); box(-.105,B+.85+.063,z,.01,.025,.1,'#2a8070')
  put('seed',-.105,B+.85+.07,z+.035,.012,.012,.028,'#8de05a'); put('seed',-.105,B+.85+.07,z-.04,.012,.012,.012,'#ffffff')
 }
 sign('Mintkind',-.2,B+1.1,-.12,.8,.12,TEAL,W,'#e9fbff')
 // Red Mill (#50): black-brown tin with a brass band, a lidded top with a knob, the big red R on a cream band
 for(let i=0;i<3;i++){
  const z=.25+i*.2                                                    // z .175..725: clear of the Sapstone plinth (z 1.0..1.4)
  col(-.04,B+.45+.015,z,.075,.15,'#2a1a14'); col(-.04,B+.45+.07,z,.0765,.05,'#c8a04a'); col(-.04,B+.45+.165,z,.065,.03,'#c8a04a')
  put('seed',-.04,B+.45+.2,z,.018,.018,.018,'#16121f'); discX(-.118,B+.45+.09,z,.04,.008,'#c93a2f')
 }
 sign('Red Mill',-.305,B+.41,.45,.6,.06,'#2a1a14',W,'#e0b85a')
 // Rootkind (#53 jar, #54 beet-like root): amber dip, cream label, gold lid, a magenta root with a tapering tail
 for(let i=0;i<3;i++){
  const z=1.35+i*.2
  col(-.04,B+.85+.015,z,.08,.12,'#f0a040'); col(-.04,B+.85+.06,z,.083,.06,'#fff0d0'); col(-.04,B+.85+.135,z,.085,.025,'#c8a04a')
  ball(-.125,B+.85+.07,z,.008,.025,.02,'#b0306a',false,'seed'); put('spire',-.125,B+.85+.043,z,.007,.025,.007,'#b0306a',0,0,PI)
 }
 sign('Rootkind',-.2,B+1.1,1.55,.7,.12,'#7a1f4a',W,'#fff0d0')
 // Sapstone broth (#55): amber glass jar, wooden lid, cream wave label, on a small rock plinth
 put('stone',-.04,B+.45+.02,1.2,.2,.04,.4,'#4a3f3a')
 for(let i=0;i<2;i++){
  const z=1.1+i*.2
  col(-.04,B+.45+.05,z,.085,.17,'#c9701c'); col(-.04,B+.45+.1,z,.0875,.06,'#fff0d0'); col(-.04,B+.45+.22,z,.07,.025,'#d9b27c')
 }
 sign('Sapstone broth',-.2,B+.7,1.2,.7,.1,'#7a3f1c',W,'#fff0d0')

 solarchew(F,B)
 // header
 box(.14,B+2.0,0,.04,.32,L,'#3a2230')
 sign('Cookies, chews, mints and pantry',0,B+2.0,0,L-.2,.28,'#3a2230',W,IVORY)
 for(const s of [-1,1])box(.14,B+1.7,s*(L/2-.03),.05,.6,.05,'#3a2230')
}

// ---- Drinks bay: Sunpogo cans (Products #70-72) and Sporesip vials (#67), faces the through lane ---------------------------
// Slim shelf unit 3.6 m long and 0.6 m deep, level with the cookie bay, so it keeps the 2.4 m lane clear. West half is
// a lit cooler section for Sunpogo, east half a vial rack for Sporesip. lz -1.8..0 Sunpogo, lz 0.05..1.8 Sporesip.
const SUN3=[ // [top colour, base colour, mid band]
 ['#6b2fb0','#2f1170','#4a1f8e'],['#37c97d','#0f6b45','#1f9a60'],['#ff7a2b','#a8340f','#e0561d']]
function sunCan(F,x,y,z,k){
 const {put,col,beam,ball}=F, [top,base,mid]=SUN3[k%3], h=.15, r=.042
 col(x,y,z,r,h*.3,base); col(x,y+h*.3,z,r,h*.2,mid); col(x,y+h*.5,z,r,h*.5,top)     // gradient that darkens toward the base
 col(x,y,z,r*.9,.006,'#c3ccd6'); col(x,y+h,z,r*.86,.008,'#c3ccd6')
 const fx=x-r-.002
 if(k%3===0)for(let i=0;i<3;i++)put('post',fx,y+h*.62+i*.014,z+(i-1)*.004,.016,.006,.018,'#ff6fb5',0,0,PI/2+.25,true)   // gel discs
 if(k%3===1)for(let i=0;i<4;i++)beam([fx,y+h*(.8-i*.08),z+(i%2?.02:-.02)],[fx,y+h*(.72-i*.08),z+(i%2?-.02:.02)],.004,'#ffe23a',true)   // yellow spiral
 if(k%3===2)for(let i=0;i<5;i++){const a=i*tau/5;put('seed',fx,y+h*.66+sin(a)*.016,z+cos(a)*.016,.004,.011,.008,'#5aa9ff',0,0,0,true)}   // blue gel flower
 put('seed',fx,y+h*.2,z+r*.4,.012,.014,.014,k%3===2?'#9be13a':'#ff9a1f'); put('stone',fx,y+h*.2+.016,z+r*.4,.004,.012,.006,'#5ac43a')   // the fruit and its leaf
 put('box',fx-.001,y+h*.84,z,.003,.016,.062,'#fff0c8')                                                                 // name stripe
}
function vial(F,x,y,z,k,s=1){
 const {put,col,ball}=F, c=['#c64cff','#ff3f8e','#ffd21f','#ff8a1f','#5df050'][k%5], r=.026*s, h=.075*s
 col(x,y,z,r,h,c,true)                                                              // glowing liquid
 col(x,y+h*.36,z,r*1.07,h*.4,'#9fdcf2')                                             // pale blue label wrap with the cloud
 const fx=x-r*1.08
 put('seed',fx,y+h*.62,z,.004*s,.011*s,.013*s,'#ff8a1f'); put('seed',fx,y+h*.55,z,.003*s,.008*s,.007*s,'#ffb15a')   // cloud cap
 put('box',fx,y+h*.47,z,.004*s,.01*s,.004*s,'#ffd8a0'); put('seed',fx,y+h*.4,z-.009*s,.003*s,.005*s,.007*s,'#ff8a1f'); put('seed',fx,y+h*.4,z+.009*s,.003*s,.005*s,.007*s,'#ff8a1f')
 put('dome',x,y+h,z,r,.018*s,r,'#dff3ff'); col(x,y+h+.016*s,z,r*.55,.012*s,'#dff3ff'); col(x,y+h+.026*s,z,r*.78,.02*s,'#f6f6f6')
}
function drinks(F,B){
 const {box,put,sign,col,plate}=F
 const L=3.6, D=.6
 box(0,B+.15,0,D,.3,L,PLUM)
 box(D/2-.03,B+.9,0,.06,1.8,L,'#3a2230')
 for(const s of [-1,1])box(0,B+.9,s*(L/2-.025),D,1.8,.05,PLUM)
 for(const y of [.45,.85,1.2])box(-.02,B+y,0,D-.1,.03,L-.1,'#c3ccd6')
 box(0,B+1.42,0,D+.06,.05,L+.06,TEAL)
 box(.0,B+.9,0,.03,1.8,.03,'#3a2230')                                                // divider between the two halves
 // ---- Sunpogo cooler section, lit pale back and glowing shelf edges
 box(.235,B+.88,-.9,.01,.8,1.7,'#2fb3b6',0,0,0,true)      // burger2 seat: coloured lit back, not a pale void
 for(const y of [.45,.85,1.2])box(-.27,B+y,-.9,.012,.012,1.7,'#46dff0',0,0,0,true)
 for(const y of [.85,1.2])for(let row=0;row<2;row++)for(let i=0;i<14;i++)sunCan(F,-.16+row*.1,B+y+.016,-1.72+i*.12+row*.06,i%3)
 for(let i=0;i<3;i++)box(-.03,B+.45+.1,-1.55+i*.57,.3,.2,.5,SUN3[i][1])
 // ---- Sporesip vial rack: two stepped risers (shelf .85 and shelf .45), a giant hero vial on the top shelf
 for(const [y,steps] of [[.85,3],[.45,3]])for(let st=0;st<steps;st++){
  const sx=-.16+st*.11, hy=.045*(st+1)
  box(sx,B+y+.016+hy/2,.95,.1,hy,1.62,'#3a2230')
  for(let i=0;i<13;i++)vial(F,sx-.0,B+y+.016+hy,.2+i*.12,i+st*2+(y===.85?0:1))
 }
 for(const [hz,k] of [[.45,0],[.95,2],[1.45,4]])vial(F,0,B+1.2+.016,hz,k,1.55)                 // hero vials on the top shelf
 // ---- header: two logo plates
 box(.14,B+2.0,0,.04,.34,L,'#14101f')
 plate('sunpogo-logo',512,128,(a,w,h)=>{a.fillStyle='#14101f';a.fillRect(0,0,w,h);bubble(a,'Sunpogo',['#2a5cff','#ff7a4a','#ffd21f','#ff3fa0','#18c3c3','#ff8f1f','#1aa9a9'],w,h,22)},.105,B+2.0,-.9,1.6,.32)
 plate('sporesip-logo',512,128,(a,w,h)=>{
  a.fillStyle='#7fcff0';a.fillRect(0,0,w,h);a.fillStyle='#ff9a2f'
  for(const [x,y,r] of [[256,46,50],[200,60,38],[312,60,38],[240,34,34],[286,36,32],[150,98,36],[210,104,40],[270,108,40],[330,102,38],[390,96,34]]){a.beginPath();a.arc(x,y,r,0,tau);a.fill()}
  a.fillStyle='#14101f';a.font='900 70px "Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText('sporesip',256,72,420)
 },.105,B+2.0,.9,1.6,.32)
 for(const s of [-1,1])box(.14,B+1.7,s*(L/2-.03),.05,.6,.05,'#3a2230')
 box(.14,B+1.7,0,.05,.6,.04,'#3a2230')
 valveMist(F,B)
}

// ---------------------------------------------------------------------------------------------------------------
export default function build(){
 const {group,box,put,beam,sign}=ctx, col=frame(0,0,0).col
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
 // SipZip water bottles: east end of Pantry Row, north of the Spindle screen. The header's authored front is local -x, so SOUTH used to
 // aim it into the Spindle core wall; -PI/4 turns it north-west, toward the shopping aisle, Pantry Row's coolers and the lane.
 // Nudged 0.1 m east and 0.2 m north so the header's south-west tip clears the Pantry Row mast (-17.62, 15.25).
 sipzip(frame(-16.95,15.55,-PI/4),Y1)
 sipzip(frame(34.8,35.85,-PI/4),ctx.D.levels['2']+.08)      // SipZip beside the Canyon Daypack, Adventure Club trail wall (A4)

 bay2(frame(-23.6,16.25,NORTH),Y1)
 drinks(frame(-19.8,16.25,NORTH),Y1)                          // Sunpogo cans and Sporesip vials, east of the cookie bay

 // ---- shared identity: header rail, pennants, signs and one mast ------------------------------------------------
 // From the Loop east and from Canopy dining the mast reads "PANTRY ROW" over the Spindle screen; from the Loop north and
 // the lane a lower tier reads the same name; the rail sign faces the shopping aisle and a long plate sits on the back row.
 {
  const x0=-26.0, x1=-17.7, zr=15.85, y=Y1+3.0
  beam([x0,y,zr],[x1,y,zr],.035,INK)
  for(const x of [x0,-22.3,x1])beam([x,Y1,zr],[x,y,zr],.03,INK)
  for(let i=0;i<17;i++){
   const x=x0+.25+i*.48
   put('tri',x,y-.3,zr-.02,.3,.3,.02,[TEAL,IVORY,ORANGE][i%3],PI,0,0)
  }
  sign('Pantry Row',-22.1,y+.32,zr-.03,2.8,.5,'#7a3a6a',0,'#ffe7b0')
  // burger2 seat (issue 4): the 'Packaged food and drink' sub-tier under the rail sign is gone; the mast banners carry that line.
  box(-22.1,y+.58,zr-.03,2.9,.03,.04,TEAL,0,0,0,true)                                        // lit underline for night
  // burger2 seat (issue 4): the long back-row "Pantry Row" plate and its two posts are removed (one fixture out for the grown-right-here
  // wall that goes in at the west end). Each cooler keeps its own Bottles / Chilled header, so the back row has one tier.
  // mast at the east end: two tiers, east/west on top, north/south below, a lit finial
  // burger2 seat (issue 1): set back from (-17.62, 15.25) to (-17.8, 16.3), 1 m further north, just east of the drinks bay end. Seen from the
  // dining edge (x -12.5) it now sits further round to the side of the Dripburger counter, and its banner is 2.2 m (was 2.6) wide.
  const mx=-17.8, mz=16.3
  beam([mx,Y1,mz],[mx,Y1+5.3,mz],.035,INK)
  const bn=(ang,x,yy,z,w,h)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),canvasMat('pr-banner',512,176,prBanner));o.position.copy(V(x,yy,z));o.rotation.y=ang;ctx.groups.details1.add(o)}
  bn(PI/2,mx+.04,Y1+4.5,mz,2.2,.76);bn(-PI/2,mx-.04,Y1+4.5,mz,2.2,.76)
  box(mx,Y1+4.5,mz,.05,.76,2.2,'#3a2230')
  box(mx,Y1+4.9,mz,.07,.04,2.2,TEAL,0,0,0,true)                                             // lit top edge
  sign('Pantry Row',mx,Y1+3.5,mz+.04,2.0,.4,'#7a3a6a',PI,'#ffe7b0')   // north face
  sign('Pantry Row',mx,Y1+3.5,mz-.04,2.0,.4,'#7a3a6a',0,'#ffe7b0')    // south face
  box(mx,Y1+3.5,mz,2.0,.4,.06,'#3a2230')
  put('seed',mx,Y1+5.38,mz,.1,.1,.1,ORANGE,0,0,0,true)
 }

 // ---- "Grown right here": a small grow-tower wall at the west end of the shopping aisle (burger2 seat, issue 4) ----------------------
 // The aisle dead-ends at the east face of the MEP0 riser (x -26.6, z 13..16), which was a bare navy wall. A shallow wall of three grow
 // towers (x -26.6..-26.1) answers "where do meals come from?", echoing the burger place's Source Garden on
 // the kitchen roof. It keeps Pantry Row's plum, teal and ivory, with natural leaf greens and orange bulbs: no lime or hot pink.
 // The aisle stays 1.6 m wide (z 13.2..14.8); it is only 0.5 m shorter at the west end.
 {
  const X=-26.6, z0=13.3, z1=14.7, zc=14.0
  box(X+.02,Y1+1.9,zc,.04,3.5,1.55,'#2a1830')                                           // dark frame against the riser
  box(X+.045,Y1+1.75,zc,.012,2.5,1.4,'#2f9d78',0,0,0,true)                              // lit leaf-green back panel
  box(X+.05,Y1+2.9,zc,.012,.3,1.4,'#7fd8a0',0,0,0,true)                                 // lighter band at the top so it glows upward
  box(X+.27,Y1+.28,zc,.5,.56,z1-z0+.1,'#5a2c47')                                        // plum planter trough
  box(X+.27,Y1+.58,zc,.56,.05,z1-z0+.16,TEAL)                                           // teal rim
  box(X+.27,Y1+.6,zc,.46,.03,z1-z0,'#4a3326')                                           // soil
  const tower=(z,k)=>{
   const H=3.1
   col(X+.27,Y1+.62,z,.05,H-.62,'#fff2cd',true)                                        // lit ivory column
   for(let t=0;t<4;t++){
    const y=Y1+1.05+t*.58, r=.21
    put('post',X+.27,y,z,r,.04,r,TEAL); put('post',X+.27,y+.035,z,r*.88,.03,r*.88,'#5a3b2f')
    for(let q=0;q<6;q++){const a=q*tau/6+t+k,lr=r*.78
     put('stone',X+.27+cos(a)*lr,y+.13,z+sin(a)*lr,.085,.09+.03*((q+t+k)%3),.085,['#4fae5a','#86cf63','#2f8f6a'][(q+t)%3])}
   }
   put('seed',X+.27,Y1+H+.1,z,.07,.07,.07,ORANGE,0,0,0,true)
  }
  ;[13.62,14.0,14.38].forEach((z,k)=>tower(z,k))
  for(let q=0;q<9;q++)put('stone',X+.4+((q*.37)%.2),Y1+.68,z0+.05+q*.16,.09,.09,.09,['#4fae5a','#86cf63','#2f8f6a'][q%3])   // trough greens
  box(X+.3,Y1+3.62,zc,.06,.36,1.5,'#7a3a6a')
  sign('Grown right here',X+.335,Y1+3.62,zc,1.42,.32,'#7a3a6a',PI/2,'#ffe7b0')
  box(X+.3,Y1+3.84,zc,.07,.03,1.5,TEAL,0,0,0,true)                                      // lit top edge for night
 }
}

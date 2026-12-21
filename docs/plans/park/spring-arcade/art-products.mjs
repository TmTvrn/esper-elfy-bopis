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
 // painted floor contact shadow beneath the plinth
 box(cx,B+.003,cz,1.06,.006,L+.2,'#241638')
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
 box(0,B+.003,0,D+.16,.006,L+.16,'#241638')                              // painted floor contact shadow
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
 const clips=coldCase(F,B)
 for(const [z,i] of [[-.5,6],[.15,7]]){
  clips.decal(i*4,-z,1.429,.346,.541,.111)
  clips.decal(i===6?59:60,-z,1.718,.216,.104,.106)
 }
 clips.panel(0,1.398,.331,L+.06,.06,'#8a4238','#ffd66b')
 clips.panel(0,1.955,.078,L,.028,'#ff8242','#ffe6ad')
 clips.finish('Preserves • prices and seals')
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
 box(0,B+.003,0,1.06,.006,2.16,'#241638')
 const C=coldCase(F,B)
 box(0,B+.344,0,.9,.533,2.0,WH)
 box(-.04,B+.06,0,.8,.1,1.9,'#8e77b8')
 C.lid(63,0,.614,0,1.97,.854,'#48988d')
 for(const s of [-1,1]){
  C.bar(0,.728,s*.415,2,.231,.065,WH)
  C.bar(0,.856,s*.415,2,.027,.064,'#6acfc3',true)
  C.bar(s*.964,.741,0,.078,.254,.837,WH)
  for(let i=0;i<6;i++){
   const x=s*.186,z=-.75+i*.3
   put('flute',x,B+.693,z,.122,.155,.122,WH,PI,0,0)
   col(x,B+.757,z,.126,.033,LAV)
   C.decal(62,-z,.69,.114-x,.126)
   C.lid(61,-z,.792,-x,.216)
  }
  for(const k of [-1,1])C.bar(s*.732+k*.089,.898,.356,.027,.091,.036,IVORY)
  C.bar(s*.732,.95,.356,.207,.03,.042,IVORY)
  C.bar(s*.467,.867,0,.909,.024,.027,'#8eddcc',true)
  for(const d of [-.391,.391])C.bar(s*.471,.861,d,.91,.021,.025,IVORY)
  C.lid(58,s*.82,.87,-.266,.115)
 }
 // Two shallow iced sliders. The actual shelf and cups show through the glazing.
 const glass=new T.Mesh(new T.PlaneGeometry(.818,1.87),new T.MeshBasicMaterial({color:'#a7fff9',opacity:.21,transparent:true,depthWrite:false}))
 glass.rotation.x=-PI/2;F.mesh(glass,0,B+.853,0)
 C.finish('Ghost Cream • freezer stock')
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
 const {box,put,sign,ball,col,beam}=F
 const VI='#3b2a9a', CY='#46dff0', CH='#c3ccd6', FROST='#dffaff', BERRY='#9b5eff', k=1.1
 // Painted floor contact shadow & fluted Pantry Row counter cabinet with brass corner brackets
 box(0,B+.003,0,.96,.006,1.48,'#241638')
 box(0,B+.5,0,.8,1.0,1.3,PLUM)
 box(-.38,B+.05,0,.08,.1,1.28,'#411933')
 for(const s of [-1,1]){
  box(0,B+.52,s*.655,.72,.88,.018,'#6b2041')
  for(const x of [-.38,.38]){
   box(x,B+.1,s*.645,.07,.07,.06,BRASS)
   box(x,B+.96,s*.645,.07,.07,.06,BRASS)
  }
 }
 box(0,B+1.02,0,.86,.05,1.36,TEAL)
 box(-.44,B+1.03,0,.02,.02,1.3,CY,0,0,0,true)
 box(-.415,B+.98,0,.012,.014,1.26,FROST,0,0,0,true)
 // Sculpted dispenser chassis & glowing overhead frosted canopy crown with crystalline icicle trim
 box(.08,B+1.02+.36*k,0,.5*k,.72*k,.68*k,VI)
 box(.08,B+1.02+.74*k,0,.54*k,.055,.74*k,'#2a1d66')
 for(const s of [-1,1])box(-.15,B+1.02+.36*k,s*.33*k,.03,.7*k,.03,BRASS)
 box(-.1,B+1.02+.5*k,0,.12,.5*k,.58*k,'#2a1d66')
 // Left icy-swirl tank: glowing frosted cyan droplet dome, frosty swirl rings, glowing mushroom mark & icicle collar
 col(-.17,B+1.02+.68*k,-.12,.215*k,.045,BRASS)
 ball(-.17,B+1.02+.98*k,-.12,.2*k,.24*k,.2*k,CY,true,'seed')
 put('band',-.17,B+1.02+.91*k,-.12,.215*k,.215*k,.215*k,FROST,PI/2+.22,0,.18,true)
 put('band',-.17,B+1.02+1.06*k,-.12,.175*k,.175*k,.175*k,'#a9f5ff',PI/2-.2,0,-.15,true)
 put('spire',-.17,B+1.02+1.34*k,-.12,.19*k,.34*k,.19*k,CY,0,0,0,true)
 put('stone',-.17,B+1.02+1.52*k,-.12,.05,.07,.05,FROST,0,.4,0,true)
 box(-.375,B+1.02+.98*k,-.12,.03,.2*k,.05,'#ffffff',0,0,0,true)
 put('half',-.375,B+1.02+1.1*k,-.12,.03,.1*k,.2*k,'#ffffff',0,0,0,true)
 // Crystalline icicle trim hanging around the frosted dispenser crown & tank collar
 for(let i=0;i<7;i++){
  const a=-PI*.42+i*PI*.84/6, ic=i%2?FROST:'#7fe8ff'
  put('spire',-.17-cos(a)*.215*k,B+1.02+.66*k,-.12+sin(a)*.215*k,.022,.085+.03*(i%2),.022,ic,PI,0,0,true)
 }
 // Right icy-swirl tank: distinct berry-violet & magenta-ice swirling dispenser tank with frosted cap & crystal finial
 col(-.17,B+1.02+.38*k,.27*k,.125*k,.04,BRASS)
 col(-.17,B+1.02+.42*k,.27*k,.115*k,.24*k,BERRY,true)
 col(-.17,B+1.02+.66*k,.27*k,.115*k,.22*k,'#ff66c4',true)
 col(-.17,B+1.02+.88*k,.27*k,.115*k,.15*k,'#9ad7ff',true)
 put('band',-.17,B+1.02+.58*k,.27*k,.128*k,.128*k,.128*k,FROST,PI/2+.3,0,.22,true)
 put('band',-.17,B+1.02+.80*k,.27*k,.128*k,.128*k,.128*k,'#ffd0f2',PI/2-.28,0,-.2,true)
 col(-.17,B+1.02+1.03*k,.27*k,.125*k,.045,BRASS)
 put('dome',-.17,B+1.02+1.07*k,.27*k,.115*k,.095*k,.115*k,FROST,0,0,0,true)
 put('stone',-.17,B+1.02+1.18*k,.27*k,.055*k,.065*k,.055*k,'#e9fbff',0,.5,0,true)
 for(let i=-1;i<=1;i++)put('spire',-.28,B+1.02+1.02*k,.27*k+i*.07,.018,.075,.018,FROST,PI,0,0,true)
 // Recessed slotted chrome drip tray & twin brass dispenser heads with sculpted chrome tap levers
 box(-.3,B+1.067,.07,.25,.044,.76,CH)
 for(let i=-4;i<=4;i++)box(-.3,B+1.09,.07+i*.078,.19,.004,.022,'#2a1d66')
 for(const [tz,knob] of [[-.12,'#ffd23a'],[.27*k,CY]]){
  box(-.25,B+1.405,tz,.2,.08,.28,BRASS)
  col(-.31,B+1.315,tz,.033,.05,'#2a1d66')
  beam([-.32,B+1.415,tz+.065],[-.395,B+1.57,tz+.065],.014,CH)
  beam([-.395,B+1.57,tz+.065],[-.41,B+1.61,tz+.065],.012,FROST)
  ball(-.41,B+1.615,tz+.065,.038,.038,.038,knob,true)
 }
 // Layered icy slush cups with bendy straws on the drip tray and counter ledge, plus a spare cup stack
 const slushCup=(x,y,z,c1,c2,straw)=>{
  put('flute',x,y+.07,z,.075,.14,.075,FROST,PI,0,0)
  col(x,y+.025,z,.062,.045,c1,true)
  col(x,y+.075,z,.068,.045,c2,true)
  ball(x,y+.14,z,.068,.052,.068,c1,true,'seed')
  beam([x,y+.16,z],[x-.01,y+.245,z+.015],.0065,straw,true)
  beam([x-.01,y+.245,z+.015],[x-.055,y+.27,z+.04],.0065,straw,true)
 }
 slushCup(-.31,B+1.09,-.12,CY,'#7ef9c8','#ff3fa0')
 slushCup(-.31,B+1.09,.27*k,'#ff66c4',BERRY,CY)
 slushCup(-.26,B+1.045,.52,'#ff964d',CY,'#7fe030')
 for(let j=0;j<4;j++)col(-.24,B+1.045+j*.024,-.52,.068,.02,j%2?FROST:'#b8eaff')
 // Brass-framed Icespore fascia plate (exact spelling preserved)
 box(-.402,B+.62,0,.022,.28,1.11,BRASS)
 sign('Icespore',-.416,B+.62,0,1.05,.24,VI,W,'#7fe8ff')
 box(-.398,B+.82,0,.012,.03,1.08,CY,0,0,0,true)
 for(const s of [-1,1])put('stone',-.418,B+.62,s*.53,.014,.018,.018,FROST,0,0,0,true)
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

// Pantry Row enamel work. Local u runs west along the displays, d projects towards the cart lane.
// The glass colours include the lit edges and reflected teal / warm highlights, so even the tiny
// stock can share one opaque batch without sorting nested transparent shells or adding lights.
const enamel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
function enamelShop(X,B,Z){
 const pos=[], rgb=[], indices=[], pigments=new Map()
 function vertex([u,y,d],paint,strength=1){
  if(!pigments.has(paint))pigments.set(paint,new T.Color(paint))
  const c=pigments.get(paint)
  rgb.push(c.r*strength,c.g*strength,c.b*strength)
  pos.push(-u,y,-d)
  return pos.length/3-1
 }
 function join(a,b){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   if(a[i]!==a[j])indices.push(a[i],a[j],b[i])
   if(b[i]!==b[j])indices.push(b[i],a[j],b[j])
  }
 }
 // Sections of a turned piece: [height, radius, rim colour, optional offset along u].
 function lathe(u,y,d,sections,n=10,depth=1,sheen=0){
  let prev
  for(const [h,r,c,shift=0] of sections){
   const row=r===0?Array(n).fill(vertex([u+shift,y+h,d],c)):
    Array.from({length:n},(_,i)=>{
     const a=tau*i/n
     const v=vertex([u+shift+r*sin(a),y+h,d+r*depth*cos(a)],c,.77+.23*cos(a+.95))
     if(sheen&&(i===n-1||i===2))for(let k=v*3;k<v*3+3;k++)rgb[k]+=sheen*(i===2?.32:1)
     return v
    })
   if(prev)join(prev,row)
   prev=row
  }
 }
 // Swept polygonal ribbon or hose. Cross sections follow the spine in u/y and may taper to points.
 function hose(path,col,n=7,depth=1){
  let prev
  for(let j=0;j<path.length;j++){
   const [u,y,d,r,c=col]=path[j],a=path[Math.max(j-1,0)],b=path[Math.min(j+1,path.length-1)]
   const ang=Math.atan2(b[1]-a[1],b[0]-a[0])
   const row=r===0?Array(n).fill(vertex([u,y,d],c)):Array.from({length:n},(_,i)=>{
    const t=tau*i/n,q=r*sin(t),k=.35+.65*Math.max(0,cos(t-.85))
    const v=vertex([u-q*sin(ang),y+q*cos(ang),d+depth*r*cos(t)],c,k)
    if(i===1||i===n-1){
     const l=i===1?.24:.06
     rgb[3*v]+=l*.7;rgb[3*v+1]+=l;rgb[3*v+2]+=l
    }
    return v
   })
   if(prev)join(prev,row)
   prev=row
  }
 }
 function gem(u,y,d,rx,ry,rd,c,rim=c,n=10){
  let prev
  for(const [r,h,color] of [[0,-1,rim],[1,0,rim],[.8,.65,c],[0,1,c]]){
   const row=r===0?Array(n).fill(vertex([u,y,d+h*rd],color)):Array.from({length:n},(_,i)=>{
    const t=tau*i/n
    return vertex([u+r*rx*sin(t),y+r*ry*cos(t),d+h*rd],color,.72+.27*cos(t+.65))
   })
   if(prev)join(prev,row)
   prev=row
  }
 }
 function star(u,y,d,r,c,points=5,inner=.35,ratio=1){
  const center=vertex([u,y,d+.002],c)
  const row=Array.from({length:points*2},(_,i)=>{
   const a=i*PI/points,b=i%2?r*inner:r
   return vertex([u+b*sin(a),y+b*cos(a)*ratio,d],c)
  })
  join(row,Array(row.length).fill(center))
 }
 function finish(name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(indices)
  const o=new T.Mesh(g,enamel)
  o.position.copy(V(X,B,Z));o.name=name;ctx.groups.details1.add(o)
 }
 return {lathe,hose,gem,star,finish}
}

const BRASS='#ffb335', COPPER='#ad4933', ICE='#e9fffc'
// Water-wisp shop sculpture, perched on the left of the top tier. The crest curls back over
// the visor, with the scarf blowing out beneath the original #62 logo.
function waterWisp(S){
 const {hose,gem,lathe,star}=S
 const blue='#167ce8', tide='#00d6ee', aqua='#62f9ff', deep='#114fbb', lime='#d3e722'
 // Grounded contact shadow puddle beneath the wisp on the top carousel tier.
 lathe(.05,1.431,.04,[[0,0,'#2b1a46'],[0,.22,'#4d3166'],[0,.29,'#8e6fa0']],14,.82)
 hose([[.11,1.43,0,.205,deep],[.06,1.51,.01,.166,blue],[-.015,1.615,0,.13,tide],[-.026,1.76,0,.084],[0,1.89,0,.074],[.036,1.965,.01,.139],[.025,2.08,0,.186],[.005,2.18,0,.168],[-.043,2.275,0,.127,blue],[-.037,2.363,.005,.097],[.022,2.45,.005,.071],[.113,2.483,.018,.05,aqua],[.2,2.46,.02,.031],[.258,2.407,.03,0]],tide,12,.86)
 // Crisp hanging droplet under the curled wave crest with bright specular tear glint & mist bead.
 hose([[.252,2.27,.04,0],[.252,2.286,.04,.028,deep],[.252,2.312,.04,.031],[.252,2.38,.04,0,aqua]],tide,8)
 gem(.244,2.316,.068,.009,.014,.005,ICE,ICE,6)
 gem(.206,2.392,.054,.011,.011,.008,aqua,ICE,6)
 // Splash curling up from the base, and translucent caustic glints following the crest & tail wave.
 hose([[.24,1.431,.045,.015],[.114,1.494,.1,.096],[-.076,1.536,.11,.093],[-.198,1.622,.064,.067],[-.219,1.717,.055,.052],[-.17,1.785,.065,.041,tide],[-.092,1.805,.074,.018,aqua],[-.056,1.778,.08,0,aqua]],blue,9)
 hose([[-.135,2.237,.088,0],[-.116,2.345,.078,.009],[-.017,2.46,.055,.007],[.066,2.503,.051,.004],[.163,2.503,.037,0]],ICE,4)
 hose([[-.185,1.625,.124,0],[-.195,1.71,.108,.007],[-.152,1.78,.105,.006],[-.095,1.798,.096,0]],ICE,4)
 // Curved coral visor with polished warm-gold rim chamfers and three glowing plum-magenta lenses.
 lathe(.023,2.068,.019,[[-.091,.184,'#ff952d'],[-.08,.222,'#ffe078'],[-.066,.227,'#ff4625'],[.048,.227,'#ff7960'],[.061,.223,'#ffd294'],[.073,.197,'#ff633a']],16,.9,.07)
 for(const i of [-1,0,1]){
  const u=.065+i*.141,y=2.066-i*.008,d=[.211,.223,.12][i+1],r=i?.047:.094
  gem(u,y,d,r*1.04,r*1.04,.025,'#ffbf76','#dc2f48')
  gem(u,y,d+.014,r*.9,r*.9,.037,i?'#ef0076':'#7f0047','#490034')
  gem(u-.32*r,y+.42*r,d+.048,.22*r,.13*r,.005,'#fff2e9','#ffa2db',6)
 }
 hose([[-.002,2.036,.279,0],[.025,2.064,.281,.009],[.06,2.078,.282,.014],[.095,2.072,.281,.01],[.128,2.044,.279,0]],'#fffca8',6)
 // Rib-knit lime collar with sculpted vertical knit ridges and striped rippling tail.
 for(let i=0;i<5;i++){
  const y=1.745+i*.026,r=.124-.018*sin(i*PI/4)
  lathe(-.016,y,0,[[-.017,r-.008,'#77891a'],[-.003,r+.004,lime],[.014,r,'#fffa48']],14,.93)
  hose([[.04,y,-.023,.018],[.173,y+.041,-.02,.019],[.296,y+.01,-.016,.018],[.44,y+.082,-.008,.019],[.543,y+.059,0,.019],[.663,y-.015,.025,.017],[.731,y+.037-.012*i,.035,0]],i===4?'#fff843':i===2?'#9eb818':lime,5)
 }
 for(let j=-3;j<=3;j++){
  const a=j*.36
  hose([[-.016+.122*sin(a),1.735,.115*cos(a),.006],[-.016+.116*sin(a),1.862,.108*cos(a),.006]],j%2?'#f4f85a':'#8fa416',4)
 }
 // Drinking flask and mouthpiece. The offset of successive rings inclines the flask into the grip.
 lathe(.325,1.53,.166,[[0,0,'#66002e'],[0,.073,'#a10042'],[.018,.09,'#ff317a'],[.034,.089,'#9b0035'],[.182,.09,'#ff0072',-.024],[.185,.091,'#ffdfec',-.024],[.194,.091,'#fa409f',-.025],[.239,.085,'#c70058',-.03],[.261,.057,'#ff69b2',-.032],[.268,.065,'#86002d',-.033],[.306,.058,'#ff2686',-.038],[.318,0,'#ff95d4',-.039]],12,1,.24)
 // Diagonal grip wrap, specular gleam & mini charm on the wisp's pink SipZip flask.
 hose([[.255,1.575,.236,0],[.248,1.67,.242,.007],[.238,1.765,.234,.005],[.232,1.815,.22,0]],'#ffe4f2',4)
 for(let j=0;j<2;j++)hose(Array.from({length:9},(_,l)=>{
  const a=tau*l/8;return [.312+.09*sin(a),1.665+.038*sin(a)+.012*j,.166+.09*cos(a),.006]
 }),j?'#fff5e9':'#ffc8e4',4)
 gem(.28,1.635,.252,.024,.03,.008,ICE,'#ff9bd0',6)
 star(.28,1.635,.262,.016,'#ff1d86',4,.45,1.2)
 hose([[.286,1.836,.166,.019],[.269,1.893,.171,.021],[.223,1.926,.18,.02],[.137,1.95,.14,.02],[.102,1.953,.115,.023]],'#ff0c7c',8)
 gem(.104,1.95,.122,.033,.033,.019,'#e91273','#7c004e')
 hose([[-.049,1.64,.042,.061],[.025,1.54,.124,.063],[.133,1.542,.19,.05],[.202,1.612,.218,.039],[.226,1.681,.22,.045]],tide,9)
 for(let j=0;j<3;j++){
  const y=1.58+.064*j,u=.245-j*.012
  hose([[.2,y-.01,.204,.029],[u,y+.018,.237,.026],[u+.053,y+.042,.253,.02,aqua],[u+.078,y+.037,.259,0,aqua]],tide,7)
 }
 // Articulated thumb wrapping near the upper flask rim.
 hose([[.215,1.69,.218,.024],[.232,1.74,.235,.02],[.26,1.765,.236,.014,aqua],[.278,1.762,.232,0,aqua]],tide,6)
}

function sipzipKiosk(F,B){
 const {box,sign,beam,put}=F, S=enamelShop(-16.55,B,15.4)
 const {lathe,hose,gem,star}=S
 // Painted floor contact shadow under the SipZip pedestal.
 lathe(.4,.003,.15,[[0,0,'#201232'],[0,.54,'#2d1946'],[0,.64,'#47355c']],18)
 lathe(.4,0,.15,[[0,.49,'#220e39'],[.071,.5,'#503377'],[.08,.52,'#2ed1ff'],[.094,.52,ICE],[.1,0,'#372052']],16)
 for(const u of [.16,.64]){
  lathe(u,.1,-.075,[[0,.046,COPPER],[.08,.036,BRASS],[.09,.028,'#24415e'],[1.31,.028,'#73b1c2']],8)
  for(const y of [.35,.87,1.39]){
   hose([[u-.02,y-.164,-.073,.024],[u+.066,y-.028,.061,.038]],BRASS,6)
   gem(u+.062,y-.032,.072,.024,.024,.014,'#ffef9a',COPPER,6)
  }
 }
 for(let t=0;t<3;t++){
  const y=.35+t*.52, r=.82-.12*t
  lathe(.4,y,.15,[[-.026,0,'#463057'],[-.026,r-.054,'#905477'],[-.018,r-.012,'#ffc280'],[-.011,r,'#e3c9eb'],[.014,r,ICE],[.019,r,'#adfaff'],[.034,r,'#e6bde2'],[.04,r-.017,'#ffeedf'],[.04,0,'#ae8ab7']],20)
  const set=[[1,2,3,4,0,4,5,2],[3,4,5,2,0,1],[4,5,0,2]][t]
  for(const [i,k] of set.entries()){
   const front=i<(t?3:4)
   const u=front?[.087,.184,.407][t]+i*[.211,.221,.181][t]:[.117,.195,.698][t]+(i-(t?3:4))*.217
   const d=front?[.543,.45,.346][t]-.031*(i-1)**2:[.084,.108,.064][t]
   const h=y+.04,[c,pale,cap]=SZ[k]
   lathe(u,h+.001,d,[[0,0,'#4e225b'],[0,.084,'#945582'],[0,.118,'#e4bad5']],10,.88)
   lathe(u,h+.002,d,[[0,.062,c],[.017,.087,pale],[.035,.088,c],[.207,.088,c],[.212,.088,ICE],[.217,.088,c],[.257,.087,pale],[.284,.055,pale],[.296,.055,c],[.298,.065,'#4d2349'],[.303,.069,pale],[.337,.068,c],[.347,.06,pale],[.347,0,c]],10,1,.18)
   if(front)hose([[u-.05,h+.05,d+.074,0],[u-.052,h+.145,d+.078,.007],[u-.05,h+.24,d+.074,.005],[u-.042,h+.272,d+.06,0]],ICE,4)
   if(cap==='loop')hose([[u-.029,h+.342,d,.009],[u-.029,h+.389,d,.01],[u-.014,h+.412,d,.01],[u+.023,h+.421,d,.01],[u+.046,h+.409,d,.009],[u+.047,h+.381,d,.009],[u+.021,h+.349,d,.009]],c,6)
   else hose([[u,h+.342,d,.017],[u,h+.388,d,.014],[u+.018,h+.407,d,.014],[u+(cap==='spout'?.045:.08),h+.43,d,.014],[u+(cap==='spout'?.045:.08),h+.432,d,.009,'#3f1e54']],c,7)
   // Slightly slanted silk grip around each flask, with a molded charm & distinct colorway icon hanging off the near end.
   for(let j=0;j<3;j++)hose(Array.from({length:11},(_,l)=>{
    const a=tau*l/10;return [u+.09*sin(a),h+.16+.049*sin(a)+.011*j,d+.09*cos(a),.007]
   }),['#dfafd8','#fff5e9','#ffdee5'][j],4)
   const cu=u-.038, cy=h+.12, cd=d+.087
   gem(cu,cy,cd,.033,.042,.01,ICE,'#f9be90',8)
   if(k===0)hose([[cu,cy-.022,cd+.012,0],[cu,cy-.01,cd+.012,.015],[cu,cy+.005,cd+.012,.012],[cu,cy+.024,cd+.012,0]],c,5)        // cyan water drop
   else if(k===3)hose([[cu+.008,cy+.024,cd+.012,.005],[cu-.011,cy+.003,cd+.012,.007],[cu+.011,cy-.003,cd+.012,.007],[cu-.008,cy-.024,cd+.012,.005]],c,4) // orange bolt
   else if(k===4)star(cu,cy,cd+.012,.024,c,3,.52,1.25)                                                                         // green leaf
   else if(k===1)star(cu,cy,cd+.012,.022,c,5,.65,1.05)                                                                         // blue berry cluster
   else star(cu,cy,cd+.012,.025,c,4,.38,1.25)                                                                                  // pink & purple sparkle star
  }
 }
 waterWisp(S)
 S.finish('SipZip • water wisp and flask carousel')
 // Sculpted beveled hexagonal plum-and-brass canopy header framing the approved art-logos overlay (logo sits at x -.347, z +/-.43).
 box(-.302,B+2.42,0,.063,.374,.93,'#5a103e')
 box(-.323,B+2.42,0,.023,.343,.891,'#1c0a33')
 box(-.305,B+2.618,0,.072,.034,.78,BRASS)
 box(-.305,B+2.222,0,.068,.026,.78,COPPER)
 for(const s of [-1,1]){
  beam([-.27,B+2.29,.394*s],[-.27,B+2.95,.394*s],.01,BRASS)
  put('post',-.27,B+2.64,.394*s,.022,.035,.022,COPPER)
  // Chamfered wing shields & brass ear tabs giving the arcade hexagon silhouette
  box(-.308,B+2.42,s*.485,.058,.24,.065,'#5a103e')
  box(-.322,B+2.42,s*.515,.042,.15,.045,BRASS)
  put('stone',-.344,B+2.42,s*.518,.014,.018,.018,IVORY,0,0,0,true)
  box(-.338,B+2.4,s*.457,.033,.049,.037,BRASS)
  box(-.316,B+2.154,s*.346,.047,.157,.022,BRASS)
  put('stone',-.348,B+2.157,s*.345,.009,.014,.014,IVORY)
 }
 box(-.305,B+2.156,0,.04,.154,.699,COPPER)
 box(-.314,B+2.075,0,.046,.016,.71,BRASS)
 sign('Water bottles',-.328,B+2.156,0,.68,.129,'#fff1d9',W,'#281034')
}

// ---- Daily Pour cup stand (Studio #25/#76 + Products #11): blue speckled donut stand, cobalt bowl; no "coffee" ----
function dailyPour(F,B){
 const {box,put,beam,sign,col,ball,mesh}=F
 const BL='#8fb1d4', COB='#1b3f9a', GLOW='#2f66e0', CREAM='#fff1d6'
 // Painted floor contact shadow & brass-trimmed faceted pedestal base
 put('post',0,B+.003,0,.54,.006,.54,'#241638')
 col(0,B+.006,0,.43,.04,'#3a2230')
 col(0,B+.046,0,.415,.022,BRASS)
 put('post',0,B+.095,0,.39,.07,.39,BL)
 const ring=new T.Mesh(new T.TorusGeometry(.26,.14,8,18),new T.MeshStandardMaterial({color:BL,flatShading:true}))
 ring.rotation.y=PI/2
 mesh(ring,0,B+.5,0)
 // Subtle speckled glaze accents along the faceted blue donut flanks
 for(let i=0;i<8;i++){
  const a=i*tau/8+.2, ry=.5+.26*sin(a), rz=.26*cos(a)
  for(const s of [-1,1])put('stone',s*.132,B+ry,rz,.018,.018,.018,i%2?'#4264a8':'#dceeff')
 }
 col(0,B+.89,0,.39,.028,BRASS)
 put('post',0,B+.97,0,.38,.1,.38,BL)
 // Glowing cobalt bowl with concentric luminous rings & warm brass lip
 put('dome',0,B+1.06,0,.46,.2,.46,COB,PI,0,0)
 put('band',0,B+1.06,0,.455,.455,.455,BRASS,PI/2,0,0)
 put('post',0,B+1.066,0,.43,.012,.43,GLOW,0,0,0,true)
 put('band',0,B+1.074,0,.32,.32,.32,'#62d8ff',PI/2,0,0,true)
 put('band',0,B+1.077,0,.17,.17,.17,'#f3e6c8',PI/2,0,0,true)
 // Central glowing cream pour stream, brass spout crown, and tiered cup carousel tray
 beam([0,B+1.07,0],[0,B+1.65,0],.018,CREAM,true)
 col(0,B+1.64,0,.055,.045,BRASS)
 put('dome',0,B+1.685,0,.05,.04,.05,COPPER)
 col(0,B+1.31,0,.235,.024,'#3a2230')
 put('band',0,B+1.324,0,.24,.24,.24,BRASS,PI/2,0,0)
 // Hero cup catching the pour stream + 4 colorful reusable cups on the carousel tray + side cup stack
 put('flute',0,B+1.135,0,.068,.12,.068,CREAM,PI,0,0)
 col(0,B+1.185,0,.065,.018,'#ff964d',true)
 const cupCols=[['#2f66e0',CREAM],['#ff8a1f','#ffe7b0'],['#36ae97',ICE],['#9b4964','#ffd0e6']]
 cupCols.forEach(([c,lid],i)=>{
  const a=i*PI/2+PI/4, cx=cos(a)*.15, cz=sin(a)*.15
  put('flute',cx,B+1.385,cz,.048,.095,.048,c,PI,0,0)
  col(cx,B+1.43,cz,.05,.016,lid)
 })
 for(let j=0;j<3;j++)put('flute',-.04,B+1.105+j*.032,.3,.05,.06,.05,j%2?CREAM:'#62d8ff',PI,0,0)
 // Warm brass-and-enamel Daily Pour cup station arch framing the sign on both south and north approaches
 for(const s of [-1,1]){
  beam([.04,B+1.06,s*.41],[.04,B+1.84,s*.41],.018,BRASS)
  beam([.04,B+1.84,s*.41],[.04,B+2.14,s*.24],.018,BRASS)
  put('stone',.04,B+1.09,s*.41,.03,.03,.03,COPPER)
  put('stone',.04,B+1.84,s*.41,.026,.026,.026,COPPER)
 }
 beam([.04,B+2.14,-.24],[.04,B+2.14,.24],.02,BRASS)
 ball(.04,B+2.175,0,.042,.042,.042,'#ffdf85',true)
 box(-.058,B+1.95,0,.056,.31,.93,'#4a1d42')
 box(-.06,B+2.11,0,.066,.028,.95,BRASS)
 box(-.06,B+1.79,0,.066,.024,.95,COPPER)
 for(const s of [-1,1])put('stone',-.095,B+1.95,s*.445,.014,.016,.016,IVORY,0,0,0,true)
 sign('Daily Pour',-.092,B+1.95,0,.86,.24,'#f08a32',W,'#2c1a3a')
 sign('Daily Pour',-.024,B+1.95,0,.86,.24,'#f08a32',W+PI,'#2c1a3a')
}

// The cold wall uses one small print sheet. Each mark sits on its own pack or clip.
// Prices follow coordination/vendor/stock/inventory.tsv (the products table shows units).
const coldTags=[['Cap Fizz',2],['Moonmilk',6],['Petalwhip',5],['Bloom Tonic',2],['Fireroot',7],['Prismmilk',2],['Bluebellion',8],['Citralore',9]]
function coldPrint(a){
 const oval=(x,y,w,h,c,r=0)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,r,0,tau);a.fill()}
 const line=(c,w,...pts)=>{a.strokeStyle=c;a.lineWidth=w;a.beginPath();pts.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.stroke()}
 const word=(s,x,y,h,w,c,face='sans-serif')=>{a.font='900 '+h+'px '+face;a.fillStyle=c;a.fillText(s,x,y,w)}
 const tile=(i,f)=>{a.save();a.translate((i%8)*64,Math.floor(i/8)*64);f();a.restore()}
 a.textAlign='center';a.textBaseline='middle';a.lineCap='round';a.lineJoin='round'
 coldTags.forEach(([label,price],i)=>tile(i*4,()=>{
  a.fillStyle='#ffbc69';a.beginPath();a.roundRect(3,3,250,58,18);a.fill()
  a.fillStyle='#fff1d5';a.beginPath();a.roundRect(6,6,244,51,16);a.fill()
  word(label,94,34,39,160,'#41152e')
  line('#b45b0c',5,[181,32],[195,14],[209,32],[195,50],[181,32])
  oval(195,31,8,12,'#ffaf19');oval(193,27,3,6,'#fffbc2')
  word(price,229,34,45,31,'#381433')
 }))
 ;['CHILLED','BOTTLES','PRISMMILK'].forEach((name,i)=>tile(32+i*4,()=>{
  const g=a.createLinearGradient(0,0,0,64)
  g.addColorStop(0,'#208b91');g.addColorStop(.64,'#114861');g.addColorStop(1,'#146773')
  a.fillStyle=g;a.fillRect(1,1,254,62)
  word(name,129,37,51,211,'#160e32','serif');word(name,128,33,51,211,IVORY,'serif')
  for(const x of [14,242]){line(BRASS,6,[x,20],[x,45]);line(IVORY,4,[x-5,32],[x+5,32])}
 }))
 for(let i=0;i<4;i++)tile(44+i,()=>{
  a.strokeStyle=ICE;a.lineWidth=3.8
  for(let k=0;k<=i;k++){
   const r=18-k*4
   a.beginPath();a.moveTo(32,6+k*4)
   a.bezierCurveTo(32-r*1.9,42,32-r,37+r,32,37+r)
   a.bezierCurveTo(32+r,37+r,32+r*1.9,42,32,6+k*4);a.stroke()
  }
 })
 for(let i=0;i<4;i++)tile(48+i,()=>{
  oval(32,32,30,30,'#ffc36e');oval(32,32,29,29,'#191b46')
  line('#b57796',1,[7,24],[17,13],[39,9],[53,23],[55,45],[35,57],[13,47],[7,24])
  for(const [x,y] of [[7,24],[17,13],[39,9],[53,23],[55,45],[35,57],[13,47],[22,53],[22,11]])oval(x,y,1.8,1.8,IVORY)
  oval(32,32,17,18,IVORY)
  if(i<3)oval(38+6*i,26,16-2*i,17,'#191b46')
  line(IVORY,2,[42,17],[42,25]);line(IVORY,2,[38,21],[46,21])
 })
 tile(52,()=>{
  oval(32,32,29,30,'#92e1d1')
  for(let i=0;i<6;i++){
   const t=tau*i/6
   oval(32+cos(t)*22,32+sin(t)*22,4,10,'#fff8d6',t+.4)
   oval(32+cos(t)*14,32+sin(t)*14,9,10,'#d52368',t)
  }
  for(let j=0;j<3;j++)line('#ffb1c4',2,...Array.from({length:18},(_,i)=>{
   const r=i+2,t=i*.16+j*tau/3;return [32+cos(t)*r,32+sin(t)*r]
  }))
  oval(50,47,5,8,IVORY,.5)
 })
 for(let i=0;i<2;i++)tile(53+i,()=>{
  const c=i?'#db2637':'#fb9a14'
  word('Cap',31,15,24,50,'#652334','serif')
  word('Fizz',32,34,23,50,'#652334','serif')
  a.fillStyle=c;a.fillRect(4,44,56,16)
  word(i?'Spice':'Honey',32,53,14,51,'white')
 })
 tile(55,()=>{
  for(const s of [-1,1]){
   oval(32+s*10,40,7,18,'#1bb593',s*.9)
   oval(32+s*10,22,8,15,'#aa3f91',s*.7)
  }
  oval(32,21,9,16,'#ff8e20');oval(30,19,3,9,'#fff4a7')
 })
 tile(56,()=>{
  oval(32,32,22,28,'#ffcf83')
  for(let i=0;i<3;i++)line(i===1?'#fb6430':'#b32f17',5,[19+i*10,46],[25+i*10,35],[19+i*10,25],[25+i*10,15])
 })
 tile(57,()=>{word('3°',33,35,42,50,INK)})
 tile(58,()=>{for(let j=0;j<6;j++){
  const t=j*tau/6
  line(IVORY,3,[32,32],[32+cos(t)*26,32+sin(t)*26])
  for(const s of [-1,1])line(IVORY,3,[32+cos(t)*14,32+sin(t)*14],[32+cos(t+s*.34)*21,32+sin(t+s*.34)*21])
 }})
 tile(59,()=>line('#ffde3f',9,[39,7],[20,33],[42,29],[26,56]))
 tile(60,()=>{for(let j=0;j<8;j++)line(IVORY,2,[32,32],[32+cos(j*PI/4)*20,32+sin(j*PI/4)*20])
  line('#ffdf7b',5,...Array.from({length:28},(_,i)=>[32+cos(i*.26)*(18+i*.35),32+sin(i*.26)*(18+i*.35)]))
 })
 tile(61,()=>line('#fff4cf',4,...Array.from({length:45},(_,i)=>[32+cos(i*.38)*i*.6,32+sin(i*.38)*i*.6])))
 tile(62,()=>{
  oval(32,33,20,24,'#fff8df')
  for(const s of [-1,1]){oval(32+s*9,29,3,5,INK);oval(32+s*14,38,4,2,'#ff91bb')}
  oval(32,38,3,3,INK)
 })
 tile(63,()=>{a.fillStyle='white';a.fillRect(1,1,62,62)})
}

// u runs right when facing a fixture, d towards the guest. Flat returns and printed
// facets share a mesh. The north-facing stock uses the same enamel kit as SipZip.
function coldCase(F,B){
 const pos=[],uv=[],rgb=[],idx=[],pigments=new Map()
 const vertex=([u,y,d],c,s,t)=>{
  if(!pigments.has(c))pigments.set(c,new T.Color(c))
  const {r,g,b}=pigments.get(c)
  pos.push(-d,y,u);rgb.push(r,g,b);uv.push(s/8,1-t/8)
 }
 function quad(p,q,r,s,c,h=c,id=63){
  const n=pos.length/3,x=id%8+.04,y=Math.floor(id/8)+.04,right=x+(id<44?3.92:.92)
  vertex(p,c,x,y+.92);vertex(q,c,right,y+.92);vertex(r,h,right,y);vertex(s,h,x,y)
  idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 function panel(u,y,d,w,h,ink,top=ink,id=63,tilt=0){
  const a=cos(tilt)*w/2,b=sin(tilt)*w/2
  quad([u-a,y-h/2,d+b],[u+a,y-h/2,d-b],[u+a,y+h/2,d-b],[u-a,y+h/2,d+b],ink,top,id)
 }
 const decal=(i,u,y,d,w,h=w,tilt=0)=>panel(u,y,d,w,h,ICE,ICE,i,tilt)
 const lid=(i,u,y,d,w,h=w,c=ICE)=>quad([u-w/2,y,d+h/2],[u+w/2,y,d+h/2],[u+w/2,y,d-h/2],[u-w/2,y,d-h/2],c,c,i)
 const bar=(u,y,d,w,h,l,c,lit=false)=>F.box(-d,B+y,-u,l,h,w,c,0,0,0,lit)
 function finish(name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
  const m=canvasMat('pantry-cold-prints',512,512,coldPrint)
  m.vertexColors=true;m.alphaTest=.3;m.side=T.DoubleSide
  const o=new T.Mesh(g,m);o.name=name;F.mesh(o,0,B,0)
 }
 return {bar,quad,panel,decal,lid,finish}
}

// Front stock has separate moulded feet, collars and seals. Shadow stock omits
// the hidden mouldings, using a reduced profile behind the same silhouettes.
function chilledPack(S,C,id,u,y,d,k,rear){
 const {lathe,gem,star}=S,{lid,decal}=C
 const turn=(rings,n=8,depth=1,shine=.1)=>lathe(u,y,d,rings,rear?5:n,depth,rear?.02:shine)
 const label=(i,r,h,w,l=w)=>decal(i,u-r*.55,y+h,d+r*.84,w,l,-.58)
 if(!rear)lid(63,u,y+.001,d,.227,.214,'#4d244c')
 if(id===0){
  const hot=(k>>1)%2,c=hot?'#cd1728':'#ef681c',amber=hot?'#fa4b19':'#ffae16'
  turn(rear?[[0,.087,c],[.195,.096,amber],[.27,.042,c],[.288,.11,'#42e4ff'],[.354,0,c]]:
   [[0,.075,'#682221'],[.023,.094,amber],[.063,.085,c],[.07,.092,IVORY],[.187,.096,'#fffad5'],[.195,.092,amber],
    [.235,.044,c],[.27,.041,BRASS],[.274,.061,'#21439b'],[.282,.1,'#11d8ff'],[.298,.113,c],[.323,.105,c],[.349,.069,hot?'#ff4940':'#ff9925'],[.356,0,'#ffd984']])
  if(!rear){
   label(53+hot,.096,.127,.141,.125)
   for(const j of [-1,0,1])star(u-.052+j*.031,y+.31+.006*j,d+.098+.015*j,.009,IVORY,4)
  }
 }else if(id===1){
  // Offset neck and pearl feet. Waxing phases repeat down the gravity lane.
  turn(rear?[[.015,.09,'#76366a'],[.18,.132,'#482767'],[.28,.045,'#ab677c',.042],[.356,0,IVORY]]:
   [[.014,.075,'#82406a'],[.056,.128,'#ca6c82'],[.164,.14,'#ff9a96'],[.23,.114,'#c86a86',.018],
    [.279,.046,'#ffa59c',.044],[.3,.05,BRASS,.044],[.31,.041,IVORY,.044],[.35,.024,'#ffdb94',.02],[.379,0,IVORY,-.032]],9,.78)
  if(!rear){
   for(const s of [-1,1])gem(u+.066*s,y+.023,d+.045,.021,.023,.026,IVORY,'#de9768',6)
   gem(u-.048,y+.144,d+.054,.113,.124,.079,'#25294b','#d18484',9)
   decal(48+Math.min(3,k>>1),u-.055,y+.15,d+.139,.211,.235,-.14)
  }
 }else if(id===2){
  turn(rear?[[0,.123,'#9b2964'],[.2,.13,'#e4739d'],[.26,.105,'#fff0f2'],[.27,0,'#eba4bb']]:
   [[0,.113,'#9c1e59'],[.024,.138,'#ff9bab'],[.065,.14,'#e53675'],[.067,.142,'#298a95'],[.153,.142,'#a1f8cf'],
    [.16,.14,'#ff6496'],[.202,.136,'#ff9db0'],[.225,.105,'#f5538c'],[.232,.112,'#d6b2c8'],[.267,.112,ICE],[.268,0,IVORY]],9)
  if(!rear){
   label(52,.143,.117,.172,.164);lid(52,u,y+.27,d,.177)
   for(let i=0;i<5;i++)star(u-.08+.03*i,y+.178+.014*sin(i*3.8),d+.141-.026*(i===0),.004,'#b72360',3,.77)
  }
 }else if(id===3){
  const pink=k%4<2?'#f53c74':'#ff8165'
  turn(rear?[[0,.079,'#a22662'],[.203,.076,pink],[.26,.032,IVORY],[.34,.035,'#ff9759'],[.358,0,BRASS]]:
   [[0,.064,'#fb674e'],[.022,.082,'#ffa0be'],[.066,.079,pink],[.151,.079,'#ffd1b6'],[.21,.078,'#ff678c'],[.25,.034,'#ffd2cf'],
    [.29,.029,'#ffccc9'],[.294,.041,BRASS],[.307,.041,'#ffeba9'],[.337,.044,pink],[.365,0,'#ffe581']],7)
  if(!rear){
   label(55,.079,.12,.124,.15)
   for(const s of [-1,1])gem(u+s*.035,y+.184+.013*s,d+.073,.02,.011,.004,s>0?'#b447ac':'#ffa8b8',IVORY,4)
  }
 }else{
  turn(rear?[[0,.1,'#a02821'],[.196,.12,'#d86e38'],[.216,0,IVORY]]:
   [[0,.102,'#a42b1e'],[.045,.111,'#fa5035'],[.049,.111,'#a96135'],[.133,.116,'#f5bd7c'],[.135,.116,'#bd2314'],[.198,.12,'#ff7951'],[.2,.125,'#c1dbe7'],[.218,.125,ICE],[.219,0,'#eda486']])
  if(!rear){
   label(56,.117,.09,.109,.1)
   label(56,.123,.169,.077,.058)
  }
 }
}

function coldCrown(S,C,len,tonic){
 const {gem,star,hose,lathe}=S,{bar,panel,decal}=C
 const w=tonic?1.75:1.44
 bar(0,2.126,.225,len-.045,.316,.254,'#195460')
 panel(0,2.126,.354,len-.07,.32,'#09203b','#157581')
 bar(0,2.13,.36,w+.05,.328,.027,BRASS,true)
 decal(tonic?36:32,0,2.13,.376,w,.296)
 panel(0,1.964,.387,len,.033,'#a34334','#ffdc7a')
 for(const s of [-1,1]){
  const z=s*(len/2-.02)
  panel(z,1.03,.383,.101,1.846,'#241b3c','#633452')
  for(const j of [-1,0,1])panel(z+.033*j,1.025,.385,.012,1.84,'#814951',j?'#f8b164':'#c17a83')
  for(const y of [.12,1.91])bar(z,y,.362,.119,.048,.062,BRASS,true)
  for(let j=0;j<3;j++){
   const t=s*(w/2+.012)
   hose([[t,2,.349,.01],[t+s*(.13+.07*j),2.06+.062*j,.365,.073],[z-s*.04,2.07+.135*j,.352,0]],['#55bdad','#4bbdd8','#99efcd'][j],5,.3)
  }
  for(const j of [0,1,2]){
   const u=s*(w*.4-j*.09)
   lathe(u,1.947,.353,[[-.067+.015*j,0,'#9b99ff'],[0,.029,ICE]],5)
  }
 }
 gem(-len/2+.022,1.69,.352,.094,.094,.038,INK,BRASS)
 decal(58,-len/2+.022,1.69,.396,.155)
 gem(-len/2+.022,1.49,.36,.081,.081,.033,IVORY,BRASS)
 decal(57,-len/2+.022,1.49,.395,.125)
 for(let j=-4;j<=4;j++)gem(j*.16,2.26,.185,.107,.102+.044*cos(j*2),.09,'#73eafb','#29789b',5)
 // The copper feed follows the cabinet, leaving the roof and cross-aisle views open.
 const span=len/2-.079
 hose([[-span,2.16,.045,.036],[-span,2.612,.045,.036],[-span+.194,2.817,.045,.039],
  [0,2.876,.045,.044],[span-.194,2.817,.045,.039],[span,2.612,.045,.036],[span,2.16,.045,.036]],'#ea843d',6)
 for(const s of [-1,1]){
  const p=s*span*.731
  hose([[p,2.834,.045,.011],[p,2.622,.045,.011]],BRASS,4)
  lathe(p,2.619,.045,[[-.127,0,'#ff8a26'],[-.01,.094,'#fff485'],[.021,.115,BRASS],[.065,.055,'#733759'],[.09,0,BRASS]],6)
 }
 if(tonic)for(let j=-3;j<=3;j++){
  const p=j*.257
  C.quad([p-.007,2.604,.064],[p+.007,2.604,.064],[p+.106,2.84,.064],[p-.106,2.84,.064],['#ee6044','#21b0ac',IVORY][(j+3)%3],'#ffd797')
 }
 if(tonic)return
 // A temperature-reading glacier droplet peers over the copper return.
 const u=-.25
 hose([[u+.13,2.34,.18,.024],[u+.338,2.398,.2,.035],[u+.367,2.562,.2,.03]],'#bc83eb',6)
 hose([[u+.322,2.406,.226,.011],[u+.352,2.505,.23,.011]],'#ff255c',5)
 gem(u+.367,2.562,.2,.053,.053,.04,'#dfa8ff','#7359b5')
 lathe(u,2.22,.168,[[0,.176,'#007cc0'],[.098,.278,'#77d5fa'],[.237,.212,'#98f4ff'],[.302,.102,'#e2f8ff',-.035],[.426,0,'#76caff',-.086]],12,.63,.14)
 for(let j=-1;j<2;j++){
  const x=u+.109*j,z=.334-.026*Math.abs(j)
  gem(x,2.392-.021*Math.abs(j),z,.042,.053,.028,'#211744','#2f84c4')
  gem(x-.01,2.413-.021*Math.abs(j),z+.025,.013,.016,.004,ICE,ICE,6)
 }
 for(const s of [-1,1]){
  gem(u+s*.183,2.337,.296,.045,.026,.018,'#ffbe64','#ff7067',7)
  gem(u+s*.156,2.298,.343,.052,.033,.03,ICE,'#68bdde',7)
 }
 gem(u,2.32,.347,.046,.032,.013,'#34133e')
 gem(u,2.305,.361,.029,.012,.005,'#f35e8a')
 star(u-.157,2.464,.28,.031,ICE,4)
}

function cooler(F,B,len,kind){
 const [x,z]=F.P(0,0),S=enamelShop(x,B,z),C=coldCase(F,B)
 const {bar,panel,decal,lid}=C,{gem,star,hose}=S,tonic=kind==='tonic'
 bar(0,.004,0,len,.008,.8,'#251635')
 bar(0,.091,0,len,.17,.77,'#512343')
 bar(0,1.94,0,len,.08,.77,'#6e2d44')
 for(const s of [-1,1])bar(s*len/2,1,0,.056,1.894,.758,'#6f364d')
 bar(0,1,-.377,len,1.9,.04,'#38223d')
 coldCrown(S,C,len,tonic)
 for(let j=0;j<3;j++){
  const y=1.515-j*.513,id=tonic?(j===2?4:3):j
  const cool=tonic?'#36ebc6':['#a670ff','#ee85f7','#68ead0'][j]
  panel(0,y+.217,-.35,len-.06,.446,cool,tonic?'#102d44':'#271439')
  bar(0,y-.029,.012,len-.06,.055,.704,'#5c3860')
  lid(63,0,y,.013,len-.07,.695,tonic?'#74bcab':'#976390')
  panel(0,y-.031,.366,len-.05,.065,'#883b37','#ffd670')
  panel(0,y-.017,.368,len-.065,.027,'#ffc6a3',ICE)
  const n=[8,7,7,12,10][id],pitch=(len-.17)/n
  for(let i=0;i<n;i++){
   const u=(i-(n-1)/2)*pitch
   chilledPack(S,C,id,u,y,-.17,i,true)
   if(id===1&&i===4){
    for(const s of [-1,1])bar(u+s*.137,y+.032,.129,.01,.059,.437,'#a4e2ef',true)
    for(let q=0;q<5;q++)bar(u,y+.015,.012+q*.019,.114,.028,.009,'#85d5ec')
   }else chilledPack(S,C,id,u,y,.186,i,false)
  }
  const t=tonic?-.23:-.235+.115*j
  decal(id*4,t,y-.036,.395,.692,.145)
  // Three distinct die-cut shelf companions, attached beside the price clips.
  const u=t-.421,h=y+.005
  if(id===0){
   for(const s of [-1,1]){
    hose([[u+s*.024,h-.01,.383,.007],[u+s*.042,h-.035,.383,.008],[u+s*.054,h-.04+s*.023,.383,.011]],'#ffb135',4)
    gem(u+s*.057,h+.014,.383,.012,.014,.012,'#ff6242')
   }
   gem(u,h+.024,.363,.049,.052,.019,'#ffcb34','#f06b22')
   S.lathe(u,h+.058,.374,[[0,.088,'#e64027'],[.039,.05,'#ff9536'],[.043,0,BRASS]],7,.21)
   for(const s of [-1,1])gem(u+s*.018,h+.025,.385,.007,.012,.006,INK,INK,5)
  }else if(id===1){
   gem(u,h+.015,.354,.082,.076,.038,'#ca8eff','#6852c0')
   hose([[u+.058,h+.06,.357,.032],[u-.014,h+.095,.358,.045],[u-.073,h+.088,.371,.018],[u-.1,h+.039,.375,0]],'#6133b8',6,.54)
   for(const s of [-1,1])hose([[u+.032*s-.014,h+.024,.391,.004],[u+.032*s,h+.017,.391,.004],[u+.032*s+.014,h+.024,.391,.004]],INK,4)
   star(u-.089,h+.038,.39,.018,BRASS,4)
  }else if(id===2){
   for(let n=0;n<6;n++)gem(u+.056*cos(n*PI/3),h+.047*sin(n*PI/3),.345,.032,.034,.023,'#ffb4c2','#cf3875',6)
   gem(u,h,.36,.052,.05,.028,'#ff8db1','#ff5860')
   for(const s of [-1,1])gem(u+s*.02,h+.004,.388,.007,.011,.006,INK,INK,5)
   hose([[u-.058,h-.045,.389,.007],[u+.089,h+.03,.389,.006]],BRASS,5)
   gem(u+.096,h+.042,.39,.019,.026,.006,IVORY,BRASS,6)
  }else decal(id===3?55:56,u,h,.388,.155)
 }
 // Folded reserve cartons sit inside the drawer recess, behind its pull.
 const count=tonic?6:5,w=(len-.16)/count
 for(let i=0;i<count;i++){
  const u=(i-(count-1)/2)*w,d=i===2?.341:.297
  bar(u,.279,d-.143,w-.014,.197,.285,tonic?'#bc7455':'#eb8197')
  panel(u,.347,d,w-.014,.115,tonic?'#f99c58':'#ff9aad',IVORY)
  panel(u,.36,d+.004,.143,.029,'#602641')
  panel(u,.223,d+.004,w-.013,.056,'#357577','#71b395')
  decal(tonic?56:52,u,.257,d+.006,.134)
 }
 for(const s of [-1,1])for(let k=0;k<6;k++)panel(s*(len*.24+k*.032),.093,.388,.016,.078,'#181331')
 bar(0,.102,.376,.261,.038,.045,BRASS,true)
 star(-.234,.095,.39,.037,'#ffe161',4)
 S.finish('Cold wall • '+kind);C.finish('Cold wall prints • '+kind)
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
 col(x,y+.002*k,z,.122*k,.018*k,BRASS)                                            // warm brass plinth collar
 col(x,y+.02*k,z,.115*k,.01*k,COPPER)
 put('round',x,y+.075*k,z,.115*k,.04*k,.115*k,'#a98af0')                           // lilac belly
 put('round',x,y+.098*k,z,.112*k,.06*k,.112*k,'#53d8c6',0,0,0,true)               // teal upper body, softly lit
 put('dome',x,y+.122*k,z,.095*k,.055*k,.095*k,'#8ef3ff',0,0,0,true)               // luminous aqua dome glow
 put('dome',x,y+.12*k,z,.075*k,.03*k,.075*k,'#d4f1f2')                            // glass shoulder
 for(const [dz,dy,r] of [[-.04,.06,.012],[.02,.08,.008],[-.01,.045,.006]])ball(x-.108*k,y+dy*k,z+dz*k,r*k*.6,r*k,r*k,'#e8fbff',true,'seed')   // glowing bubbles
 col(x,y+.13*k,z,.028*k,.045*k,'#cfeefa')                                         // neck
 col(x,y+.172*k,z,.034*k,.014*k,BRASS)                                            // brass collar
 col(x,y+.185*k,z,.026*k,.03*k,'#c89a62')                                         // cork
 beam([x,y+.2*k,z],[x,y+.25*k,z],.008*k,'#cfeefa'); beam([x,y+.25*k,z],[x-.055*k,y+.27*k,z],.008*k,'#cfeefa')   // bent sip tube
 put('post',x-.065*k,y+.272*k,z,.014*k,.012*k,.014*k,'#d8c8ff',0,0,PI/3)           // flared lip
 for(const s of [-1,1])put('stone',x,y+.148*k,z+s*.095*k,.014*k,.05*k,.04*k,s>0?'#cdb8ff':'#b6f0ea',s*.7,0,0)   // curling shoulder fins
}
function valveMist(F,B){
 const {box,put,sign}=F
 const y=B+1.445
 box(-.02,y+.006,.98,.54,.012,1.5,'#9fe6ff',0,0,0,true)                           // lit tray
 box(-.02,y+.014,.98,.5,.008,1.46,'#36ae97')
 for(const z of [.24,1.72])for(const x of [-.27,.23])put('stone',x,y+.018,z,.018,.018,.018,BRASS)
 for(let i=0;i<4;i++)valveBottle(F,-.03,y+.014,.4+i*.3,1)
 box(-.1,y+.05,1.6,.02,.1,.3,'#36ae97'); sign('Valve Mist',-.112,y+.05,1.6,.28,.08,'#36ae97',W,'#fff1c4')
}

// ---- Prismmilk endcap (Products #42): four-drink carrier, blue purple orange pink with glowing bases, two columns ---
function prismmilk(F,B){
 const {box,put,sign,col,beam}=F
 const COL=['#3aa8ff','#9a6cff','#ffa23a','#ff6fb5'], w=1.3, d=.6
 // Painted floor contact shadow & brass-trimmed Pantry Row cabinet shell
 box(.02,B+.003,0,d+.16,.006,w+.16,'#241638')
 box(.02,B+.05,0,d,.1,w,'#5a2c47'); box(.02,B+2.0,0,d,.1,w,PLUM)
 for(const z of [-w/2,w/2]){
  box(.02,B+1.0,z,d,1.96,.05,PLUM)
  for(const y of [.08,1.0,1.98])box(-.26,B+y,z,.075,.075,.065,BRASS)
 }
 box(d/2,B+1.0,0,.04,1.9,w,'#3a2230')
 // Softly lit recessed violet-teal back bands so the four-drink carriers gleam from Pantry Row
 box(d/2-.035,B+.62,0,.012,.92,w-.12,'#2a4a8a',0,0,0,true)
 box(d/2-.035,B+1.46,0,.012,.86,w-.12,'#466bc0',0,0,0,true)
 const [X,Z]=F.P(0,0),S=enamelShop(X,B,Z),C=coldCase(F,B)
 const foot=['#1038c9','#6405d2','#ff5614','#f91074'],cap=['#a1faff','#e9c2ff','#ffe5b8','#ffc1d9']
 for(const side of [-1,1])for(let t=0;t<4;t++){
  const u=side*.307,y=.17+t*.454
  C.bar(u,y,.082,.608,.042,.405,'#76486d')
  C.panel(u,y,.287,.604,.045,'#ab4e3b','#ffcb6e')
  C.bar(u,y+.039,.144,.585,.036,.211,'#b6e0ee')
  C.panel(u,y+.047,.252,.577,.047,'#777de0',ICE)
  S.hose([[u-.281,y+.037,.136,.012],[u-.281,y+.351,.136,.012,'#e6a1fb'],[u-.262,y+.39,.136,.014,ICE],
   [u-.224,y+.406,.136,.013,'#f0b857'],[u+.228,y+.406,.136,.014,'#9eeef8'],[u+.263,y+.392,.136,.013,'#ffafdc'],
   [u+.281,y+.35,.136,.014,ICE],[u+.281,y+.038,.136,.014,'#b376ff']],'#5fd8ef',5)
  for(let i=0;i<4;i++){
   const p=u+(i-1.5)*.134
   C.lid(63,p,y+.059,.148,.133,.202,COL[i])
   C.panel(p,y+.072,.253,.132,.029,COL[i],cap[i])
   S.lathe(p,y+.059,.145,[[0,.05,cap[i]],[.019,.061,foot[i]],[.134,.061,COL[i]],[.184,.058,cap[i]],
    [.22,.038,cap[i]],[.239,.038,'#996584'],[.246,.044,IVORY],[.276,.044,ICE],[.278,0,'#ffffff']],8,1,.21)
   C.decal(44+i,p-.011,y+.173,.208,.068,.082,-.17)
   S.star(p-.037,y+.223,.192,.01,ICE,4,.24,1.65)
   S.gem(p,y+.4,.15,.032,.009,.006,IVORY,COL[i],5)
  }
  C.decal(20,u+.018,y+.034,.291,.339,.074)
  // Little prism cutout with two bright eyes, edged by the four reflected beams.
  for(let i=0;i<4;i++)C.quad([u-.203,y+.036,.279],[u-.144,y+.01+i*.013,.279],[u-.144,y+.023+i*.013,.279],[u-.203,y+.044,.279],COL[i],cap[i])
  S.star(u-.202,y+.05,.28,.063,BRASS,4,.54)
  S.gem(u-.202,y+.05,.286,.037,.032,.012,'#21123e','#793586',7)
  for(const s of [-1,1])S.gem(u-.202+s*.015,y+.055,.301,.007,.011,.004,'#71fdff',ICE,5)
 }
 C.decal(40,0,2.25,.318,w,.3)
 S.finish('Prismmilk • graduated flights');C.finish('Prismmilk • drop marks')
 // Framed Prismmilk header (exact spelling preserved) on both north and south faces
 box(0,B+2.25,0,d+.02,.34,w+.06,'#1c4f5c')
 box(0,B+2.43,0,d+.04,.028,w+.08,BRASS)
 box(0,B+2.07,0,d+.04,.024,w+.08,COPPER)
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
 cabinet(F,B)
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
  col(-.04,B+.45+.015,z,.079,.016,BRASS)
  col(-.04,B+.45+.025,z,.075,.14,'#2a1a14'); col(-.04,B+.45+.07,z,.077,.055,'#fff0d0'); col(-.04,B+.45+.152,z,.078,.014,BRASS); col(-.04,B+.45+.165,z,.065,.03,'#c8a04a')
  put('seed',-.04,B+.45+.205,z,.02,.02,.02,BRASS); discX(-.118,B+.45+.095,z,.038,.008,'#c93a2f')
 }
 sign('Red Mill',-.305,B+.41,.45,.6,.06,'#2a1a14',W,'#e0b85a')
 // Rootkind (#53 jar, #54 beet-like root): amber dip, cream label, gold lid, a magenta root with a tapering tail
 for(let i=0;i<3;i++){
  const z=1.35+i*.2
  col(-.04,B+.85+.015,z,.08,.12,'#f0a040'); col(-.04,B+.85+.06,z,.083,.06,'#fff0d0'); col(-.04,B+.85+.124,z,.084,.012,COPPER); col(-.04,B+.85+.135,z,.085,.025,BRASS)
  ball(-.125,B+.85+.07,z,.008,.025,.02,'#b0306a',false,'seed'); put('spire',-.125,B+.85+.043,z,.007,.025,.007,'#b0306a',0,0,PI)
 }
 sign('Rootkind',-.2,B+1.1,1.55,.7,.12,'#7a1f4a',W,'#fff0d0')
 // Sapstone broth (#55): amber glass jar, wooden lid, cream wave label, on a small rock plinth + stacked spice-broth tin beside
 put('stone',-.04,B+.45+.02,1.2,.22,.04,.44,'#4a3f3a')
 box(-.04,B+.45+.042,1.2,.2,.008,.4,BRASS)
 for(let i=0;i<2;i++){
  const z=1.1+i*.2
  col(-.04,B+.45+.05,z,.085,.17,'#c9701c'); col(-.04,B+.45+.1,z,.088,.06,'#fff0d0'); col(-.04,B+.45+.122,z,.089,.014,'#36ae97'); col(-.04,B+.45+.22,z,.07,.025,'#d9b27c')
  put('seed',-.04,B+.45+.252,z,.02,.016,.02,'#8a522a')
 }
 col(-.04,B+.45+.015,1.52,.062,.075,'#7a3f1c'); col(-.04,B+.45+.09,1.52,.065,.016,BRASS)
 col(-.04,B+.45+.106,1.52,.056,.065,'#a84b26'); col(-.04,B+.45+.171,1.52,.059,.016,BRASS)
 sign('Sapstone broth',-.2,B+.7,1.2,.7,.1,'#7a3f1c',W,'#fff0d0')

 solarchew(F,B)
 // header (framed with copper & brass trim matching the drinks bay)
 box(.14,B+2.0,0,.04,.32,L,'#3a2230')
 box(.12,B+2.17,0,.055,.028,L+.04,BRASS)
 box(.12,B+1.83,0,.055,.024,L+.04,COPPER)
 for(const s of [-1,1])put('stone',.078,B+2.0,s*(L/2-.04),.025,.035,.035,BRASS)
 sign('Cookies, chews, mints and pantry',0,B+2.0,0,L-.2,.28,'#3a2230',W,IVORY)
 for(const s of [-1,1])box(.14,B+1.7,s*(L/2-.03),.05,.6,.05,'#3a2230')
}

// ---- Drinks bay: Sunpogo cans (Products #70-72) and Sporesip vials (#67), faces the through lane ---------------------------
// Slim shelf unit 3.6 m long and 0.6 m deep, level with the cookie bay, so it keeps the 2.4 m lane clear. West half is
// a lit cooler section for Sunpogo, east half a vial rack for Sporesip. lz -1.8..0 Sunpogo, lz 0.05..1.8 Sporesip.
const SUN3=[ // [top colour, base colour, mid band]
 ['#6b2fb0','#2f1170','#4a1f8e'],['#37c97d','#0f6b45','#1f9a60'],['#ff7a2b','#a8340f','#e0561d']]
// The east side is especially visible from the tower. Flutes and stitched teal edging continue
// along both gondolas, keeping the bottom shelf and its product labels accessible.
function cabinet(F,B,canopy=false){
 const {box,put}=F
 // Painted floor contact shadow anchoring both the drinks and cookie/pantry gondolas
 box(-.02,B+.003,0,.74,.006,3.74,'#241638')
 for(const end of [-1,1]){
  const z=end*1.805
  box(0,B+1.03,z,.53,1.49,.015,'#843553')
  for(let i=-2;i<=2;i++){
   const x=i*.092
   box(x,B+1.03,z+end*.012,.054,1.41,.012,'#531b3d')
   box(x-.026,B+1.03,z+end*.02,.01,1.38,.009,'#c85c67')
  }
  for(const y of [.305,.85,1.42,1.78]){
   box(0,B+y,z,.635,.061,.059,y>.31?'#318d8f':COPPER)
   for(const k of [-1,1]){
    box(k*.266,B+y,z,.086,.086,.064,BRASS)
    put('stone',k*.266,B+y,z+end*.036,.018,.018,.01,'#ffef9a')
   }
  }
  for(const x of [-.281,.281])box(x,B+1.03,z,.018,1.44,.026,'#cc5265')
 }
 box(-.298,B+.155,0,.016,.216,3.5,'#6b2041')
 box(-.306,B+.257,0,.028,.027,3.53,'#c8485b')
 box(-.308,B+.027,0,.016,.052,3.56,'#411933')
 for(const z of [-.9,.9]){
  box(-.314,B+.161,z,.026,.11,.36,BRASS)
  box(-.331,B+.162,z,.012,.077,.319,'#502139')
  box(-.34,B+.182,z,.015,.018,.294,'#ffdb87',0,0,0,true)
 }
 for(const y of [.45,.85,1.2,1.42,1.792]){
  if(y>1.5&&!canopy)continue // open clearance for Quantum Cookies and Solarchew
  const lip=y===1.42?-.33:-.281
  if(y===1.792)box(-.02,B+y,0,.522,.032,3.493,'#74314b')
  box(lip,B+y,0,.024,.032,3.48,'#267885')
  box(lip-.014,B+y+.01,0,.007,.012,3.482,'#71e6c6')
  if(y<.8)continue
  box(-.127,B+y-.022,0,.22,.012,3.46,'#f99758')
  for(let i=0;i<8;i++){
   const z=-1.51+i*.43
   put('post',-.264,B+y-.026,z,.039,.009,.039,COPPER)
   put('post',-.264,B+y-.032,z,.032,.005,.032,'#ffe493',0,0,0,true)
   box(-.222,B+y-.034,z,.1,.013,.29,'#ffcd76',0,0,0,true)
  }
 }
}

// Gold compression joints, suspended sliced fruits, linked syrup spheres and pressure gauges.
// Everything is above the header on the stock side of the rail.
function sodaWorks(B){
 const S=enamelShop(-18,B,16.25),{lathe,hose,star,gem}=S
 const pink='#ff1389', pinkHi='#ffd4eb', orange='#ff9d09', orgHi='#ffefa6'
 function collar(u,y,d,r=.066){
  hose([[u-.061,y,d,r*.74,COPPER],[u-.047,y,d,r,BRASS],[u-.027,y,d,r,'#ffe484'],[u-.021,y,d,r*.93,COPPER],[u+.027,y,d,r*.93,BRASS],[u+.04,y,d,r,'#ffed93'],[u+.052,y,d,r,COPPER],[u+.06,y,d,r*.72]],BRASS,8)
 }
 function fruit(u,y,d,r,k){
  const c=[orange,pink,'#bade18','#eb4bcc'][k], rind=['#da5219','#aa104d','#386736','#691458'][k]
  gem(u,y,d,r,r,.125,c,rind,12)
  gem(u,y,d+.084,.88*r,.88*r,.049,c,IVORY,12)
  for(let i=0;i<8;i++){
   const a=i*tau/8,dx=sin(a)*r,dy=cos(a)*r
   hose([[u+dx*.2,y+dy*.2,d+.138,.009],[u+dx*.75,y+dy*.75,d+.117,.006]],k===2?rind:'#fff1aa',4)
   if(k)gem(u+dx*.53,y+dy*.53,d+.132,.012,.021,.01,rind,rind,5)
  }
  star(u,y,d+.143,r*.57,'#fff995',7)
  if(k===1||k===3)for(let i=-1;i<=1;i++)hose([[u,y+.74*r,d+.076,.009],[u+i*.079,y+r+.02,d+.088,.048],[u+i*.163,y+r+.084-.047*Math.abs(i),d+.086,0]],'#87cd18')
  ctx.beam([-18-u,B+y+r*.82,16.25+d],[-18-u,B+3,15.85],.012,BRASS)
 }
 // The candy-striped feed descends from the pennant rod, then loops up into the first flask.
 hose([[-.24,2.77,-.37,.035,pink],[-.24,2.45,-.37,.035,pinkHi],[-.2,2.334,-.34,.035,pink],[-.119,2.29,-.31,.035,pinkHi],[.064,2.29,-.26,.035,pink],[.126,2.351,-.235,.035,pinkHi],[.14,2.47,-.205,.035,pink],[.23,2.49,-.15,.035,pinkHi],[1.15,2.49,0,.035,pink]],pink)
 fruit(-.232,2.59,-.37,.166,0)
 fruit(.298,2.51,-.138,.193,1)
 for(const [u,y,d] of [[-.09,2.29,-.296],[.562,2.49,-.096],[.833,2.49,-.056]])collar(u,y,d)
 for(const [u,c,shadow,edge] of [[1.155,pink,'#911349','#ffaddd'],[2.63,orange,'#bd4820','#ffe15d']]){
  lathe(u,2.176,0,[[0,.21,'#512654'],[.036,.242,'#8b3d4b'],[.059,.245,BRASS],[.069,.234,'#ffeb82'],[.08,.18,'#3e273e'],[.102,.18,shadow],[.165,.25,c],[.296,.29,c],[.342,.29,edge],[.356,.29,'#fff7d1'],[.368,.29,'#865986'],[.487,.257,'#ba81bc'],[.574,.17,'#eebcf5'],[.594,.102,'#ffe0fe'],[.664,.106,'#9364c5'],[.665,.141,COPPER],[.728,.142,BRASS],[.751,.131,'#ffe370'],[.751,0,COPPER]],14,.92,.2)
  // Brass hanger rod tying each glowing syrup flask cleanly to the overhead header rail.
  ctx.beam([-18-u,B+2.91,16.25],[-18-u,B+3.0,15.85],.014,BRASS)
  for(let i=0;i<12;i++){
   const a=i*2.4,h=.161+(i%6)*.031,r=.011+(i%3)*.007
   gem(u+.205*sin(a),2.176+h,.265-.09*sin(a)**2,r,r,r,'#fffecb',edge,6)
  }
  for(const side of [-1,1]){
   hose([[u+side*.223,2.41,.123,0],[u+side*.217,2.57,.17,.013],[u+side*.168,2.68,.174,.009],[u+side*.084,2.733,.146,0]],ICE,5)
   for(let j=0;j<3;j++){
    const x=side*(.032+j*.045)
    gem(u+x,2.88,.134-2*x*x,.015,.015,.012,ICE,COPPER,6)
    gem(u+x*1.5,2.217,.221-1.3*x*x,.014,.014,.012,BRASS,'#703636',6)
   }
  }
  for(let j=0;j<5;j++){
   const x=u+.164+.059*sin(j*4),y=2.834+j*.089,r=.021+.01*(j%3)
   gem(x,y,.025,r,r,r,'#b574df','#94faef',8)
   gem(x-.009,y+.012,.025+r,.007,.009,.004,ICE,ICE,5)
  }
  // Gauge faces tilt towards the cream edge of the cabinet, with crisp radial dial tick marks.
  const g=u+.43
  hose([[g,2.173,0,.011],[g,2.67,0,.014]],TEAL)
  gem(g,2.65,.044,.129,.135,.064,BRASS,COPPER)
  gem(g,2.65,.097,.109,.114,.022,ICE,INK)
  for(let t=0;t<5;t++){
   const a=-PI*.7+t*PI*1.4/4
   gem(g+.084*sin(a),2.65+.086*cos(a),.119,.009,.009,.004,INK,INK,5)
  }
  hose([[g-.022,2.614,.121,.01],[g+.063,2.715,.121,.006]],'#ee283d',4)
  gem(g,2.65,.125,.019,.019,.01,INK,INK,6)
  for(const k of [-1,1])collar(u+k*.326,2.49,0,.087)
 }
 // Candy-striped arched siphon hoses linking the pink and amber syrup spheres.
 hose([[1.395,2.49,0,.044,pink],[1.846,2.49,0,.043,pinkHi],[1.95,2.56,0,.043,pink],[1.95,2.88,0,.043,pinkHi],[1.994,2.992,0,.043,pink],[2.13,3.081,0,.043,pinkHi],[2.32,3.09,0,.043,pink],[2.49,3.053,0,.043,pinkHi],[2.619,2.977,0,.043,pink],[2.63,2.88,0,.045,pinkHi]],pink)
 for(const [u,y] of [[1.77,2.49],[2.189,3.083],[2.388,3.082]])collar(u,y,0)
 hose([[2.859,2.49,0,.044,orange],[3.51,2.49,0,.044,orgHi],[3.646,2.56,0,.045,orange],[3.823,2.602,0,.043,orgHi],[4.16,2.602,0,.044,orange],[4.267,2.536,0,.046,orgHi],[4.54,2.5,0,.046,orange],[5.52,2.5,0,.045,orgHi],[5.716,2.586,0,.045,orange],[5.83,2.725,0,.045,orgHi],[5.83,3,0,.045,orange]],orange)
 fruit(3.525,2.49,0,.233,2)
 fruit(4.414,2.522,0,.201,3)
 for(const [u,y] of [[3.861,2.6],[4.782,2.5],[5.397,2.5]])collar(u,y,0,.082)
 // High siphon over the cookie bay, fixed to the header rail at both ends.
 hose([[1.155,2.9,0,.037,pink],[1.155,3.028,0,.036,pinkHi],[1.055,3.132,0,.036,pink],[.877,3.15,0,.036,pinkHi],[.715,3.081,-.04,.036,pink],[.694,3,-.39,.036,pinkHi]],pink)
 ctx.beam([-23.83,B+3,16.25],[-23.83,B+3,15.85],.047,BRASS)
 S.finish('Pantry Row • juice siphons')
}

// Small turned packs share the same coloured mesh. No high-resolution spheres on the labels.
function sunCan(S,u,y,d,k){
 const {lathe,hose,star}=S,[top,base,mid]=SUN3[k],r=.047
 lathe(u,y,d,[[0,r*.86,base],[.013,r,'#ffdbaa'],[.023,r,base],[.094,r,mid],[.168,r,top],[.177,r*.91,'#ffa6b8'],[.185,r*.92,ICE],[.185,0,'#81afc0']],8,1,.11)
 if(d<.1)return
 // Fruit mark, specular can gleam, and the gel-disc, spiral and flower emblems.
 hose([[u-.026,y+.028,d+.041,0],[u-.027,y+.095,d+.043,.004],[u-.026,y+.158,d+.041,0]],ICE,4)
 star(u-.013,y+.035,d+.048,.014,k===2?'#95ff48':ORANGE,6,.84)
 const f=d+.05
 if(k===0)for(let j=0;j<3;j++)star(u,y+.075+j*.019,f,.022,'#ff8bc8',4,.88,.36)
 if(k===1)hose(Array.from({length:5},(_,j)=>[u+(j%2?.019:-.019),y+.071+j*.014,f,.005]),'#fff423',4)
 if(k===2)star(u,y+.101,f,.027,'#73bfff',5,.55)
 hose([[u-.028,y+.147,f,.006],[u+.028,y+.147,f,.006]],IVORY,4)
}
function vial(S,u,y,d,k,s=1){
 const {lathe,hose,star}=S,c=['#c64cff','#ff3f8e','#ffd21f','#ff8a1f','#5df050'][k%5],r=.039*s,h=.14*s
 lathe(u,y,d,[[0,r*.78,'#4d2044'],[h*.054,r,BRASS],[h*.16,r,c],[h*.21,r*1.03,'#a9deff'],[h*.26,r*1.03,'#5d287c'],[h*.57,r*1.03,'#b231c2'],[h*.63,r,'#d8faff'],[h*.73,r,c],[h*.815,r*.48,c],[h*.85,r*.48,ICE],[h*.86,r*.66,COPPER],[h*.98,r*.66,BRASS],[h,r*.51,'#ffefad'],[h,0,BRASS]],8,1,.1)
 if(d<.05)return
 const f=d+r*1.06
 hose([[u,y+h*.27,f,.003*s],[u,y+h*.46,f,.004*s]],ICE,4)
 for(const i of [-1,0,1])star(u+.011*s*i,y+h*(i?.457:.508),f,i?.009*s:.012*s,ICE,4,.84,.85)
 star(u,y+h*.271,f,.012*s,ICE,4,.76,.35)
}
function drinks(F,B){
 cabinet(F,B,true)
 sodaWorks(B)
 const S=enamelShop(-19.8,B,16.25)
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
 for(const y of [.85,1.2])for(let row=0;row<2;row++)for(let i=0;i<14;i++)sunCan(S,1.72-i*.12-row*.06,y+.016,.16-row*.1,i%3)
 // Three colorful stacked Sunpogo drink carriers on the lower shelf with wrap labels, brass corner trims & peeking can tops
 for(let i=0;i<3;i++){
  const cz=-1.55+i*.57, [top,base,mid]=SUN3[i]
  box(-.03,B+.45+.09,cz,.3,.17,.5,base)
  box(-.03,B+.45+.185,cz,.312,.024,.512,mid)
  box(-.184,B+.45+.09,cz,.01,.075,.42,IVORY)
  box(-.188,B+.45+.09,cz,.008,.04,.22,top)
  for(const s of [-1,1])box(-.183,B+.45+.175,cz+s*.235,.018,.03,.035,BRASS)
  for(let c=0;c<4;c++)col(-.05,B+.45+.195,cz-.165+c*.11,.036,.032,c%2?top:ICE)
 }
 // ---- Sporesip vial rack: two stepped risers (shelf .85 and shelf .45), a giant hero vial on the top shelf
 for(const [y,steps] of [[.85,3],[.45,3]])for(let st=0;st<steps;st++){
  const sx=-.16+st*.11, hy=.045*(st+1)
  box(sx,B+y+.016+hy/2,.95,.1,hy,1.62,'#3a2230')
  for(let i=0;i<13;i++)vial(S,-.2-i*.12,y+.016+hy,-sx,i+st*2+(y===.85?0:1))
 }
 for(const [hz,k] of [[.45,0],[.95,2],[1.45,4]])vial(S,-hz,1.216,.125,k,1.24)                 // hero vials on the top shelf
 // ---- header: two logo plates
 box(.14,B+2.0,0,.04,.34,L,'#14101f')
 box(.119,B+2.0,.9,.054,.386,1.714,COPPER)
 box(.085,B+2.0,.9,.024,.354,1.675,BRASS)
 box(.137,B+2.0,-.9,.055,.388,1.74,'#177865')
 for(const z of [-1.735,-.065,.065,1.735])put('stone',.078,B+2.0,z,.025,.035,.035,BRASS)
 S.finish('Pantry Row • drinks')
 plate('sunpogo-logo',512,128,(a,w,h)=>{a.fillStyle='#14101f';a.fillRect(0,0,w,h);bubble(a,'Sunpogo',['#2a5cff','#ff7a4a','#ffd21f','#ff3fa0','#18c3c3','#ff8f1f','#1aa9a9'],w,h,22)},.105,B+2.0,-.9,1.6,.32)
 plate('sporesip-logo',512,128,(a,w,h)=>{
  a.fillStyle='#ffbb51';a.fillRect(0,0,w,h)
  a.strokeStyle='#ffe89c';a.lineWidth=8;a.strokeRect(4,4,w-8,h-8)
  a.fillStyle='#391036';a.font='900 86px "Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText('Sporesip',305,68,369)
  a.fillStyle='#ffe89c';a.beginPath();a.arc(62,64,55,0,tau);a.fill()
  a.fillStyle='#702188';a.beginPath();a.arc(62,64,50,0,tau);a.fill()
  a.fillStyle='#ffecff';a.fillRect(57,51,9,42)
  for(const [x,y,r] of [[62,42,16],[45,52,13],[79,52,13],[54,91,7],[65,91,8],[74,91,6]]){a.beginPath();a.arc(x,y,r,0,tau);a.fill()}
 },.071,B+2.0,.9,1.6,.32)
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
 sipzipKiosk(frame(-16.95,15.55,-PI/4),Y1)
 sipzip(frame(34.8,35.85,-PI/4),ctx.D.levels['2']+.08)      // SipZip beside the Canyon Daypack, Adventure Club trail wall (A4)

 bay2(frame(-23.6,16.25,NORTH),Y1)
 drinks(frame(-19.8,16.25,NORTH),Y1)                          // Sunpogo cans and Sporesip vials, east of the cookie bay

 // ---- shared identity: header rail, pennants, signs and one mast ------------------------------------------------
 // From the Loop east and from Canopy dining the mast reads "PANTRY ROW" over the Spindle screen; from the Loop north and
 // the lane a lower tier reads the same name; the rail sign faces the shopping aisle and a long plate sits on the back row.
 {
  const x0=-26.0, x1=-17.7, zr=15.85, y=Y1+3.0
  beam([x0,y,zr],[x1,y,zr],.035,INK)
  // Stepped brass & copper floor plinth shoes and painted contact shadows under every Pantry Row header post
  for(const x of [x0,-22.3,x1]){
   beam([x,Y1,zr],[x,y,zr],.03,INK)
   box(x,Y1+.003,zr,.24,.006,.24,'#241638')
   box(x,Y1+.038,zr,.14,.075,.14,BRASS)
   box(x,Y1+.09,zr,.105,.03,.105,COPPER)
   box(x,y,zr,.095,.095,.095,BRASS)
  }
  for(let i=0;i<17;i++){
   const x=x0+.25+i*.48
   put('tri',x,y-.3,zr-.02,.3,.3,.02,[TEAL,IVORY,ORANGE][i%3],PI,0,0)
   for(const s of [-1,1])put('stone',x+s*.11,y-.01,zr-.015,.014,.018,.014,BRASS)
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
  box(mx,Y1+.003,mz,.26,.006,.26,'#241638')
  box(mx,Y1+.042,mz,.16,.084,.16,BRASS)
  box(mx,Y1+.1,mz,.118,.034,.118,COPPER)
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
  const G=coldCase(frame(X,zc,PI),Y1)
  G.panel(0,1.96,.055,1.41,2.79,'#196860','#132139')
  for(const s of [-1,1]){
   G.bar(s*.753,1.95,.237,.042,3.69,.123,'#753647')
   G.panel(s*.753,1.97,.301,.019,3.64,'#c36338','#ffcb6f')
   for(let i=0;i<4;i++)G.panel(s*.47,.18+i*.061,.524,.29,.026,'#1b102d')
  }
  G.decal(55,0,.29,.526,.378)
  for(let i=-1;i<=1;i++){
   const u=i*.439,z=zc+u
   G.panel(u,1.965,.062,.39,2.64,'#214558','#20927e')
   G.bar(u,1.873,.265,.064,2.55,.071,IVORY,true)
   G.bar(u+.104,1.856,.21,.016,2.51,.019,'#65efce',true)
   for(let t=0;t<5;t++){
    const y=.59+t*.561
    if(t){
     put('flute',X+.27,Y1+y,z,.205,.074,.205,'#318374',PI)
     G.panel(u,y,.478,.313,.03,'#fd9234','#fff2b4')
    }
    for(const s of [-1,1])for(let n=0;n<3;n++){
     const a=u+s*(.052+n*.065),h=y+.402-n*.072+.028*sin(t*6+i+n),b=.39-n*.022
     const p=[u,y+.04,b],q=[a,h,b-.027],r=[a-s*.062,h-.062,b+.046],v=[a+s*.021,h-.104,b],m=[a-s*.103,h-.114,b]
     G.quad(p,v,q,r,'#084356','#9ade65');G.quad(p,r,q,m,'#066666','#49d299')
    }
    put('stone',X+.41,Y1+y+.225,z,.061,.114,.058,'#ff9620',0,0,0,true)
    G.panel(u,y+.236,.464,.016,.088,'#ffc921',IVORY)
   }
   put('round',X+.274,Y1+3.211,z,.102,.098,.102,'#ffa042',0,0,0,true)
   G.panel(u,3.221,.377,.043,.051,'#fff8bf')
   G.bar(u,3.326,.27,.169,.037,.159,BRASS)
  }
  G.finish('Grown right here • blossom towers')
  box(X+.3,Y1+3.62,zc,.06,.36,1.5,'#7a3a6a')
  sign('Grown right here',X+.335,Y1+3.62,zc,1.42,.32,'#7a3a6a',PI/2,'#ffe7b0')
  box(X+.3,Y1+3.84,zc,.07,.03,1.5,TEAL,0,0,0,true)                                      // lit top edge for night
 }
}

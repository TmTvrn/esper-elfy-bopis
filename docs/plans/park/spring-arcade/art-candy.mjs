// Art Room (#45) seat: art-candy. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Presentation only: nothing here touches the schedule, stock.json or the stock IDs.
//
// Products #403 "Kiln and Line", light tiles -> hard sugar candies. Steven: preserve the shapes, the translucency and the
// swirls of colour suspended inside, keep the logo design but change the wording, replace the wooden pedestal with candy
// packaging, and place the sweets beside Quantum Cookies #44-47 and the jam display (all packaged food lives in Pantry Row).
//
// The brand is "Twirl & Tide" (provisional name from Local Astra's #45 dispatch; the logo keeps the flowing cream plaque with cobalt and
// amber edges, the ink lettering and the gold-edged wavy window of the artwork's carton). Final art will come as an image, so the
// carton face (boxFace) and the plaque (logoPlaque) are single canvas plates that can be swapped for a texture; no wood, no glass.
//
//   Candy endcap: x -26.45..-25.45, z 15.95..16.55 (level 1, floor y 6.08), faces north into the through lane. It is a shelf
//   extension of the cookie, mint and pantry bay, flush with the bay's west end (bay x -25.4..-21.8), so Quantum Cookies
//   (pouch at x -24.9) are next door and the snack and jam gondola (x -24.4..-22.4) is across the back. It has the bay's depth
//   (0.6 m), so the lane stays 1.85 m at x -26.05 (z 16.55..18.4 to the Spark Twist plinth) and the 1.6 m shopping aisle
//   (z 13.2..14.8) is untouched. West of the Chromabyte platform (x -25.95) is a dead-end pocket against the lift riser
//   (x -26.6), so nothing walks through the spot.
//     The unit is 1.1 m high (the bay is 1.42 m) so the hero tiles sit at cart eye height (1.03 m).
//     bottom shelf loose candies  cream paper tray of leaning tiles in seven colourways
//     middle shelf retail boxes   dark teal window boxes, one swirl colour each
//     upper shelf  display tiles  four mid-size tiles leaning on cream wrapper stands
//     top          hero box       the dark teal box of the artwork as a backing panel: wavy gold window, warm glow, the logo
//                                 plaque, two translucent sugar tiles (blue ribbon, amber spiral) standing in a cream paper candy tray
//                                 with twist wrappers in place of the wooden pedestal
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'

const PI=Math.PI, NORTH=-PI/2, W=-PI/2
const Y1=ctx.D.levels['1']+.08
const PLUM='#9b4964', TEAL='#36ae97', DARK='#3a2230', IVORY='#fff2cd', BOX='#10303a', PAPER='#fff2d8', GOLD='#e8c66a'

// A frame places geometry authored around a local origin (front faces -x, back +x, lz across; viewer's left is +lz when the
// unit faces north) at plan (nx, nz) turned phi radians anticlockwise seen from above.
function frame(nx,nz,phi){
 const c=cos(phi), s=sin(phi), qY=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),phi)
 const P=(lx,lz)=>[nx+lx*c-lz*s, nz+lx*s+lz*c]
 const face=Math.atan2(-c,s)                                    // three.js yaw that turns a +Z-facing plate to the unit's front
 const put=(kind,x,y,z,w,h,d,col,rx=0,ry=0,rz=0,lit=false)=>{
  const [X,Z]=P(x,z)
  const ql=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))
  ctx.put(kind,X,y,Z,w,h,d,col,qY.clone().multiply(ql),0,0,lit)
 }
 const box=(x,y,z,w,h,d,col,rx,ry,rz,lit)=>put('box',x,y,z,w,h,d,col,rx,ry,rz,lit)
 const sign=(str,x,y,z,w,h,col,angle,fg)=>{const [X,Z]=P(x,z);ctx.sign(str,X,y,Z,w,h,col,angle+phi,fg)}
 const col=(x,y,z,r,h,c,lit=false)=>put('post',x,y+h/2,z,r,h,r,c,0,0,0,lit)       // y is the bottom
 const discX=(x,y,z,r,t,c,lit=false)=>put('post',x,y,z,r,t,r,c,0,0,PI/2,lit)      // disc facing the front
 const plate=(key,cw,ch,draw,x,y,z,w,h)=>{
  const [X,Z]=P(x,z), o=new T.Mesh(new T.PlaneGeometry(w,h),canvasMat(key,cw,ch,draw))
  o.position.copy(V(X,y,Z));o.rotation.y=face;ctx.groups.details1.add(o)
 }
 // a candy tile (group built in its own XY plane, normal +Z) standing at local (x,y,z): tilt leans the top away from the front
 const tile=(x,y,z,o)=>{
  const g=candy(o), [X,Z]=P(x,z)
  g.position.copy(V(X,y,Z));g.rotation.order='YXZ';g.rotation.set(o.tilt??-.1,face+(o.yaw||0),o.roll||0)
  ctx.groups.details1.add(g)
 }
 return {put,box,sign,col,discX,plate,tile,P,phi}
}

// ---- canvas plates ----------------------------------------------------------------------------------------------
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
// a closed wobbling rounded rectangle: the "poured" outline of the plaque and the box window
function wavy(a,x0,y0,x1,y1,amp,waves,r=34){
 const pts=[], n=120
 const edge=(t,ax,ay,bx,by,nx,ny,ph)=>{const w=Math.sin(t*PI*waves+ph)*amp;return [ax+(bx-ax)*t+nx*w,ay+(by-ay)*t+ny*w]}
 for(let i=0;i<n;i++)pts.push(edge(i/n,x0+r,y0,x1-r,y0,0,1,0))
 for(let i=0;i<n/3;i++){const q=i/(n/3)*PI/2;pts.push([x1-r+Math.sin(q)*r,y0+r-Math.cos(q)*r])}
 for(let i=0;i<n;i++)pts.push(edge(i/n,x1,y0+r,x1,y1-r,-1,0,1.3))
 for(let i=0;i<n/3;i++){const q=i/(n/3)*PI/2;pts.push([x1-r+Math.cos(q)*r,y1-r+Math.sin(q)*r])}
 for(let i=0;i<n;i++)pts.push(edge(i/n,x1-r,y1,x0+r,y1,0,-1,2.1))
 for(let i=0;i<n/3;i++){const q=i/(n/3)*PI/2;pts.push([x0+r-Math.sin(q)*r,y1-r+Math.cos(q)*r])}
 for(let i=0;i<n;i++)pts.push(edge(i/n,x0,y1-r,x0,y0+r,1,0,.4))
 for(let i=0;i<n/3;i++){const q=i/(n/3)*PI/2;pts.push([x0+r-Math.cos(q)*r,y0+r-Math.sin(q)*r])}
 a.beginPath();pts.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.closePath()
}
// Twirl & Tide: the flowing cream plaque with cobalt and amber sugar edges and ink lettering, stacked as in the artwork's logo
function logoPlaque(a,x0,y0,x1,y1){
 a.save()
 wavy(a,x0,y0,x1,y1,10,6,40);a.fillStyle='#fff3d6';a.fill();a.clip()
 const blob=(x,y,rx,ry,c)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,rx,ry,.3,0,tau);a.fill()}
 blob(x0+4,y0+110,34,70,'#e58a14');blob(x1-2,y0+200,28,90,'#1f4fd8');blob(x0+10,y1-130,30,60,'#e58a14')
 blob(x1-6,y1-90,40,80,'#e58a14');blob(x0+20,y0+300,26,70,'#2a5be0');blob(x1-30,y0+30,60,30,'#2a5be0')
 a.fillStyle='rgba(255,255,255,.55)';for(const [x,y,r] of [[x0+60,y0+40,7],[x1-70,y0+310,6],[x0+44,y1-70,6]]){a.beginPath();a.arc(x,y,r,0,tau);a.fill()}
 a.restore()
 wavy(a,x0,y0,x1,y1,10,6,40);a.strokeStyle='#15110f';a.lineWidth=5;a.stroke()
 const cx=(x0+x1)/2
 a.textAlign='center';a.textBaseline='middle';a.fillStyle='#15110f'
 a.font='italic 700 112px Georgia,"Times New Roman",serif';a.fillText('Twirl',cx,y0+112,x1-x0-60)
 a.fillStyle='#d9780b';a.font='italic 700 120px Georgia,serif';a.fillText('&',cx+4,y0+228)
 a.fillStyle='#15110f';a.font='italic 700 112px Georgia,serif';a.fillText('Tide',cx,y0+348,x1-x0-50)
 a.font='700 30px "Trebuchet MS",Verdana,sans-serif';a.fillText('SUGAR WORKS',cx,y0+436,x1-x0-70)
}
// the artwork's box face: dark teal card, gold-rimmed wavy window glowing amber, the plaque on the left
function boxFace(a,w,h){
 a.fillStyle=BOX;a.fillRect(0,0,w,h)
 a.fillStyle='rgba(255,255,255,.06)';a.fillRect(0,0,w,10);a.fillRect(0,0,10,h)
 logoPlaque(a,40,60,350,h-60)
 // window
 wavy(a,402,52,w-40,h-52,15,5,60)
 const g=a.createRadialGradient(660,400,20,650,330,360);g.addColorStop(0,'#fff0c2');g.addColorStop(.45,'#ffc15a');g.addColorStop(1,'#9c4f12')
 a.fillStyle=g;a.fill();a.save();a.clip()
 a.lineWidth=9;a.lineCap='round'
 a.strokeStyle='rgba(60,120,255,.6)';a.beginPath();a.moveTo(420,200);a.quadraticCurveTo(540,130,620,250);a.stroke()
 a.beginPath();a.moveTo(460,120);a.quadraticCurveTo(520,220,610,230);a.stroke()
 a.strokeStyle='rgba(255,150,30,.7)';a.lineWidth=11
 for(const [x,y,x2,y2,cx,cy] of [[600,90,880,230,780,100],[520,300,880,150,700,160],[560,480,880,330,800,420]]){a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(cx,cy,x2,y2);a.stroke()}
 a.restore()
 wavy(a,402,52,w-40,h-52,15,5,60);a.strokeStyle=GOLD;a.lineWidth=7;a.stroke()
}

// ---- candy tiles --------------------------------------------------------------------------------------------------
// Hard sugar candies: a rounded-square shell of pale translucent sugar (lit pale body, bevelled edges) with colour swirls
// suspended inside: a bright flat-shaded ribbon or spiral that shows through the shell, a white glint and a few bubbles.
const SWIRL={blue:'#2257ff',amber:'#ff9a14',rose:'#ff4a8a',jade:'#10c79c',violet:'#8a4dff',lime:'#8fdc2a',cyan:'#38d4ff'}
const TINT={blue:'#dbeaff',amber:'#fff0cf',rose:'#ffe2ec',jade:'#d8f8ee',violet:'#ebe0ff',lime:'#edfbd0',cyan:'#dbf6ff'}
const cache=new Map()
const memo=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)}
const shellMat=k=>memo('sm'+k,()=>new T.MeshStandardMaterial({color:TINT[k],flatShading:true,transparent:true,opacity:.4,roughness:.2,emissive:TINT[k],emissiveIntensity:.3,depthWrite:false,side:T.DoubleSide}))
const swirlMat=k=>memo('sw'+k,()=>new T.MeshBasicMaterial({color:SWIRL[k]}))
const whiteMat=memo('wh',()=>new T.MeshBasicMaterial({color:'#ffffff'}))
const shellGeo=()=>memo('sg',()=>{            // unit square (1 x 1 x .24) with rounded corners and a bevel
 const r=.2, h=.5-r, s=new T.Shape()
 s.moveTo(-h,-.5);s.lineTo(h,-.5);s.absarc(h,-h,r,-PI/2,0);s.lineTo(.5,h);s.absarc(h,h,r,0,PI/2);s.lineTo(-h,.5);s.absarc(-h,h,r,PI/2,PI);s.lineTo(-.5,-h);s.absarc(-h,-h,r,PI,PI*1.5)
 const g=new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelThickness:.05,bevelSize:.025,bevelSegments:1,curveSegments:4})
 g.translate(0,0,-.07);return g
})
// swirl paths in tile units (-.5..+.5): 'wave' is the blue S ribbon, 'spiral' the amber curl, 'loop' a figure of two arcs
function swirlPts(kind){
 if(kind==='wave')return [[-.38,.3],[-.22,.2],[-.08,.06],[.06,-.1],[.2,-.24],[.36,-.3]]
 if(kind==='loop')return [[-.3,-.2],[-.18,.1],[0,.3],[.18,.1],[.1,-.12],[-.05,-.04],[.04,.08]]
 const pts=[];for(let i=0;i<=22;i++){const a=i/22*PI*3.3, r=.04+.3*i/22;pts.push([.02+Math.cos(a)*r*.92,.03+Math.sin(a)*r])};return pts
}
const tubeGeo=(kind,rad)=>memo('tg'+kind+rad,()=>{
 const c=new T.CatmullRomCurve3(swirlPts(kind).map(([x,y])=>new T.Vector3(x,y,0)))
 return new T.TubeGeometry(c,kind==='spiral'?50:24,rad,5,false)
})
const bubbleGeo=()=>memo('bg',()=>new T.SphereGeometry(1,6,5))
// o: {w,h,t,kind:'wave'|'spiral'|'loop', a:colour key, b:optional second colour key, bubbles}
function candy(o){
 const w=o.w, h=o.h??w, g=new T.Group(), k=o.a, sw=o.kind||'wave'
 const shell=new T.Mesh(shellGeo(),shellMat(k));shell.scale.set(w,h,w*(o.t??1));shell.renderOrder=2;g.add(shell)
 const ribbon=new T.Mesh(tubeGeo(sw,sw==='spiral'?.06:.1),swirlMat(k));ribbon.scale.set(w,h,w*.7);g.add(ribbon)
 if(o.b){
  const r2=new T.Mesh(tubeGeo(sw==='wave'?'loop':'wave',.03),swirlMat(o.b));r2.scale.set(w*.9,h*.9,w*.5);r2.position.set(w*.03,-h*.03,w*.01);g.add(r2)
 }
 const glint=new T.Mesh(new T.PlaneGeometry(.045*w,.3*h),whiteMat);glint.position.set(-.32*w,.12*h,w*.12*(o.t??1)+.001);glint.rotation.z=.12;g.add(glint)
 if(w>.1)for(const [bx,by,br] of [[.3,.3,.028],[.22,-.34,.02],[-.2,-.28,.022],[.34,-.05,.016]]){
  const b=new T.Mesh(bubbleGeo(),whiteMat);b.scale.setScalar(br*w*1.5);b.position.set(bx*w,by*h,w*.03);g.add(b)
 }
 return g
}

// ---- the candy endcap ----------------------------------------------------------------------------------------------
function endcap(F,B){
 const {box,put,sign,col,discX,plate,tile}=F
 const L=1.0, D=.6, TOP=1.1, S=[.3,.57,.84]                                          // top slab at 1.1 m so cart eye (1.03 m) sees the hero tiles
 box(0,B+.15,0,D,.3,L,PLUM)
 box(D/2-.03,B+(TOP-.03)/2,0,.06,TOP-.03,L,DARK)
 for(const s of [-1,1])box(0,B+(TOP-.03)/2,s*(L/2-.025),D,TOP-.03,.05,PLUM)
 for(const y of S.slice(1))box(-.02,B+y,0,D-.1,.03,L-.1,'#c3ccd6')
 box(0,B+TOP-.025,0,D+.06,.05,L+.06,TEAL)
 box(-.31,B+TOP-.05,0,.01,.014,L-.05,'#ffc766',0,0,0,true)                           // warm lit edge under the top
 box(.235,B+.68,0,.01,.62,L-.12,'#c98a3c',0,0,0,true)                                // glow behind the shelves
 // bottom shelf (low, seen from above): cream paper tray of loose candies, seven colourways in two leaning rows, three twists
 {
  const m=B+S[0]+.015
  box(-.03,m,0,.36,.025,.9,PAPER)
  box(-.2,m+.012,0,.01,.03,.9,TEAL)                                                   // tray lip stripe
  const mk=['blue','amber','rose','jade','violet','cyan','lime']
  for(let i=0;i<7;i++)tile(-.1,m+.058,.37-i*.123,{w:.1,a:mk[i],kind:['wave','spiral','loop'][i%3],tilt:-.14,yaw:(i%2?.18:-.18)})
  for(let i=0;i<6;i++)tile(.05,m+.07,.31-i*.123,{w:.11,a:mk[(i+3)%7],b:i%2?mk[(i+1)%7]:undefined,kind:['spiral','wave','loop'][i%3],tilt:-.2,yaw:(i%2?-.14:.14)})
 }
 sign('Hard sugar candies',-.31,B+S[0]+.0,0,.86,.05,BOX,W,'#ffd27a')
 // middle shelf: retail boxes, the dark teal window box of the artwork, one colourway each
 ;['blue','amber','rose','jade','violet'].forEach((k,i)=>{
  const z=-.4+i*.2, y=B+S[1]+.015
  box(-.04,y+.085,z,.08,.17,.13,BOX)
  box(-.083,y+.085,z,.006,.1,.09,'#ffc766',0,0,0,true)                              // the lit window
  discX(-.088,y+.085,z,.036,.006,SWIRL[k],true)
  box(-.084,y+.158,z,.008,.022,.11,PAPER)
  box(-.084,y+.017,z,.008,.02,.11,GOLD)
 })
 sign('Twirl & Tide',-.31,B+S[1]-.03,0,.86,.05,BOX,W,'#ffd27a')
 // upper shelf: four mid-size tiles leaning on cream wrapper stands
 {
  const u=B+S[2]+.015
  ;[['blue','wave','amber'],['amber','spiral',null],['rose','loop','cyan'],['jade','wave','lime']].forEach(([k,kind,b],i)=>{
   const z=.3-i*.2
   box(-.06,u+.012,z,.12,.024,.15,PAPER); box(-.118,u+.012,z,.006,.02,.15,GOLD)
   tile(-.05,u+.024+.085,z,{w:.17,a:k,b,kind,tilt:-.16,yaw:(i%2?-.3:.3)})
  })
  sign('Swirl tiles',-.31,B+S[2]-.03,0,.86,.05,BOX,W,'#ffd27a')
 }
 // top: the artwork's box as a backing panel (face plate with window and plaque), hero tiles standing in a cream candy tray
 const T0=B+TOP, PW=.96, PH=.6
 box(.2,T0+PH/2,0,.12,PH,PW,BOX)
 box(.2,T0+PH+.012,0,.13,.024,PW+.03,'#0b222a')
 box(.145,T0+PH/2,PW/2+.002,.12,PH,.006,'#0b222a');box(.145,T0+PH/2,-PW/2-.002,.12,PH,.006,'#0b222a')
 plate('twirl-box',960,600,boxFace,.137,T0+PH/2,0,PW-.02,PH-.02)
 // cream paper candy tray in place of the wooden pedestal: scalloped front, teal and gold stripes, two slots
 box(.0,T0+.02,-.18,.3,.04,.62,PAPER)
 box(-.151,T0+.03,-.18,.006,.025,.6,TEAL); box(-.153,T0+.012,-.18,.008,.012,.6,GOLD)
 for(let i=0;i<9;i++)put('post',-.155,T0+.02,-.18-.28+i*.07,.022,.04,.022,PAPER,0,0,0)
 box(.0,T0+.042,-.07,.012,.006,.2,BOX); box(.03,T0+.042,-.28,.012,.006,.2,BOX)
 // the two hero tiles: the blue ribbon in front on the viewer's left (+z), the amber spiral behind it, both turned a little
 tile(-.01,T0+.04+.15,-.07,{w:.3,a:'blue',b:'amber',kind:'wave',tilt:-.12,yaw:.32})
 tile(.075,T0+.04+.17,-.30,{w:.34,a:'amber',kind:'spiral',tilt:-.1,yaw:-.18})
 // twist-wrapped candies in the tray front, wrapper ends folded each side
 ;[['amber',-.4],['blue',-.22],['rose',-.04]].forEach(([k,z])=>{
  const y=T0+.066, x=-.11
  put('seed',x,y,z,.04,.026,.026,SWIRL[k],0,0,0,true)
  for(const s of [-1,1])put('spire',x,y,z+s*.05,.022,.04,.022,'#fff6e0',s*PI/2,0,0,true)
 })
}

export default function build(){
 ctx.group('details1')
 endcap(frame(-25.95,16.25,NORTH),Y1)
}

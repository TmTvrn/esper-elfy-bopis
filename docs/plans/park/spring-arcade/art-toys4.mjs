// Art Room (#45) seat: art-toys4. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Products #371-400 (Products-371-400.md). Rough blockout: flat colours, primitives and canvas plates drawn in code (no source image is copied).
// Original names and art only: no humans, no Earth animals, no real marks, the Esper Elfy logo stays out. Presentation only: no layout.json
// item, stock row or schedule row is touched. Groups are named by level: toys40 (y 0), toys42 (y 12.08), plus night0 / night2 for lamps.
//
//  A2 Crystal Choir (level 2)   #378 GYREWAY turn gate (was "Renewal"), west side, facing the stair arrival   (-33.6, 47.0)
//                               #379 MOTERAY vaporizer ray gun, particle wave frozen mid-fire, north wall    (-29.5, 51.15)
//  G1 Relay Works (level 0)     #380-381 PHASE CORE dial controller, east end of the north wall run          (-6.2, 80.1)
//  R3 Skiff Works (level 0)     #386 GLIDEPRINTS hoverboard on a print backdrop, north of the hover gear stage (33.0, 68.0)
//  A4 High Orchard (level 2)    #400 TUGGLE telekinesis toy, east of the Updraft Sky Seeds table (#398)       (33.0, 42.12)
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
import gpArt from './logos/prevn46-glideprints-backdrop.jpg?inline'      // N46 Neon study, 2:1 crop
import moteArt from './logos/prevn47-moteray-wave.jpg?inline'            // N47 Neon study, 3:1 upward-biased crop

const PI=Math.PI
const LV=ctx.D.levels
const F0=LV['0']+.08, F2=LV['2']+.08
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const X3=new T.Vector3(1,0,0), Y3=new T.Vector3(0,1,0), Z3=new T.Vector3(0,0,1)

// ---- canvas plates --------------------------------------------------------------------------------------------------
const mats=new Map()
const imgLoader=new T.TextureLoader()
function canvasMat(key,cw,ch,draw){
 if(typeof draw==='string'&&!mats.has(key)){                 // preview: a flat image print instead of the drawn plate
  const t=imgLoader.load(draw,()=>globalThis.study?.draw?.());t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  mats.set(key,new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,side:T.DoubleSide}))
 }
 if(!mats.has(key)){
  const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
  draw(cv.getContext('2d'),cw,ch)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  mats.set(key,new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,side:T.DoubleSide}))
 }
 return mats.get(key)
}
const BLACK='"Arial Black","Trebuchet MS",Verdana,sans-serif'
const FONT='"Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif'
const rr=(a,x,y,w,h,r)=>{a.beginPath();a.moveTo(x+r,y);a.arcTo(x+w,y,x+w,y+h,r);a.arcTo(x+w,y+h,x,y+h,r);a.arcTo(x,y+h,x,y,r);a.arcTo(x,y,x+w,y,r);a.closePath()}
function word(a,str,x,y,size,fill,stroke,lw,style='900',font=BLACK){
 a.font=`${style} ${size}px ${font}`;a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 if(stroke){a.lineWidth=lw;a.strokeStyle=stroke;a.strokeText(str,x,y)}
 a.fillStyle=fill;a.fillText(str,x,y)
}
function star(a,cx,cy,r,r2,pts,rot,fill){a.beginPath();for(let i=0;i<pts*2;i++){const rad=i%2?r2:r,an=rot+i*PI/pts;a.lineTo(cx+rad*cos(an),cy+rad*sin(an))};a.closePath();a.fillStyle=fill;a.fill()}

// #378 nameplate: cream letters on navy, steel border, like the old plate but with the new name.
const gyrewayPlate=(a,W,H)=>{
 a.fillStyle='#8a93a6';rr(a,0,0,W,H,H*.14);a.fill()
 a.fillStyle='#16224a';rr(a,H*.07,H*.07,W-H*.14,H-H*.14,H*.1);a.fill()
 word(a,'GYREWAY',W*.5,H*.42,H*.5,'#f6ecd2','#0b1230',H*.05)
 word(a,'TURN GATE',W*.5,H*.8,H*.2,'#9bd2ff',null,0,'800',FONT)
}
// #380 nameplate: silver italic on black with a gold border.
const phasePlate=(a,W,H)=>{
 a.fillStyle='#e0a526';rr(a,0,0,W,H,H*.3);a.fill()
 a.fillStyle='#0e0e12';rr(a,H*.08,H*.08,W-H*.16,H-H*.16,H*.24);a.fill()
 const g=a.createLinearGradient(0,H*.2,0,H*.8);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#b8bcc6');g.addColorStop(1,'#eef0f5')
 a.save();a.transform(1,0,-.22,1,H*.12,0)
 word(a,'PHASE CORE',W*.5,H*.52,H*.56,g,'#050507',H*.06,'italic 900')
 a.restore()
}
// #400 emblem: an original badge, a pebble on an orbit pulled toward a crescent. Not a lift-off saucer, not a bin.
const tuggleEmblem=(a,W,H)=>{
 const cx=W/2,cy=H/2
 a.fillStyle='#f6ecd2';a.beginPath();a.arc(cx,cy,W*.48,0,PI*2);a.fill()
 a.fillStyle='#4a2fb0';a.beginPath();a.arc(cx,cy,W*.42,0,PI*2);a.fill()
 a.fillStyle='#f6ecd2';a.beginPath();a.arc(cx-W*.10,cy,W*.24,PI*.5,PI*1.5,true);a.arc(cx-W*.02,cy,W*.20,PI*1.5,PI*.5,false);a.fill()
 a.strokeStyle='#ffcf3a';a.lineWidth=W*.03;a.setLineDash([W*.05,W*.04]);a.beginPath();a.ellipse(cx+W*.05,cy,W*.30,W*.15,-.45,PI*1.0,PI*2.0);a.stroke();a.setLineDash([])
 a.fillStyle='#ff7f6e';a.beginPath();a.arc(cx+W*.27,cy-W*.10,W*.075,0,PI*2);a.fill()
 a.fillStyle='#fff3d0';a.beginPath();a.arc(cx+W*.255,cy-W*.12,W*.022,0,PI*2);a.fill()
}
const tuggleHeader=(a,W,H)=>{
 a.fillStyle='#ff7a1a';rr(a,0,0,W,H,H*.16);a.fill()
 a.fillStyle='#16224a';rr(a,H*.05,H*.05,W-H*.1,H-H*.1,H*.12);a.fill()
 word(a,'TUGGLE',W*.5,H*.36,H*.42,'#ff7a1a','#0a1130',H*.05)
 word(a,'telekinesis toy',W*.5,H*.62,H*.12,'#c8f060',null,0,'800',FONT)
 a.fillStyle='#b6f23a';rr(a,W*.08,H*.75,W*.84,H*.14,H*.07);a.fill()
 word(a,'PULL BACK  ·  AIM  ·  RELEASE',W*.5,H*.82,H*.095,'#16224a',null,0,'900',BLACK)
}
const tuggleFront=(a,W,H)=>{
 a.fillStyle='#16224a';rr(a,0,0,W,H,H*.2);a.fill()
 a.strokeStyle='#ff7a1a';a.lineWidth=H*.06;rr(a,H*.05,H*.05,W-H*.1,H-H*.1,H*.16);a.stroke()
 word(a,'TUGGLE',W*.5,H*.37,H*.42,'#f6ecd2',null,0,'900',BLACK)
 word(a,'demo model · aim at the shelf',W*.5,H*.76,H*.17,'#c8f060',null,0,'700',FONT)
}
const moterayHeader=(a,W,H)=>{
 a.fillStyle='#f4ead2';rr(a,0,0,W,H,H*.2);a.fill()
 a.fillStyle='#1d1740';rr(a,H*.06,H*.06,W-H*.12,H-H*.12,H*.15);a.fill()
 word(a,'MOTERAY',W*.36,H*.5,H*.5,'#ff5fa8','#08051a',H*.06)
 word(a,'vaporizer ray',W*.78,H*.38,H*.19,'#ffcf5a',null,0,'800',FONT)
 word(a,'turns it to confetti',W*.78,H*.66,H*.15,'#9bd2ff',null,0,'700',FONT)
}
const moterayBack=(a,W,H)=>{
 const g=a.createLinearGradient(0,0,W,0);g.addColorStop(0,'#150c36');g.addColorStop(1,'#2e1766');a.fillStyle=g;a.fillRect(0,0,W,H)
 for(let i=0;i<9;i++){a.strokeStyle=['#ff4fa0','#ffb547','#ff4fa0','#fff2d6'][i%4];a.globalAlpha=.55;a.lineWidth=H*.012*(1+i*.2)
  a.beginPath();a.arc(W*.18,H*.55,H*(.18+i*.075),-.75,.75);a.stroke()}
 a.globalAlpha=1
 for(let i=0;i<120;i++){const x=W*(.2+.78*rnd(i+3)),y=H*(.1+.8*rnd(i+91)),s=H*(.006+.012*rnd(i+17))*(0.4+x/W)
  a.fillStyle=['#fff2d6','#ffb547','#ff4fa0','#9bd2ff'][i%4];a.fillRect(x,y,s,s)}
}
const glidePlate=(a,W,H)=>{
 a.fillStyle='#16224a';rr(a,0,0,W,H,H*.2);a.fill()
 a.strokeStyle='#38c8ff';a.lineWidth=H*.06;rr(a,H*.05,H*.05,W-H*.1,H-H*.1,H*.16);a.stroke()
 word(a,'GLIDEPRINTS',W*.5,H*.4,H*.38,'#f6ecd2',null,0,'900',BLACK)
 word(a,'hover board',W*.5,H*.76,H*.2,'#ff9a3c',null,0,'800',FONT)
}
// #386 print backdrop: a pale road ring swooping round a dark gap of stars, with an orange streak. Drawn fresh, not copied.
const glidePrint=(a,W,H)=>{
 const g=a.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0b1740');g.addColorStop(1,'#1d3a86');a.fillStyle=g;a.fillRect(0,0,W,H)
 for(let i=0;i<150;i++){a.fillStyle='rgba(255,255,255,'+(.3+.6*rnd(i))+')';a.fillRect(W*rnd(i+7),H*rnd(i+33),1+2*rnd(i+5),1+2*rnd(i+5))}
 a.lineCap='round'
 for(let i=0;i<5;i++){a.strokeStyle=['#d8f1dd','#b8dfc8','#9ccfb6','#d8f1dd','#7fb9d6'][i];a.lineWidth=H*(.13-i*.018)
  a.beginPath();a.ellipse(W*.62,H*.58,W*(.46-i*.045),H*(.34-i*.04),-.22,PI*(.15+i*.04),PI*(1.8-i*.03));a.stroke()}
 a.fillStyle='#0a1238';a.beginPath();a.ellipse(W*.66,H*.55,W*.17,H*.13,-.22,0,PI*2);a.fill()
 for(let i=0;i<22;i++){a.fillStyle='#fff';a.fillRect(W*(.55+.2*rnd(i+201)),H*(.47+.15*rnd(i+55)),2,2)}
 a.strokeStyle='#ff8a2a';a.lineWidth=H*.025
 a.beginPath();a.moveTo(W*.08,H*.9);a.bezierCurveTo(W*.3,H*.2,W*.6,H*.12,W*.95,H*.3);a.stroke()
 a.fillStyle='#ff6a3a'
 for(let i=0;i<7;i++){const x=W*(.1+.04*i),y=H*(.56-.05*i);a.beginPath();a.moveTo(x,y);a.lineTo(x+W*.02,y-H*(.2+.04*(i%3)));a.lineTo(x+W*.05,y+H*.02);a.fill()}
}

const glow=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide})
const geoSph=new T.SphereGeometry(1,18,12), geoCone=new T.ConeGeometry(1,1,18,1,true), geoPlane=new T.PlaneGeometry(1,1)
const geoDisc=new T.CircleGeometry(1,28)

// A frame in the object's own metres: f forward, u up, l to the left. yaw turns it (0 = forward is east), then pitch (nose up) and roll (left up).
function rig(name,ox,oy,oz,o={}){
 const {yaw=0,pitch=0,roll=0,s=1}=o
 const q=new T.Quaternion().setFromAxisAngle(Y3,yaw).multiply(new T.Quaternion().setFromAxisAngle(Z3,pitch)).multiply(new T.Quaternion().setFromAxisAngle(X3,roll))
 const W=(f,u,l)=>{const v=new T.Vector3(f*s,u*s,-l*s).applyQuaternion(q);return [ox+v.x,oy+v.y,oz-v.z]}
 const QE=(ex,ey,ez)=>q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(ex,ey,ez)))
 const K=(kind,f,u,l,w,h,d,col,lit=false,ex=0,ey=0,ez=0)=>{ctx.group(name);const [x,y,z]=W(f,u,l);ctx.put(kind,x,y,z,w*s,h*s,d*s,col,QE(ex,ey,ez),0,0,lit)}
 const M=(a,b,r,col,lit=false)=>{ctx.group(name);ctx.beam(W(...a),W(...b),r*s,col,lit)}
 const TU=(pts,r,col,lit=false,smooth=true)=>{ctx.group(name);ctx.tube(pts.map(p=>W(...p)),r*s,col,lit,smooth)}
 const mesh=(geo,mat,f,u,l,sx,sy,sz,ex=0,ey=0,ez=0)=>{const m=new T.Mesh(geo,mat);const [x,y,z]=W(f,u,l);m.position.copy(V(x,y,z));m.quaternion.copy(QE(ex,ey,ez));m.scale.set(sx*s,sy*s,sz*s);ctx.group(name).add(m);return m}
 // plate: face is the Y turn of the plane normal, 0 = to the right of travel (south when yaw is 0), PI/2 = forward, PI = left, -PI/2 = back.
 const plate=(key,cw,ch,draw,f,u,l,w,h,face=0)=>mesh(geoPlane,canvasMat(key,cw,ch,draw),f,u,l,w,h,1,0,face,0)
 // translucent cone, base centre a, apex b.
 const cone=(a,b,r,mat)=>{
  const A=V(...W(...a)),B=V(...W(...b)),dir=B.clone().sub(A),m=new T.Mesh(geoCone,mat)
  m.quaternion.setFromUnitVectors(Y3,dir.clone().normalize());m.position.copy(A).add(B).multiplyScalar(.5)
  m.scale.set(r*s,dir.length(),r*s);ctx.group(name).add(m);return m}
 const ring=(R,f,cu,cl,col,r,lit=true,n=28)=>{for(let i=0;i<n;i++){const a0=i*2*PI/n,a1=(i+1)*2*PI/n
   M([f,cu+R*sin(a0),cl+R*cos(a0)],[f,cu+R*sin(a1),cl+R*cos(a1)],r,col,lit)}}
 return {K,M,TU,W,mesh,plate,cone,ring,q}
}

// ---- aisle labels (C10, rotation 2) --------------------------------------------------------------------------------------
// The four aisles on the z 70 front read by room name only ("Relay Works", "Game Night", "Cycles", "Crawler Canyon") and the two ride-on
// headers sit 7.8 m up behind the Skiff Works pendants (fittings.mjs, z 64, y 4.3..5.7), so a first-time guest could not tell robot kits,
// games and ride-ons apart. Two fixes, both plain plates with no new solids at head height:
//  1. A subtitle plate under each of the Relay Works and Game Night headers (G1 -12, 3.93..4.31; GX 2, 3.23..3.61; z 69.97) that says what
//     the aisle sells, in the room's own accent. Hung from the fascia on two thin rods.
//  2. One shared ride-ons cue: a cyan-banded blade over each of Cycles (x 19) and Crawler Canyon (x 31.5), hung at z 61, y 5.75..6.85, in front
//     of the pendants and below the 8.2 m ceiling strips, readable from the Skiff Works entrance (z 56) and from the Dig/Tide side.
const NAVY2B='#171b33', CYAN='#46d6ff'
const subPlate=(label,accent)=>canvasMat('c10sub'+label,832,100,(a,W,H)=>{
 a.fillStyle='#292242';a.fillRect(0,0,W,H)
 a.fillStyle=accent;a.fillRect(0,0,W,6);a.fillRect(0,H-6,W,6);a.fillRect(10,16,5,H-32);a.fillRect(W-15,16,5,H-32)
 word(a,label,W/2,H/2+2,H*.5,accent,null,0,'900',FONT)
})
const rideBlade=(name,sub)=>canvasMat('c10ride'+name,704,236,(a,W,H)=>{
 a.fillStyle=NAVY2B;a.fillRect(0,0,W,H)
 a.fillStyle=CYAN;a.fillRect(0,0,W,70)
 word(a,'RIDE-ONS',W/2,37,50,'#0b1730',null,0,'900',FONT)
 for(const sx of [70,W-70]){a.fillStyle='#0b1730';a.beginPath();a.moveTo(sx-24,18);a.lineTo(sx+24,18);a.lineTo(sx,54);a.closePath();a.fill()}
 word(a,name,W/2,132,name.length>8?64:100,'#fff1c4',null,0,'900',FONT)
 word(a,sub,W/2,200,38,CYAN,null,0,'800',FONT)
 a.strokeStyle=CYAN;a.lineWidth=8;a.strokeRect(4,4,W-8,H-8)
})
function aisleLabels(){
 const {box,beam,group}=ctx
 group('toys40')
 const plate=(mat,x,y,z,w,h,face)=>{const m=new T.Mesh(geoPlane,mat);m.position.copy(V(x,y,z));m.scale.set(w,h,1);if(face<0)m.rotation.y=PI;ctx.groups.toys40.add(m)}
 const both=(mat,x,y,z,w,h)=>{plate(mat,x,y,z-.04,w,h,1);plate(mat,x,y,z+.04,w,h,-1)}
 // 1. Subtitles under the Relay Works and Game Night headers
 for(const [cx,yc,h,label,accent,top] of [[-12,4.12,.38,'ROBOT & MODEL KITS','#ff8a5e',4.86],[2,3.42,.38,'TABLE GAMES & PUZZLES','#f5db47',4.16]]){
  box(cx,yc,70.0,4.5,h+.04,.05,'#292242')
  both(subPlate(label,accent),cx,yc,70.0,4.4,h)
  for(const s of [-1,1])beam([cx+s*2.0,yc+h/2,70.02],[cx+s*2.0,top,70.02],.025,'#292242')
 }
 // 2. Ride-ons blades over the Cycles and Crawler Canyon aisles
 for(const [cx,name,sub] of [[19,'CYCLES','HOVER BIKES'],[31.5,'CRAWLER CANYON','TRIKES & BUGGIES']]){
  const yc=6.3,W=3.4,H=W*236/704
  box(cx,yc,61.0,W+.1,H+.1,.06,NAVY2B)
  both(rideBlade(name,sub),cx,yc,61.0,W,H)
  for(const s of [-1,1])beam([cx+s*1.4,yc+H/2,61.0],[cx+s*1.4,8.2,61.0],.03,NAVY2B)
 }
}

// Relay Works. All dimensions are plan metres. The two pickup arms pivot on
// fittings.mjs's existing carriage. Only the suspended product drops below
// aisle clearance, directly over G1/I. No new walkable or stocked fixtures.
function relayWorks(){
 const group=ctx.group('toys40')
 const ink='#181631',plum='#39226d',navy='#263680',blue='#445aff',azure='#76a7ff',pink='#fc2989',rose='#ff81cf',
       gold='#ffba0d',lemon='#ffec7a',lime='#bbfa33',mint='#22dfdf',ice='#bdfffa',red='#ff5040',lilac='#b99bff',snow='#fff6db'
 // Opaque enamel. Share vertices across each facet and bake the overhead
 // highlights, purple undersides and the lift from the glowing magnets.
 const pos=[],rgb=[],idx=[],paint=new Map()
 const tint=(c,k=1)=>{
  if(!paint.has(c))paint.set(c,new T.Color(c))
  const {r,g,b}=paint.get(c)
  return [r*k,g*k,b*(.18+.82*k)+.026*Math.max(0,1-k)]
 }
 function face(points,col,shade=1){
  const o=pos.length/3
  points.forEach(([x,y,z],i)=>{
   pos.push(x,y,-z)
   rgb.push(...tint(col,Array.isArray(shade)?shade[i]:shade))
   if(i>1)idx.push(o,o+i-1,o+i)
  })
 }
 // Convex section viewed from the south. The edging catches a narrow
 // bevel highlight, with a different value for every visible side.
 function shell(x,y,z,points,d,c,bevel=0){
  const loop=(dz,s)=>points.map(([a,b])=>[x+a*s,y+b*s,z+dz])
  const f=loop(-d/2,1-bevel),b=loop(d/2,1),rim=bevel?loop(-d*.35,1):f
  const h=Math.max(...points.map(p=>Math.abs(p[1])))
  face(f,c,points.map(p=>.83+.24*p[1]/h))
  face(b,c,.68)
  for(let i=0;i<f.length;i++){
   const j=(i+1)%f.length,dx=f[j][0]-f[i][0],dy=f[j][1]-f[i][1],q=.56+(-dx*.39+dy*.14)/Math.hypot(dx,dy)
   face([rim[i],rim[j],b[j],b[i]],c,q)
   if(bevel)face([f[i],f[j],rim[j],rim[i]],c,.56+.74*q)
  }
 }
 function casework(x,y,z,w,h,d,c,a=.18){
  const u=w/2,v=h/2,m=Math.min(u,v)*a
  shell(x,y,z,[[-u+m,-v],[u-m,-v],[u,-v+m],[u,v-m],[u-m,v],[-u+m,v],[-u,v-m],[-u,-v+m]],d,c,.07)
 }
 const cyl=(x,y,z,r,d,c,n=8)=>shell(x,y,z,Array.from({length:n},(_,i)=>[r*cos(2*PI*i/n),r*sin(2*PI*i/n)]),d,c)
 const add=(p,q,k=1)=>p.map((v,i)=>v+k*q[i])
 function strut(a,b,w,d,c,caps=true){
  const axis=new T.Vector3(...add(b,a,-1)).normalize()
  const u=axis.clone().cross(Math.abs(axis.z)>.97?Y3:Z3).normalize(),v=u.clone().cross(axis)
  const end=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>add(add(p,u.toArray(),i*w/2),v.toArray(),j*d/2))
  const f=end(a),g=end(b)
  if(caps){face(f,c,.71);face(g,c,.86)}
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   face([f[i],f[j],g[j],g[i]],c,[.92,.42,.68,1.08][i])
  }
 }
 const box=(x,y,z,w,h,d,c)=>strut([x-w/2,y,z],[x+w/2,y,z],h,d,c)
 const path=(p,w,d,c)=>p.slice(1).forEach((q,i)=>strut(p[i],q,w,d,c,false))
 const disc=(x,y,z,r,c,aspect=1,n=10)=>face(Array.from({length:n},(_,i)=>[x+r*cos(2*PI*i/n),y,z+r*aspect*sin(2*PI*i/n)]),c)
 const pivot=(x,y,z,r,c)=>{
  const n=r>.19?12:8
  cyl(x,y,z,r,.125,ink,n);cyl(x,y,z-.078,r*.79,.052,c,n)
  cyl(x,y,z-.111,r*.44,.026,plum,6);cyl(x,y,z-.129,r*.27,.018,ice,6)
 }
 // Twin tracks with two-wheel bogies and flexible power drops.
 for(const s of [-1,1]){
  const x=-12+s*1.58
  box(x,5.176,76.04,.26,.19,8.6,navy)
  box(x,5.071,76.04,.054,.026,8.6,s<0?mint:rose)
  box(x,4.976,75,.8,.18,.47,blue)
  for(const j of [-1,1])pivot(x+.225*j,5.018,74.73,.161,gold)
  casework(x,4.365,74.78,1.22,.63,.74,red,.26)
  for(let k=0;k<2;k++)strut([x-.25+k*.26,4.34,74.394],[x-.045+k*.26,4.59,74.394],.135,.03,gold)
  box(x,4.085,74.38,1.03,.079,.063,navy)
  box(-12+.53*s,3.773,74.837,.486,.032,.127,s<0?mint:pink)
  // Irises below the original slanted brows. Leave the gear teeth visible.
  box(-12+.32*s,4.496,74.299,.181,.118,.038,mint)
  box(-12+.32*s,4.512,74.269,.076,.055,.024,ink)
  const px=-12+2.12*s
  cyl(px,3.98,74.216,.308,.083,navy,14)
  cyl(px,3.98,74.156,.259,.059,gold,14)
  cyl(px,3.98,74.115,.185,.032,'#ff8711',12)
  cyl(px,3.98,74.083,.092,.035,lemon,6)
  strut([px,3.98,74.084],[px+.104*s,4.19,74.084],.021,.019,snow)
  // Triangulated lifting yokes. Their two side rails separate in space
  // as well as in elevation, so the truss stays open from the side aisle.
  const elbow=[px+.32*s,3.74,74.64],wrist=[-12.72+1.84*s,3.42,75.82]
  const A=add(elbow,[-.09*s,.165,-.162]),B=add(elbow,[.09*s,-.165,.162])
  const C=add(wrist,[-.08*s,.126,-.138]),D=add(wrist,[.08*s,-.126,.138])
  strut([px,3.89,74.47],elbow,.33,.29,blue)
  for(const [a,b] of [[A,B],[A,C],[B,D],[C,D],[A,D]])strut(a,b,.096,.104,gold)
  for(const [a,b] of [[A,C],[B,D]])strut(add(a,[0,.024,-.053]),add(b,[0,.024,-.053]),.027,.013,lemon)
  pivot(...elbow,.182,blue);pivot(...wrist,.157,lilac)
  const hose=[]
  for(let i=0;i<=11;i++){
   const t=i/11,w=sin(t*PI)
   hose.push([px+s*(.2+.6*w)+t*(wrist[0]-px-.2*s),4.09-.67*t-.151*w,74.49+1.33*t])
  }
  path(hose,.052,.05,pink)
  for(let i=1;i<hose.length;i+=2)strut(hose[i],add(hose[i],add(hose[i-1],hose[i],-1),.38),.073,.073,lemon)
  // Open U pole shoes occupy the outer corners of each half-shell.
  const k=s<0?blue:pink,X=a=>-12.72+a*s
  strut(wrist,[X(1.657),3.218,75.964],.23,.255,plum)
  casework(X(1.61),3.186,75.97,.256,.655,.39,k,.39)
  for(const j of [-1,1]){
   const y=3.19+j*.231
   casework(X(1.39),y,75.97,.49,.195,.389,k,.34)
   box(X(1.139),y,75.97,.115,.172,.378,lemon)
   box(X(1.078),y,75.97,.023,.144,.359,snow)
  }
  // Controller-shaped rover halves. Controls are repeated on the reverse.
  casework(X(.574),3.168,75.97,.954,.537,.476,k,.41)
  casework(X(.595),2.989,75.97,.917,.21,.48,s<0?navy:'#a82364',.41)
  box(X(.465),3.447,75.97,.24,.045,.28,plum)
  for(const j of [-1,1]){
   const z=75.97+j*.267
   if(s<0){
    box(X(.46),3.19,z,.334,.099,.071,lime)
    box(X(.46),3.19,z,.109,.307,.074,lime)
   }else for(let n=0;n<4;n++)cyl(X(.455+.127*cos(n*PI/2)),3.19+.127*sin(n*PI/2),z,.067,.076,gold)
   cyl(X(.825),2.974,z,.218,.122,ink,12)
   cyl(X(.825),2.974,z+j*.067,.159,.028,plum,12)
   cyl(X(.825),2.974,z+j*.093,.107,.036,gold)
   cyl(X(.825),2.974,z+j*.118,.048,.017,lemon,6)
   box(X(.102),3.17+j*.108,75.97,.082,.105,.403,'#ff7623')
   box(X(.034),3.17+j*.108,75.97,.059,.061,.307,lemon)
  }
 }
 box(-12.72,3.17,75.80,.014,.376,.055,snow)
 for(let i=-1;i<=1;i++){
  const x=-12.72+i*.087
  face([[x-.019,3.513,75.74],[x+.019,3.513,75.74],[x+i*.109+.043,3.684,75.74],[x+i*.109-.043,3.684,75.74]],lemon)
 }

 // Ceiling rails. The side return is hung above the clear west passage.
 const rib='#3542aa'
 for(const z of [72.62,78.85,80.76]){
  box(-12,5.182,z,15.57,.198,.265,rib)
  for(const s of [-1,1]){
   const x=-12+s*6.9
   strut([x-s*1.26,5.188,z],[x+s*.68,4.47,z],.186,.225,blue)
   disc(x,5.069,z,.55,ink);disc(x,5.062,z,.433,gold);disc(x,5.055,z,.338,'#dc4c36');disc(x,5.048,z,.222,lemon)
  }
 }
 for(const s of [-1,1]){
  const lead=[]
  for(let i=0;i<=12;i++){
   const t=i/12
   lead.push([-12+s*(2.64+4.84*t),5.1-.554*sin(PI*t),74.53+.77*sin(PI*t)])
  }
  path(lead,.073,.069,ink)
  path(lead.map(([x,y,z])=>[x,y-.05,z-.058]),.035,.034,s<0?blue:pink)
  for(const i of [2,6,10])box(...lead[i],.126,.177,.227,gold)
 }
 box(-19.51,4.24,76,.26,.22,10.55,navy)
 box(-19.37,4.235,76,.029,.046,10.545,azure)
 for(let i=0;i<9;i++){
  const z=71.57+i*1.103
  box(-19.51,4.081,z,.275,.15,.16,gold)
  box(-19.51,3.907,z,.039,.244,.041,lilac)
  box(-19.51,3.788,z+.061,.043,.04,.157,lilac)
  if(i===2||i===7)continue
  const c=i%2?pink:blue
  box(-19.51,3.608,z,.354,.271,.623,c)
  for(const j of [-1,1]){
   box(-19.51,3.49,z+.286*j,.362,.176,.143,c)
   strut([-19.32,3.55,z+j*.092-.058],[-19.32,3.698,z+j*.092+.058],.059,.045,gold)
  }
 }
 // A backwards-readable stock flow from bare chassis to boxed rover, with
 // open ends at the original fin-crested wall models and centre cog sign.
 box(-12,3.427,81.343,9.99,.169,.275,navy)
 box(-12,3.392,81.19,9.85,.033,.044,'#ff8445')
 const line=[-14.41,-13.42,-10.65,-9.61]
 for(const x of [-13.91,-10.13]){
  box(x,2.22,81.284,2.575,.077,.463,plum)
  for(const j of [-1,1]){
   box(x,2.257,81.284+.201*j,2.54,.048,.049,'#ff7a29')
   const u=x+1.184*j
   path([[u,2.267,81.12],[u,2.87,81.12],[u-.2*j,3.213,81.35],[u-.2*j,3.382,81.35]],.13,.16,blue)
   for(let n=0;n<2;n++)box(u,2.67+n*.114,81.03,.13,.051,.035,gold)
  }
  for(let i=0;i<11;i++)cyl(x-1.148+.23*i,2.219,81.042,.057,.052,i%2?gold:'#ff7442',6)
 }
 line.forEach((x,i)=>{
  box(x,2.411,81.276,.653,.122,.291,plum)
  for(const s of [-1,1]){
   cyl(x+s*.221,2.365,81.123,.097,.079,ink)
   cyl(x+s*.221,2.365,81.074,.054,.023,gold,6)
  }
  if(i>0)casework(x,2.528,81.275,.533,.212,.268,i===1?mint:pink,.46)
  if(i>=2){
   box(x,2.55,81.124,.33,.102,.039,ink)
   for(const j of [-1,1])box(x+.086*j,2.55,81.098,.047,.061,.024,ice)
  }
  if(i===1){
   strut([x-.24,3.412,81.31],[x-.113,2.95,81.23],.065,.077,gold)
   pivot(x-.064,2.869,81.17,.153,mint)
  }
  if(i===3){
   box(x,2.382,81.081,.697,.207,.083,gold)
   box(x,3.228,81.275,.132,.282,.141,lilac)
   for(const s of [-1,1]){
    path([[x,3.103,81.275],[x+s*.35,2.922,81.267],[x+s*.294,2.623,81.273]],.077,.086,gold)
    pivot(x+.35*s,2.918,81.232,.081,red)
    strut([x+s*.317,2.471,81.08],[x+s*.472,2.614,81.08],.053,.066,lemon)
   }
  }
 })
 // Under the rails, three little inset workshop boards with a lamp, driver
 // rack, sockets and red drawers. The aisle under them stays empty.
 for(let i=0;i<3;i++){
  const z=73.1+i*2.785
  box(-19.805,2.196,z,.137,1.977,2.538,plum)
  box(-19.65,1.544,z,.438,.125,2.577,azure)
  box(-19.693,1.277,z-.575,.235,.414,.995,red)
  for(let j=-1;j<=1;j++)box(-19.56,1.28+.121*j,z-.575,.041,.029,.535,snow)
  for(const h of [2.172,2.868])box(-19.71,h,z,.123,.063,2.4,rib)
  for(let j=0;j<6;j++){
   const u=z-1.013+.183*j
   box(-19.617,2.495,u,.053,.466,.054,azure)
   box(-19.617,2.622,u,.098,.244,.113,[pink,gold,mint][(i+j)%3])
   box(-19.57,1.716,u,.213,.222,.154,[gold,blue,rose][(i+j)%3])
  }
  for(const s of [-1,1])path([[-19.53,1.602,z+.617+s*.258],[-19.53,1.944,z+.617+s*.422],[-19.53,2.084,z+.617+s*.183]],.068,.076,gold)
  box(-19.526,1.872,z+.617,.231,.272,.427,[pink,blue,mint][i])
  box(-19.392,1.885,z+.617,.053,.155,.338,ink)
  for(const j of [-1,1])box(-19.352,1.912,z+.617+.069*j,.033,.075,.054,lemon)
  strut([-19.731,3.052,z],[-19.254,3.238,z],.068,.081,lilac)
  box(-19.26,3.19,z,.344,.111,.872,gold)
  box(-19.26,3.121,z,.271,.033,.729,snow)
 }
 // G1/I fits the stock pitch. Bridge the clear space ABOVE the last
 // cast cards, not the labels or the old square department placard.
 box(-12,1.65,76,5.998,.067,.893,plum)
 box(-12,1.689,76,5.955,.022,.858,'#6650c7')
 for(const s of [-1,1]){
  box(-12+s*1.49,1.65,75.558,2.895,.035,.015,s<0?rose:mint)
  box(-12+s*1.49,1.65,76.442,2.895,.035,.015,s<0?rose:mint)
  box(-12+s*2.959,.888,76,.068,1.464,.866,navy)
  box(-12+s*2.998,1.22,76,.023,.073,.847,s<0?pink:mint)
 }
 for(const y of [.245,1.041])box(-12,y,75.574,5.87,.061,.042,plum)
 box(-10.83,1.347,75.572,3.507,.038,.033,plum)
 box(-12,.882,76.34,5.892,1.404,.13,navy)
 for(let i=0;i<15;i++)box(-14.79+.4*i,.892,76.412,.326,1.195,.021,[blue,plum,rib][i%3])
 for(let i=0;i<12;i++)disc(-14.817+.511*i,1.703,75.721,.064,i%2?lilac:ink,.79,6)
 const ground=1.704
 // Pink drawbridge, tooth battlements and movable ramp.
 for(let i=0;i<2;i++){
  const x=-13.531+i*.636
  box(x,1.845,76.188,.44,.287,.332,'#bc2366')
  box(x,2.01,76.188,.509,.101,.401,pink)
  for(let j=-1;j<=1;j++)box(x+.187*j,2.093,76.021,.107,.092,.108,rose)
  box(x,1.932,75.997,.069,.089,.034,lemon)
  box(x-.107,2.222,76.22,.025,.395,.024,lemon)
  face([[x-.107,2.437,76.22],[x+.147,2.354,76.22],[x-.107,2.287,76.22]],i?gold:pink)
 }
 box(-13.214,1.981,76.229,.348,.072,.277,rose)
 strut([-13.148,1.988,76.176],[-12.44,1.73,75.716],.073,.313,navy)
 for(let i=0;i<5;i++)box(-13.03+.132*i,1.984-i*.049,76.118-.081*i,.073,.044,.224,gold)
 // Each demonstration uses its own profile, traction and eye pattern.
 const walker=(x,z,c,tripod)=>{
  disc(x,ground,z,.281,plum,.72)
  for(let j=0;j<(tripod?3:4);j++){
   const a=2*PI*j/(tripod?3:4)+.742
   const toe=[x+.252*cos(a),ground+.031,z+.233*sin(a)]
   strut([x+.079*cos(a),1.982,z+.074*sin(a)],toe,.051,.056,ink)
   box(...toe,.097,.057,.104,c)
  }
  if(tripod){
   cyl(x,2.062,z,.171,.251,gold)
   pivot(x,2.06,z-.135,.143,pink)
   strut([x,2.19,z],[x-.082,2.294,z],.021,.019,pink)
  }else{
   casework(x,2.094,z,.448,.322,.262,c,.32)
   box(x,2.094,z-.141,.339,.229,.033,snow)
   box(x,2.094,z-.167,.293,.189,.034,ink)
   for(const s of [-1,1]){
    box(x+s*.069,2.129,z-.193,.039,.044,.021,lemon)
    box(x+s*.241,2.069,z,.053,.115,.144,gold)
   }
   box(x,2.042,z-.193,.098,.024,.022,lemon)
   path([[x,2.235,z],[x+.039,2.374,z],[x+.151,2.316,z]],.022,.024,gold)
   cyl(x+.149,2.316,z,.049,.05,rose,6)
  }
 }
 walker(-14.635,75.978,gold,true)
 walker(-14.047,75.848,pink,false)
 const rover=(x,z,c,phase)=>{
  disc(x,ground,z,.385,plum,.66)
  casework(x,1.86,z,.648,.224,.362,c,.54)
  casework(x-.058,1.997,z,.391,.172,.295,phase?'#414156':mint,.75)
  box(x-.073,2.018,z-.162,.231,.095,.044,ink)
  for(const s of [-1,1]){
   box(x-.073+.061*s,2.023,z-.192,.057,.041,.019,phase?gold:lime)
   for(const j of [-1,1]){
    cyl(x+s*.236,1.809,z+.181*j,.113,.114,ink)
    cyl(x+s*.236,1.809,z+.243*j,.068,.036,phase?gold:lime,6)
   }
  }
  if(phase){
   cyl(x,1.948,z-.231,.126,.057,gold,12)
   for(const s of [-1,1]){
    const outline=Array.from({length:7},(_,i)=>[x+s*.114*sin(i*PI/6),1.948+.114*cos(i*PI/6),z-.263])
    face(outline,s<0?ink:snow)
   }
   path([[x,2.06,z-.272],[x-.025,1.991,z-.272],[x+.019,1.925,z-.272],[x,1.833,z-.272]],.021,.017,gold)
  }
 }
 rover(-11.294,75.959,mint,false)
 rover(-9.466,75.883,ink,true)
 // Launch gantry with counter-rotating stacks and a dual-boom flyer.
 disc(-10.602,ground,76.113,.241,plum)
 box(-10.602,1.957,76.113,.182,.519,.174,ink)
 for(let i=0;i<3;i++){
  casework(-10.602,1.994+.147*i,76.113,.407-i*.038,.117,.281,i%2?pink:lilac,.51)
  box(-10.59+(i-1)*.047,2.002+.147*i,75.961,.145,.051,.029,navy)
 }
 pivot(-10.602,1.855,75.931,.162,gold)
 box(-9.965,2.039,76.159,.023,.667,.024,ice)
 for(const s of [-1,1]){
  strut([-9.965,2.342,76.15],[-9.965+s*.332,2.434+s*.068,76.241],.062,.176,mint)
  cyl(-9.965+s*.237,2.411+s*.049,76.094,.061,.347,azure)
 }
 casework(-9.965,2.367,76.113,.197,.155,.371,gold,.56)
 box(-9.965,2.388,75.914,.124,.047,.043,navy)

 // Keep both sculpted controllers, illuminated pedestals, speaker slots
 // and Two Player plaques. The cartridge reader clips onto the east end.
 const lavender='#c3a2ff'
 box(-14,.989,71.844,3.956,.011,1.519,lavender)
 box(-14,.935,71.075,3.941,.077,.031,'#9165de')
 box(-14,1.871,72.116,3.832,.098,.394,lavender)
 box(-14,1.917,72.116,3.734,.016,.319,'#f6caff')
 box(-14,1.008,72.001,3.736,.054,.116,lavender)
 for(const s of [-1,1]){
  const x=-14+s*1.881,u=-14+s*.874,c=s<0?pink:mint
  box(x,1.418,72.143,.204,.888,.343,lavender)
  box(x,1.419,71.957,.148,.49,.033,plum)
  for(let i=-2;i<=2;i++)box(x,1.417+i*.079,71.931,.107,.029,.022,lilac)
  for(const j of [-1,1])cyl(x,1.42+.33*j,71.952,.056,.049,c)
  path([[u,1.113,71.629],[u+s*.32,1.023,71.789],[u+s*.479,1.058,71.843],[u+s*.547,1.116,71.99]],.025,.024,ink)
  for(let i=0;i<3;i++){
   const q=-14+s*(1.481+.146*i)
   disc(q,.997,71.407,.068,ink)
   disc(q,1.01,71.407,.057,[gold,pink,mint][i])
  }
  box(-14+s*1.928,.491,72.28,.046,.816,1.247,navy)
  for(let i=0;i<3;i++)box(-14+s*1.953,.672+i*.066,72.24,.02,.025,.78,azure)
 }
 const reader=-12.398
 casework(reader,1.232,71.802,.407,.47,.321,'#8262bc',.27)
 casework(reader,1.248,71.612,.345,.332,.074,ink,.32)
 box(reader,1.253,71.565,.257,.239,.038,blue)
 shell(reader,1.247,71.527,[[0,-.088],[.084,0],[0,.088],[-.084,0]],.043,gold)
 casework(reader,1.564,71.796,.303,.236,.11,pink,.25)
 box(reader,1.632,71.734,.185,.037,.023,rose)
 for(let i=0;i<3;i++)box(reader+.211,1.172+i*.071,71.754,.023,.031,.144,mint)
 // Shared printed sheet. One 512-square procedural atlas for the physical
 // sign, pixel landscape and sixteen package illustrations at varied scales.
 const paper=canvasMat('relayWorksPrint',512,512,a=>{
  a.fillStyle=ink;a.fillRect(0,0,512,512)
  a.save()
  a.transform(1,0,-.15,1,9,0)
  a.font='italic 900 53px sans-serif';a.textAlign='center';a.textBaseline='middle'
  a.fillStyle='#b75124';a.fillText('RELAY WORKS',256,39,473)
  a.fillStyle=lemon;a.fillText('RELAY WORKS',256,35,473)
  a.restore()
  const fill=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(x,y,w,h)}
  const sky=a.createLinearGradient(0,80,0,206)
  sky.addColorStop(0,navy);sky.addColorStop(.6,'#773ba5');sky.addColorStop(1,rose)
  fill(0,80,512,128,sky)
  for(let i=0;i<61;i++)fill(Math.floor(rnd(i)*512),82+Math.floor(rnd(i+63)*84),2,2,snow)
  for(let i=0;i<128;i++){
   const y=169+4*Math.round(3*sin(i*.092)+2*cos(i*.28))
   fill(i*4,y,4,208-y,plum)
   fill(i*4,y,4,4,lilac)
   fill(i*4,194+4*Math.round(2*sin(i*.26)),4,22,navy)
  }
  for(let side=0;side<2;side++){
   const x=side?391:121,c=side?mint:pink
   fill(x-25,132,50,41,ink);fill(x-21,136,42,33,c)
   fill(x-16,143,32,17,ink)
   for(const s of [-1,1]){
    fill(x+s*8-3,145,6,11,snow)
    fill(x+s*14-6,173,12,11,ink);fill(x+s*17-9,181,18,9,c)
    fill(x+s*31-6,155,12,8,c);fill(x+s*39-6,147,12,12,gold)
   }
   fill(x-2,122,4,12,c);fill(x-6,115,12,10,lemon)
   fill(x-76,91,152,14,ink);fill(x-72,94,side?99:136,8,c)
  }
  star(a,256,143,31,23,4,0,lemon)
  star(a,256,143,23,17,4,0,'#ff8b14')
  star(a,252,138,12,5,4,0,snow)
  const labels=['TURBOBOT','BUDDY','ROBO','BUBBLE','GOLDEN','DUEL','PIXEL','MOONCHI','PALS','ORBIT','CHROME','PAINT','HUBS','TOOLS','BOLT','CREW']
  for(let i=0;i<16;i++){
   a.save();a.translate((i%8)*64,224+144*Math.floor(i/8))
   const c=[pink,mint,red,azure,gold,lilac,rose,blue][i%8],b=[gold,blue,mint,rose][(i*3)%4]
   fill(0,0,64,144,c);fill(4,5,56,134,navy)
   a.fillStyle=c;a.beginPath();a.moveTo(4,117);a.lineTo(59,27);a.lineTo(59,117);a.fill()
   fill(3,8,58,22,ink)
   a.fillStyle=snow;a.font='italic 900 13px sans-serif';a.textAlign='center';a.fillText(labels[i],32,24,55)
   for(const j of [-1,1]){
    fill(26+15*j,89,12,21,ink);fill(24+17*j,105,16,8,b)
    fill(28+21*j,59+(j<0?i%3*6:0),8,25,b)
   }
   fill(16,62,32,31,ink);fill(19,65,26,24,c)
   star(a,32,76,11,6,6,.78,b)
   fill(30,35,4,15,b)
   fill(13,43,38,27,b);fill(16,46,32,19,ink)
   if(i%3===0)star(a,32,56,9,6,6,0,mint)
   else for(const j of [-1,1])fill(29+8*j,51,6,10,i%2?ice:lemon)
   fill(5,117,54,17,ink)
   for(let j=0;j<3;j++)star(a,15+17*j,125,7,4,7,i+j,[gold,c,snow][j])
   a.restore()
  }
 })
 paper.transparent=false
 const print=[],uv=[]
 function label(x,y,z,w,h,X,Y,W,H){
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   print.push(x+w*(a-.5),y+h*(b-.5),-z)
   uv.push((X+W*a)/512,1-(Y+H*(1-b))/512)
  }
 }
 // Rear beam is hung from the ceiling. No wall or column in the passage.
 const signX=-9.045
 casework(signX,4.156,81.416,6.355,1.143,.33,rib,.78)
 label(signX-.17,4.224,81.245,5.031,.786,1,1,510,73)
 for(const j of [-1,1]){
  box(signX+j*2.201,4.957,81.436,.094,.647,.148,navy)
  box(signX+j*1.258,3.753,81.231,2.265,.058,.074,pink)
  box(signX+j*.185,3.753,81.207,.19,.128,.112,rose)
  box(signX+j*.076,3.753,81.221,.078,.047,.074,lemon)
 }
 pivot(signX+2.618,4.236,81.208,.291,gold)
 label(-14,1.425,71.971,3.435,.772,1,81,510,126)
 // The actual front pitches on G1/I (atlas), the twin paint assortments
 // and the thirty boxed walker kits against G1/W. Keep cast tabs clear.
 for(let i=0;i<11;i++){
  const x=-13.52+i*.4
  label(x,.71,75.551,.344,.44,64*(i%8)+1,225+144*Math.floor(i/8),62,142)
  if(i%3===1)path([[x-.077,.927,75.628],[x-.06,.982,75.628],[x+.06,.982,75.628],[x+.077,.927,75.628]],.021,.026,gold)
 }
 for(let i=0;i<3;i++){
  label(-14.68+i*.52,1.28,75.551,.492,.381,193,369,62,142)
  label(-13.13+i*.38,1.18,75.551,.363,.193,257,369,62,142)
 }
 for(let i=0;i<15;i++)for(let j=0;j<2;j++){
  const k=(Math.floor(i/2)+j*5)%16
  label(-12.8+i*.4,.68+.6*j,81.05,.328,.474,64*(k%8)+1,225+144*Math.floor(k/8),62,142)
 }
 // Two draw calls, including the small shared print layer.
 const body=new T.BufferGeometry(),plates=new T.BufferGeometry()
 body.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 body.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 body.setIndex(idx)
 plates.setAttribute('position',new T.Float32BufferAttribute(print,3))
 plates.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const enamel=new T.Mesh(body,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 enamel.name='Relay Works · magnetic assembly and tabletop duel'
 const designs=new T.Mesh(plates,paper)
 designs.name='Relay Works · enamel sign, pixel duel and carton wraps'
 group.add(enamel,designs)
}
export default function build(){
 const {put,beam,tube,group}=ctx
 aisleLabels()
 const lamp=(name,x,y,z,col,power,range)=>{const p=new T.PointLight(col,power,range,2);p.position.copy(V(x,y,z));group(name).add(p)}
 const pool=(name,x,y,z,r,col,o)=>{const m=new T.Mesh(geoDisc,glow(col,o));m.rotation.x=-PI/2;m.position.copy(V(x,y,z));m.scale.setScalar(r);group(name).add(m)}

 // =====================================================================================================================
 //  #378 THE CROSSING, working name GYREWAY (the old "Renewal" turn gate). Level 2, A2 Crystal Choir, beside the A2/I lock-table island
 //  and facing the NW stair arrival (x -35.5). Built from Astra's proof A5 (geometry reference, not printed on anything). Kept: the
 //  rusted bezel with fasteners, the cool cyan rim, the tactile brass side wheel and a small dial. Changed: the centre is genuinely
 //  OPEN (nothing in the middle but a token), a violet sleeve lines the aperture, three offset translucent violet fins spiral away
 //  from the viewer, a violet and a cyan orbit ring tilt round the hole. The base plaque is left blank. No green. Both faces match.
 // =====================================================================================================================
 {
  const g=rig('toys42',-33.6,F2,47.0), cy=1.42
  const {K,M,TU,mesh,ring}=g
  // plinth with a sled under the ring, blank navy plaque on both faces
  K('box',0,.15,0,1.0,.3,2.5,'#33384a');K('box',0,.31,0,1.04,.03,2.54,'#6b7390')
  K('box',0,.4,0,.5,.18,1.1,'#7a4a36');K('box',0,.42,0,.54,.04,1.16,'#a0623f')
  K('box',0,.23,1.26,1.0,.12,.04,'#35d6ff',true);K('box',0,.23,-1.26,1.0,.12,.04,'#35d6ff',true)
  for(const sd of [-1,1]){K('box',sd*.505,.17,0,.02,.26,1.5,'#8a93a6');K('box',sd*.512,.17,0,.02,.2,1.4,'#16224a')}
  // rusted steel bezel: 28 chunky segments, rust patches on a third of them
  const N=28
  for(let i=0;i<N;i++){
   const t=i*2*PI/N+.04, rust=rnd(i+5)<.34
   K('box',0,cy+.9*sin(t),.9*cos(t),.36,.23,.22,rust?'#8a5a3c':i%2?'#7c8498':'#697186',false,t-PI/2)
   if(i%2===0)K('box',0,cy+.9*sin(t),.9*cos(t),.4,.05,.2,'#9aa2b6',false,t-PI/2)       // raised lip, both faces
  }
  for(let i=0;i<12;i++){const t=i*2*PI/12+.2
   for(const sd of [-1,1]){K('round',sd*.19,cy+.96*sin(t),.96*cos(t),.04,.04,.04,'#c9a050');K('box',sd*.2,cy+.96*sin(t),.96*cos(t),.015,.045,.012,'#2b2f3c',false,t)}}
  // cyan rim: lit, in the middle plane so both faces see it
  ring(.775,0,cy,0,'#35d6ff',.04,true,40)
  // violet sleeve lining the aperture: 24 slabs on R .66 with square clips, open behind them
  for(let i=0;i<24;i++){const t=i*2*PI/24
   K('box',0,cy+.66*sin(t),.66*cos(t),.34,.07,.17,i%2?'#6a3fc0':'#7d52d6',false,t-PI/2)
   if(i%3===0)K('box',0,cy+.7*sin(t),.7*cos(t),.04,.05,.05,'#9aa2b6',false,t-PI/2)}
  // three offset translucent violet fins, ribbons that spiral inward and away from the viewer (viewed from +f; mirrored for -f)
  const fin=(a0,turns,r0,r1,f0,f1,wid,n=20)=>{
   const pos=[],idx=[]
   for(let i=0;i<=n;i++){const t=i/n,a=a0+turns*2*PI*t,r=r0+(r1-r0)*t,f=f0+(f1-f0)*t
    for(const w of [0,1]){const rr=r+(w?wid*(1-.4*t):0);pos.push(f,rr*sin(a),-rr*cos(a))}}
   for(let i=0;i<n;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return geo}
  for(let k=0;k<3;k++){
   const a0=k*2*PI/3+.3
   mesh(fin(a0,.55,.60,.26,.15,-.15,.14),glow(k%2?'#9a5cff':'#7b3dff',.5),0,cy,0,1,1,1)
   // lit edge lines (violet, with one cyan)
   const pts=[];for(let i=0;i<=14;i++){const t=i/14,a=a0+.55*2*PI*t,r=.6+(.26-.6)*t;pts.push([.15-.3*t,cy+r*sin(a),r*cos(a)])}
   TU(pts,.014,k===1?'#35d6ff':'#c7b3ff',true,true)
  }
  // orbit rings: one violet, one cyan, tilted round the hole. Kept thin and well clear of the centre.
  for(const [R,tilt,col,ph] of [[.5,.5,'#9a5cff',0],[.4,-.7,'#35d6ff',1.7]]){
   const pts=[];for(let i=0;i<=24;i++){const a=i*2*PI/24+ph,x=R*cos(a),y=R*.8*sin(a);pts.push([.14*sin(a+tilt),cy+x*sin(tilt)+y*cos(tilt),x*cos(tilt)-y*sin(tilt)])}
   TU(pts,.018,col,true,true)
  }
  // a small token passing through the aperture, with a short streak behind it
  K('post',0,cy+.03,.04,.07,.02,.07,'#ffd23f',true,.3,0,PI/2+.5);K('post',0,cy+.03,.04,.045,.024,.045,'#fff4d0',true,.3,0,PI/2+.5)
  for(let i=1;i<=5;i++)K('box',.06*i,cy+.03+.01*i,.04+.012*i,.025,.012,.012,'#ffd23f',true)
  // tactile brass side wheel on the lower right of the bezel, a dial on the face
  {const t=-.55,c=cos(t),n=sin(t),R=1.06,wl=R*c,wu=cy+R*n
   K('post',0,wu,wl,.14,.09,.14,'#c9a050',false,PI/2,0,0)
   for(let i=0;i<16;i++){const a=i*2*PI/16;K('box',0,wu+.14*sin(a),wl+.14*cos(a),.09,.018,.03,'#e3c070',false,a-PI/2)}
   M([0,cy+.9*n,.9*c],[0,wu,wl-.09],.05,'#8a93a6')}
  for(const sd of [-1,1]){K('post',sd*.2,cy+.52,-.72,.075,.02,.075,'#f6ecd2',false,0,0,PI/2);K('box',sd*.215,cy+.54,-.72,.012,.07,.012,'#ff7a1a',false,.7)}
  // night: a violet pool and a cyan lamp in front of the gate
  pool('night2',-33.6,F2+.02,47.0,1.8,'#9a5cff',.3);lamp('night2',-33.6,F2+1.5,47.0,'#8a6cff',3.5,5)
 }

 // =====================================================================================================================
 //  #379 MOTERAY (separate toy; the wave and particles of the junk-removal logo are the visual reference only, nothing else is used).
 //  A chunky retro vaporizer ray gun fires at a lump of alien stone: a plane of light sweeps through it, everything behind the wave
 //  front has come apart into cubes and then into glowing motes. Level 2, A2, north wall, 4.2 m display. The frame is frozen mid-fire.
 //  Colours: ivory body, teal rings, mustard grip, hot pink and amber beam. Deliberately not the logo's lime.
 // =====================================================================================================================
 {
  const g=rig('toys42',-29.5,F2,51.15), top=.5
  const {K,M,TU,mesh,plate,cone,ring}=g
  K('box',0,.25,0,4.6,.5,1.3,'#4a3a6a');K('box',0,.5,0,4.68,.04,1.38,'#c9b8ff')
  K('box',0,.06,-.67,4.6,.08,.04,'#ff5fa8',true)
  plate('moteback',768,256,moteArt,0,1.3,.64,4.5,1.5,0)                       // faces the walk (south); sits against the wall
  plate('motehead',640,160,moterayHeader,-.5,2.45,.6,2.3,.58,0)
  plate('motefront',512,96,moterayHeader,-1.2,.25,-.7,1.3,.26,0)
  // --- the gun, drawn about 1.4 m long (1.4x), barrel axis u 1.0, muzzle at f -.37
  const byg=.86
  const gr=rig('toys42',-28.72,F2-.2,51.15,{s:1.4}), Kg=gr.K, Mg=gr.M, TUg=gr.TU, ringg=gr.ring   // the gun is drawn 1.4x so it reads beside the wave
  Kg('box',-1.74,top+.21,0,.2,.42,.2,'#f0b429',false,0,0,.28);Kg('box',-1.76,top+.14,0,.22,.05,.22,'#7a5a14',false,0,0,.28);Kg('box',-1.7,top+.3,0,.22,.05,.22,'#7a5a14',false,0,0,.28)
  Kg('round',-1.45,byg,0,.38,.17,.14,'#f4ead2');Kg('round',-1.2,byg-.01,0,.2,.14,.12,'#f4ead2')
  Kg('box',-1.4,byg-.2,0,.5,.1,.15,'#ff6a5c')                                          // battery pod
  Kg('saw',-1.62,byg+.1,0,.34,.3,.03,'#ff6a5c');Kg('saw',-1.58,byg+.04,.12,.26,.2,.025,'#1fb8c7',false,.9);Kg('saw',-1.58,byg+.04,-.12,.26,.2,.025,'#1fb8c7',false,-.9)
  Mg([-1.25,byg,0],[-.88,byg,0],.075,'#cfd5e2')
  for(const [f,r,c] of [[-1.12,.15,'#1fb8c7'],[-1.0,.13,'#f4ead2'],[-.9,.115,'#1fb8c7']])Kg('post',f,byg,0,r,.06,r,c,false,0,0,PI/2)
  Kg('post',-.85,byg,0,.09,.05,.09,'#fff2d6',true,0,0,PI/2)
  ringg(.12,-.83,byg,0,'#ff4fa0',.014,true,20)
  gr.mesh(geoSph,new T.MeshStandardMaterial({color:'#7fe0ec',transparent:true,opacity:.4,roughness:.1,depthWrite:false}),-1.4,byg+.2,0,.17,.17,.17)
  TUg(Array.from({length:14},(_,j)=>[-1.4+.07*cos(j*1.2)*(.4+j*.03),byg+.12+.017*j,.09*sin(j*1.2)]),.014,'#ff4fa0',true,true)
  Kg('seed',-1.4,byg+.2,0,.06,.06,.06,'#ff9ad6',true)
  Mg([-1.52,byg-.07,.02],[-1.52,byg-.16,.05],.02,'#4a3a6a')                             // trigger
  Kg('box',-1.0,byg+.14,0,.04,.04,.03,'#1d1740')
  // --- the wave: a hot core, expanding shock rings, and a cone of motes behind the front at f = 1.3
  const by=1.004, fm=-.37, fr=1.9
  M([fm,by,0],[fr,by,0],.035,'#fff2d6',true)
  cone([fr,by,0],[fm,by,0],.58,glow('#ff5fa8',.1))                                  // base at the front, apex at the muzzle
  cone([fr,by,0],[fm,by,0],.36,glow('#ffb547',.12))
  const rings=[[-.1,.2,'#ffb547'],[.4,.32,'#ff4fa0'],[.9,.44,'#ffb547'],[1.4,.56,'#fff2d6']]
  for(const [f,R,c] of rings){ring(R,f,by,0,c,.012,true,30);mesh(geoDisc,glow(c,.07),f,by,0,R,R,1,0,PI/2,0)}
  mesh(geoDisc,glow('#fff2d6',.2),fr,by,0,.62,.62,1,0,PI/2,0)                        // the wave front plane
  ring(.62,fr,by,0,'#ffffff',.02,true,32)
  // motes: hundreds would be too many to read, so ~120 cubes in the cone, fewer and bigger further down the beam
  for(let i=0;i<120;i++){
   const f=-.3+2.1*rnd(i+1), cr=.07+.5*(f-fm)/2.27, rad=cr*Math.sqrt(rnd(i+2)), an=rnd(i+3)*2*PI
   const sz=(.02+.035*rnd(i+4))*(.7+.5*(f-fm)/2.3)
   K('box',f,by+rad*sin(an),rad*cos(an),sz,sz,sz,['#fff2d6','#ffb547','#ff4fa0','#9bd2ff'][i%4],true,rnd(i)*3,rnd(i+8)*3,0)
  }
  // the target: a voxel boulder 0.74 m across centred at f 1.78. Voxels before the front are shrunk, hot and blown outward;
  // voxels past it are still solid stone. A hint of the plinth stays under it.
  K('box',1.9,top+.06,0,.9,.1,.9,'#6a5a8a')
  const cx0=1.9,cy0=top+.42,vs=.12
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let c=-3;c<=3;c++){
   const d=Math.hypot(a,b*.9,c)
   if(d>3.1)continue
   const f=cx0+a*vs, u=cy0+b*vs, l=c*vs, seed=a*49+b*7+c+1000
   if(f>=fr+.04){K('box',f,u,l,vs*.96,vs*.96,vs*.96,(a+b+c)%2?'#7d6e9c':'#a897c4',false,0,.2*(b&1),0)}
   else{
    const k=(fr-f)/(fr-(cx0-3*vs)+.001)              // 0 at the front, 1 at the near edge
    const out=.02+.18*k*rnd(seed), sz=vs*(.8-.55*k)
    K('box',f-out*.8,u+(rnd(seed+1)-.5)*.2*k,l+(rnd(seed+2)-.5)*.2*k,sz,sz,sz,k<.5?'#ffb547':rnd(seed+3)<.5?'#ff4fa0':'#fff2d6',true,rnd(seed)*3,rnd(seed+5)*3,rnd(seed+9)*3)
   }
  }
  lamp('night2',-29.5,F2+1.5,50.6,'#ff4fa0',3,6);pool('night2',-28.6,F2+.02,50.2,1.5,'#ff4fa0',.22)
 }

 // =====================================================================================================================
 //  #380-381 PHASE CORE (the Fuzion badge #381 stays a reference; no wrench, no truck, no maker's name drawn). Level 0, G1 Relay Works,
 //  east end of the G1/W north wall run. The refinement is around the dial: a bezel and recess, a split rough/brushed cog, a lit
 //  amber seam that runs up the panel to a pair of glowing eyes, gold zigzag side trim, gold pointer triangles, screws and the roll arch.
 // =====================================================================================================================
 relayWorks()
 {
  const g=rig('toys40',-6.2,F0,80.1,{yaw:-PI/2})      // forward = south, left = east
  const {K,M,TU,mesh,plate}=g
  const BLK='#1e1d22', GOLD='#f0b429', AMB='#ffa31a', cy=1.25
  K('box',0,.2,0,1.0,.4,1.9,'#14131a');K('box',0,.41,0,1.04,.03,1.94,GOLD)
  K('box',.52,.08,0,.02,.03,1.9,AMB,true)
  K('box',0,1.12,0,.26,1.45,1.5,BLK)                                                   // panel slab u .4 .. 1.85
  for(const sd of [-1,1]){
   K('box',.04,1.2,sd*.88,.46,1.25,.26,'#26252b');K('box',.2,1.27,sd*.88,.06,.9,.2,BLK)   // shoulders
   // zigzag gold trim on the shoulders
   K('box',.28,1.45,sd*.88,.03,.34,.035,GOLD);K('box',.28,1.22,sd*.78,.03,.3,.035,GOLD,false,sd*.9)
   K('box',.28,.98,sd*.9,.03,.3,.035,GOLD,false,-sd*.9)
  }
  K('box',.14,cy,0,.06,1.0,1.0,'#2a292f')                                              // face plate
  // bezel, recess, the split cog
  M([.17,cy,0],[.2,cy,0],.5,'#111116');M([.2,cy,0],[.24,cy,0],.43,'#050507')
  K('half',.27,cy,0,.68,.34,.12,'#3d3c42',false,0,PI/2,PI/2)                          // half-disc seen on the viewer's left (dark, rough): flat edge on the seam
  K('half',.27,cy,0,.68,.34,.12,'#d3d6dc',false,0,PI/2,-PI/2)                         // half-disc on the viewer's right (brushed silver)
  for(let i=0;i<18;i++){const t=i*2*PI/18+.17, silver=cos(t)>0
   K('box',.28,cy+.355*sin(t),.355*cos(t),.13,.1,.12,silver?'#eef0f5':'#46454c',false,t-PI/2)}
  // the amber seam: an S through the dial, continuing as two lit channels up to the eyes and one down to the pointers
  TU([[.33,cy-.4,0],[.35,cy-.22,.06],[.35,cy-.05,-.06],[.35,cy+.12,.07],[.35,cy+.28,-.05],[.33,cy+.42,0]],.032,'#ffb21e',true,true)
  TU([[.31,cy-.4,0],[.33,cy-.22,.06],[.33,cy-.05,-.06],[.33,cy+.12,.07],[.33,cy+.28,-.05],[.31,cy+.42,0]],.052,'#c85a00',true,true)
  for(const sd of [-1,1]){K('box',.27,1.72,sd*.03,.03,.38,.025,AMB,true);K('box',.27,.62,sd*.03,.03,.1,.025,AMB,true)}
  // pointers and screws
  K('tri',.3,cy-.43,0,.17,.17,.04,GOLD,false,0,PI/2,PI);K('tri',.22,.66,0,.14,.1,.04,GOLD,false,0,PI/2,0)
  for(const [l,u] of [[-.46,.55],[.46,.55],[-.46,1.8],[.46,1.8]])K('post',.19,u,l,.04,.03,.04,'#4a4a52',false,0,0,PI/2)
  plate('pcplate',640,128,phasePlate,.19,.5,0,1.0,.16,PI/2)
  // roll arch and the eyes behind it
  TU([[-.03,1.82,-.62],[-.05,2.22,-.5],[-.08,2.5,0],[-.05,2.22,.5],[-.03,1.82,.62]],.065,'#26252b',false,true)
  for(const sd of [-1,1]){K('box',-.03,1.86,sd*.62,.2,.1,.14,GOLD);K('box',-.05,2.2,sd*.5,.17,.05,.15,GOLD,false,0,0,sd*.2)}
  for(const sd of [-1,1]){
   K('seed',.04,2.0,sd*.25,.06,.1,.17,AMB,true);K('seed',.07,2.0,sd*.25,.045,.06,.1,'#fff1c4',true)
   K('box',.08,2.2,sd*.27,.03,.05,.28,'#14131a',false,sd*.38)
  }
  pool('night0',-6.2,F0+.02,80.9,1.6,AMB,.22);lamp('night0',-6.2,F0+1.7,79.4,'#ffa31a',3,5)
 }

 // =====================================================================================================================
 //  #386 GLIDEPRINTS: the hoverboard, filed beside the hover scooter (Vehicles #21, Zoomkin) on the R3 hover gear stage. Level 0,
 //  3.2 m north of the stage centre, in front of the north wall. The art is a scooter (stem and bars) banking round a pale ring road;
 //  the stem version is already on the stage, so this is the stemless deck in the same livery: black carbon, orange edge lines, white
 //  nose lamp, two glowing blue hub rings, and the orange spike trail. Banked 22 degrees over a low plinth, in front of a drawn "print".
 // =====================================================================================================================
 {
  const g=rig('toys40',33.0,F0,68.1)
  const {K,M,mesh,plate,ring}=g
  K('box',0,.11,0,3.3,.22,1.6,'#1f2433');for(const sd of [-1,1]){K('box',0,.225,sd*.79,3.34,.03,.05,'#38c8ff',true);K('box',sd*1.645,.225,0,.05,.03,1.6,'#38c8ff',true)}
  plate('gpprint',512,256,gpArt,0,1.45,1.68,3.7,1.85,0)
  M([-1.7,0,1.62],[-1.7,2.4,1.62],.06,'#1f2433');M([1.7,0,1.62],[1.7,2.4,1.62],.06,'#1f2433')
  plate('gpplate',512,128,glidePlate,0,.12,-.82,1.5,.3,0)
  // the board: whole-assembly rig banked and pitched, hovering at u .92
  const b=rig('toys40',33.0,F0+.92,68.1,{yaw:.12,roll:.38,pitch:.07,s:1.0}), B=b.K
  B('box',0,0,0,1.5,.09,.46,'#17181f')
  B('box',.62,.0,.12,.4,.09,.3,'#17181f',false,0,.55,0);B('box',.62,0,-.12,.4,.09,.3,'#17181f',false,0,-.55,0)   // diamond nose
  B('box',-.74,.06,0,.34,.09,.44,'#17181f',false,0,0,.4)                                                   // kicked tail
  B('box',-.05,.055,0,.95,.02,.3,'#2b2d38');for(let i=0;i<7;i++)B('box',-.46+.15*i,.07,0,.02,.012,.3,'#3a3d4c')
  for(const sd of [-1,1]){B('box',0,.03,sd*.225,1.3,.025,.03,'#ff7a1a',true);B('box',.62,.03,sd*.15,.38,.025,.03,'#ff7a1a',true,0,sd*.55,0)}
  B('box',.9,.02,0,.1,.05,.16,'#ffffff',true)
  for(const f of [-.48,.5]){
   B('post',f,-.08,0,.2,.07,.2,'#101018');B('post',f,-.125,0,.16,.025,.16,'#38c8ff',true)
   b.ring(.24,f,-.15,0,'#38c8ff',.012,true,20);b.ring(.16,f,-.16,0,'#7fe0ff',.01,true,16)
  }
  for(let i=0;i<6;i++){const len=.42+.12*(i%3);B('spire',-.9-.5*len,.05+.03*(i%3),(i-2.5)*.07,.07,len,.07,['#ff6a3a','#ff8a2a','#ffb547'][i%3],true,0,0,PI/2+(i-2.5)*.08)}
  // glow rings projected on the plinth under each hub
  for(const f of [-.48,.5]){const [x,,z]=b.W(f,-.12,0);for(const R of [.28,.42])for(let i=0;i<24;i++){const a0=i*2*PI/24,a1=(i+1)*2*PI/24
   ctx.group('toys40');beam([x+R*cos(a0),F0+.255,z+R*sin(a0)],[x+R*cos(a1),F0+.255,z+R*sin(a1)],.012,'#38c8ff',true)}}
  pool('night0',33.0,F0+.24,68.0,1.6,'#38c8ff',.25);lamp('night0',33.0,F0+1.6,67.2,'#7fe0ff',3,5)
 }

 // =====================================================================================================================
 //  #400 TUGGLE, the telekinesis shopping toy (working name). Built from Astra's proof A6 (geometry reference only): a navy disc body
 //  with a ribbed lid ring and a lime clasp, two navy U-arms ending in fat ribbed orange rubber grips, an extended pull-back plunger
 //  (chrome rod, orange ribbed bellows, orange mushroom cap), lime lamps, a clear emitter on the face with a lime lift helix and a loose
 //  miniature carton floating in the curl of light. The old junk-removal emblem is only the starting point: its disc and orange arch
 //  survive as colour and form, nothing else. Level 2, A4 High Orchard, on its own plinth just east of the Updraft Sky Seeds table
 //  (#398), south of the toys3 Cloud Stack sample table. Demo pose: the disc faces the A4/W trail wall, plunger drawn back toward the aisle
 //  side, helix curling toward a carton 0.8 m out. The proposed shopping interaction is written up in applied/toys4.md.
 // =====================================================================================================================
 {
  const g=rig('toys42',33.0,F2,42.12)
  const {K,M,TU,mesh,plate,cone,ring}=g
  const top=.46, by=top+.38
  const NAVY='#1b2b57', NAVY2='#2a4180', ORANGE='#ff7a1a', LIME='#b6f23a'
  K('box',0,.23,0,.86,.46,1.36,'#16224a');K('box',0,.47,0,.9,.04,1.4,ORANGE);K('box',0,.03,0,.92,.06,1.42,'#0c1330')
  plate('tgfront',512,128,tuggleFront,0,.22,-.705,.84,.3,0)
  K('box',-.43,top+.58,0,.04,1.1,1.3,'#16224a')                                       // header board behind the toy, facing the aisle
  plate('tghead',640,420,tuggleHeader,-.405,top+.7,0,1.2,.79,PI/2)
  K('box',-.43,top+1.16,0,.06,.05,1.34,ORANGE)
  K('box',-.02,top+.1,0,.12,.2,.34,'#0c1330');K('box',.1,top+.1,0,.1,.2,.34,'#0c1330')   // cradle blocks
  // disc body: axis along f, radius .3, f -.08 .. .12, with a stepped lid ring and ribs
  M([-.08,by,0],[.12,by,0],.3,NAVY)
  M([-.1,by,0],[-.06,by,0],.33,NAVY2)
  for(let i=0;i<20;i++){const t=i*2*PI/20;K('box',-.09,by+.3*sin(t),.3*cos(t),.07,.05,.07,NAVY2,false,t-PI/2)}
  M([.11,by,0],[.14,by,0],.27,'#0e1a3c')
  K('box',.02,by+.31,0,.1,.06,.12,LIME);K('box',.02,by+.34,0,.06,.025,.06,'#6e8f1a')            // lime clasp on top
  for(const sd of [-1,1]){K('seed',.06,by+.02,sd*.26,.06,.06,.06,LIME,true);K('box',.12,by-.1,sd*.26,.012,.01,.1,'#35d6ff',true)}   // lamps, cyan strips
  // emitter: lit lime rings on the face, a clear chamber ring just in front
  ring(.2,.145,by,0,LIME,.018,true,28);ring(.13,.15,by,0,'#e0ff8a',.012,true,22)
  mesh(new T.CylinderGeometry(1,1,1,24,1,true),new T.MeshStandardMaterial({color:'#bfeaff',transparent:true,opacity:.22,roughness:.1,depthWrite:false,side:T.DoubleSide}),.2,by,0,.2,.12,.2,0,0,PI/2)
  // pull-back plunger, extended out of the back: chrome rod, orange bellows rings, mushroom cap
  M([-.34,by,0],[-.08,by,0],.04,'#cfd5e2')
  for(let i=0;i<5;i++)K('post',-.12-.032*i,by,0,.1-.006*i,.03,.1-.006*i,ORANGE,false,0,0,PI/2)
  K('flute',-.35,by,0,.15,.05,.15,ORANGE,false,0,0,-PI/2);K('post',-.38,by,0,.11,.04,.11,'#e06410',false,0,0,PI/2)
  // two navy U-arms with fat ribbed orange rubber grips, one each side
  for(const sd of [-1,1]){
   TU([[.0,by+.03,sd*.28],[.04,by+.05,sd*.45],[.1,by-.02,sd*.55],[.12,by-.16,sd*.55],[.08,by-.25,sd*.47],[.02,by-.2,sd*.34],[.0,by-.1,sd*.28]],.05,NAVY,false,true)
   for(let i=0;i<5;i++)K('round',.12,by-.01-.05*i,sd*.555,.11,.07,.11,ORANGE)
  }
  // the lift: a lime helix from the emitter to the carton, with a faint cone of light behind it
  const hel=(R0,R1,ph,r,col)=>{const pts=[];for(let i=0;i<=30;i++){const t=i/30,a=ph+t*3.1*2*PI,R=R0+(R1-R0)*t;pts.push([.16+.66*t,by+R*sin(a),R*cos(a)])};TU(pts,r,col,true,true)}
  hel(.16,.06,0,.014,LIME);hel(.12,.05,PI,.009,'#e0ff8a')
  cone([.16,by,0],[.9,by,0],.2,glow(LIME,.1))
  // loose miniature carton floating in the curl: cream gable box with a coral band and a violet swirl, tilted
  const cx=.84, ex=.35, ez=.45
  K('box',cx,by,0,.11,.15,.11,'#f6ecd2',false,ex,.3,ez);K('box',cx,by-.045,0,.114,.06,.114,'#ff7f6e',false,ex,.3,ez)
  K('tri',cx+.01,by+.1,0,.11,.05,.11,'#e6d8b8',false,ex,.3,ez)
  K('seed',cx-.058,by+.0,0,.018,.04,.04,'#9b5be0',false,ex,.3,ez)
  for(let i=0;i<6;i++)K('box',cx+(rnd(i+30)-.5)*.3,by+(rnd(i+44)-.5)*.3,(rnd(i+55)-.5)*.3,.02,.02,.02,i%2?'#ffffff':'#e0ff8a',true,rnd(i)*3,rnd(i+2)*3,0)
  pool('night2',33.0,F2+.02,42.1,1.4,LIME,.22);lamp('night2',33.3,F2+1.4,42.1,'#d8ff6a',2.5,4)
 }
}

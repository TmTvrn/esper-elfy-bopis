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
       gold='#ffba0d',lemon='#ffec7a',lime='#bbfa33',mint='#22dfdf',ice='#bdfffa',red='#ff5040',lilac='#b99bff',
       snow='#fff6db',amber='#ff7e1a',emerald='#49d668',cobalt='#2e44b5'
 // Opaque enamel. Share vertices across each facet and bake the overhead
 // highlights, purple undersides and the lift from the glowing magnets.
 const pos=[],rgb=[],idx=[],paint=new Map()
 const gPos=[],gRgb=[],gIdx=[]
 const sPos=[],sRgb=[],sIdx=[]
 const getCol=c=>{if(!paint.has(c))paint.set(c,new T.Color(c));return paint.get(c)}
 const tint=(c,k=1)=>{
  const {r,g,b}=getCol(c)
  return [r*k,g*k,b*(.18+.82*k)+.026*Math.max(0,1-k)]
 }
 const gTint=(c,k=1)=>{const {r,g,b}=getCol(c);return [r*k,g*k,b*k]}
 function pushPoly(P,R,I,points,col,shade,tf){
  const o=P.length/3
  points.forEach(([x,y,z],i)=>{
   P.push(x,y,-z)
   R.push(...tf(col,Array.isArray(shade)?shade[i]:shade))
   if(i>1)I.push(o,o+i-1,o+i)
  })
 }
 const face=(points,col,shade=1)=>pushPoly(pos,rgb,idx,points,col,shade,tint)
 const gFace=(points,col,shade=1)=>pushPoly(gPos,gRgb,gIdx,points,col,shade,gTint)
 const sFace=(points,col,shade=1)=>pushPoly(sPos,sRgb,sIdx,points,col,shade,gTint)
 // Soft additive volumetric cone fading smoothly to black at base.
 function gCone(ax,ay,az,rTop,bx,by,bz,rBot,col,segs=12,topK=.85){
  for(let i=0;i<segs;i++){
   const a0=2*PI*i/segs,a1=2*PI*(i+1)/segs
   const p0=[ax+rTop*cos(a0),ay,az+rTop*sin(a0)],p1=[ax+rTop*cos(a1),ay,az+rTop*sin(a1)]
   const q0=[bx+rBot*cos(a0),by,bz+rBot*sin(a0)],q1=[bx+rBot*cos(a1),by,bz+rBot*sin(a1)]
   gFace([p0,p1,q1,q0],col,[topK,topK,0,0])
  }
 }
 // Soft radial additive glow burst facing south (along Z) or flat on Y.
 function gBurst(cx,cy,cz,rx,ry,col,k=.9,flat=false,n=12){
  for(let i=0;i<n;i++){
   const a0=2*PI*i/n,a1=2*PI*(i+1)/n
   const p1=flat?[cx+rx*cos(a0),cy,cz+ry*sin(a0)]:[cx+rx*cos(a0),cy+ry*sin(a0),cz]
   const p2=flat?[cx+rx*cos(a1),cy,cz+ry*sin(a1)]:[cx+rx*cos(a1),cy+ry*sin(a1),cz]
   gFace([[cx,cy,cz],p1,p2],col,[k,0,0])
  }
 }
 // Multi-step soft floor contact shadow (3 staggered layers -> penumbra).
 function aoRect(x,z,w,d,pad=.42){
  for(let l=0;l<3;l++){
   const e=pad*(l/2),u=w/2+e,v=d/2+e,y=F0+.003+l*.0012
   sFace([[x-u,y,z-v],[x+u,y,z-v],[x+u,y,z+v],[x-u,y,z+v]],ink,.9)
  }
 }
 function aoDisc(x,y,z,r,aspect=1,n=12){
  for(let l=0;l<2;l++){
   const rad=r*(1+l*.36),yy=y+l*.001
   sFace(Array.from({length:n},(_,i)=>[x+rad*cos(2*PI*i/n),yy,z+rad*aspect*sin(2*PI*i/n)]),ink,.9)
  }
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
 // Vertical cylinder (paint pots, spray cans, skylight coffers, beacons).
 function cylY(x,y,z,r,h,c,n=10){
  const top=[],bot=[]
  for(let i=0;i<n;i++){const a=2*PI*i/n;top.push([x+r*cos(a),y+h/2,z+r*sin(a)]);bot.push([x+r*cos(a),y-h/2,z+r*sin(a)])}
  face(top,c,1.1);face(bot,c,.55)
  for(let i=0;i<n;i++){
   const j=(i+1)%n,q=.66+.36*cos(2*PI*i/n-.65)
   face([bot[i],bot[j],top[j],top[i]],c,q)
  }
 }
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
  cyl(x,y,z,r,.135,ink,n);cyl(x,y,z-.082,r*.80,.056,c,n)
  cyl(x,y,z-.118,r*.45,.028,plum,6);cyl(x,y,z-.138,r*.27,.02,ice,6)
 }
 // Sculpted hydraulic joint collar with stepped flange & perimeter rivets.
 function collar(x,y,z,r,c,accent){
  cyl(x,y,z,r*1.16,.15,ink,12)
  cyl(x,y,z-.085,r*.96,.065,c,12)
  cyl(x,y,z-.124,r*.72,.042,accent,10)
  cyl(x,y,z-.152,r*.38,.026,navy,8)
  cyl(x,y,z-.170,r*.20,.02,snow,6)
  for(let i=0;i<6;i++){
   const a=2*PI*i/6+.26
   cyl(x+r*.84*cos(a),y+r*.84*sin(a),z-.126,.022,.024,snow,6)
  }
 }
 // Extruded toothed mechanical gear facing south.
 function gear3d(x,y,z,rOut,rIn,teeth,d,col,rimCol=amber){
  cyl(x,y,z,rIn,d,col,14)
  cyl(x,y,z-d*.52,rIn*.72,d*.32,rimCol,12)
  for(let i=0;i<teeth;i++){
   const a=2*PI*i/teeth
   strut([x+rIn*.82*cos(a),y+rIn*.82*sin(a),z],[x+rOut*cos(a),y+rOut*sin(a),z],(rOut-rIn)*1.08,d*.92,col)
  }
 }
 // Snap-fit plastic model-kit sprue frame (rectangular runner + molded parts).
 function sprue(x,y,z,w,h,col,east=true){
  const t=.018,d=.016
  if(east){
   box(x,y+h/2,z,d,t,w,col);box(x,y-h/2,z,d,t,w,col)
   box(x,y,z-w/2,d,h,t,col);box(x,y,z+w/2,d,h,t,col)
   box(x,y,z,d,t*.85,w,col);box(x,y,z,d,h,t*.85,col)
   for(const dz of [-.26,.26])for(const dy of [-.24,.24])box(x+.006,y+h*dy,z+w*dz,d*1.3,h*.24,w*.24,col)
  }else{
   box(x,y+h/2,z,w,t,d,col);box(x,y-h/2,z,w,t,d,col)
   box(x-w/2,y,z,t,h,d,col);box(x+w/2,y,z,t,h,d,col)
   box(x,y,z,w,t*.85,d,col);box(x,y,z,t*.85,h,d,col)
   for(const dx of [-.26,.26])for(const dy of [-.24,.24])cyl(x+w*dx,y+h*dy,z-.006,Math.min(w,h)*.14,d*1.3,col,6)
  }
 }
 // Miniature paint pot / spray can on shelf or workbench.
 function paintPot(x,y,z,r,h,bodyCol,capCol){
  cylY(x,y+h*.42,z,r,h*.84,bodyCol,8)
  cylY(x,y+h*.88,z,r*.78,h*.14,snow,8)
  cylY(x,y+h*.98,z,r*.88,h*.14,capCol,8)
 }

 // ==========================================================================
 // 1. SUSPENDED HERO BUILDER, RIVETED GANTRY, HYDRAULIC ARMS & SPLIT ROVER
 // ==========================================================================
 // Cross-gantry crane bridge with glowing amber rail strip & hoist rings.
 box(-12,5.15,74.92,9.8,.22,.36,cobalt)
 box(-12,5.025,74.82,9.7,.052,.11,amber)
 box(-12,5.012,74.76,9.6,.024,.04,lemon)
 for(const hx of [-15.4,-14.3,-9.7,-8.6]){
  box(hx,5.06,74.74,.20,.16,.18,navy)
  cyl(hx,4.91,74.74,.085,.045,gold,10)
  cyl(hx,4.91,74.71,.045,.052,ink,8)
 }
 // Expressive builder visor cowl, glowing angled cyan eyes & magenta under-glow.
 casework(-12,4.55,74.38,1.66,.56,.16,navy,.22)
 box(-12,4.55,74.32,1.52,.44,.07,ink)
 for(const s of [-1,1]){
  // Riveted visor corner bolts & fiery coral-gold shoulder cheeks
  cyl(-12+s*.74,4.73,74.29,.036,.03,gold,6)
  cyl(-12+s*.74,4.37,74.29,.036,.03,gold,6)
  // Angled glowing cyan eyes with fierce brow cut
  face([[-12+s*.13,4.45,74.25],[-12+s*.54,4.47,74.25],[-12+s*.51,4.66,74.25],[-12+s*.16,4.59,74.25]],mint,1.2)
  face([[-12+s*.21,4.49,74.23],[-12+s*.42,4.50,74.23],[-12+s*.40,4.60,74.23],[-12+s*.23,4.56,74.23]],ice,1.25)
  strut([-12+s*.12,4.61,74.23],[-12+s*.56,4.69,74.23],.065,.04,ink)
  gBurst(-12+s*.34,4.55,74.18,.34,.22,mint,.55)
  // Layered chest cheek plates with diagonal gold hazard vents
  casework(-12+s*.92,4.16,74.40,.52,.52,.18,snow,.24)
  box(-12+s*.52,3.80,74.66,.52,.055,.18,s<0?mint:pink)
 }
 // Bright magenta under-chassis thruster bar + soft pink bounce onto rover
 box(-12,3.77,74.68,1.44,.065,.24,pink)
 box(-12,3.745,74.66,1.18,.028,.16,rose)
 gBurst(-12,3.70,74.65,.95,.35,pink,.45,true)
 // Enhance the existing chest cog (-11.47, 3.87, 74.02) into a sculpted 10-tooth hero emblem.
 gear3d(-11.47,3.87,73.95,.44,.30,10,.11,gold,amber)
 cyl(-11.47,3.87,73.88,.21,.05,ink,12)
 cyl(-11.47,3.87,73.85,.13,.04,lemon,10)
 for(let i=0;i<6;i++){
  const a=2*PI*i/6
  cyl(-11.47+.24*cos(a),3.87+.24*sin(a),73.88,.028,.03,snow,6)
 }

 // Twin tracks with riveted twin-wheel bogies, coiled umbilicals & articulated hydraulic arms.
 for(const s of [-1,1]){
  const x=-12+s*1.58
  box(x,5.176,76.04,.28,.20,8.6,navy)
  box(x,5.066,76.04,.072,.036,8.6,amber)
  box(x,5.048,76.04,.032,.018,8.6,lemon)
  // Riveted hoist carriage housing & twin flanged roller wheels
  casework(x,4.96,74.95,.98,.26,.58,blue,.22)
  box(x,4.96,74.65,.88,.06,.04,azure)
  for(const j of [-1,1]){
   pivot(x+.27*j,5.03,74.64,.185,gold)
   cyl(x+.27*j,5.03,74.54,.19,.03,ink,12)
   cyl(x+.27*j,5.03,74.51,.14,.032,gold,12)
   cyl(x+.27*j,5.03,74.48,.065,.028,snow,8)
   // Riveted hoist rings along track ahead/behind carriage
   box(x,5.05,74.95+j*1.65,.20,.14,.22,blue)
   cyl(x,4.90,74.95+j*1.65,.085,.042,gold,10)
   cyl(x,4.90,74.92+j*1.65,.046,.048,ink,8)
  }
  // Red armored shoulder pod with gold hazard chevrons & chrome hydraulic neck collar
  casework(x,4.365,74.78,1.28,.68,.80,red,.26)
  box(x,4.69,74.78,1.08,.07,.68,amber)
  for(let k=0;k<2;k++)strut([x-.27+k*.27,4.33,74.36],[x-.04+k*.27,4.61,74.36],.14,.035,gold)
  box(x,4.07,74.35,1.08,.09,.07,navy)
  for(const j of [-1,1])cyl(x+j*.46,4.07,74.30,.028,.024,snow,6)
  // Coiled yellow power umbilical curving from ceiling down to shoulder drum
  const coil=[]
  for(let i=0;i<=26;i++){
   const t=i/26,ang=i*1.65
   const bx=x+s*(.85+1.15*t),by=4.12+1.06*t-.42*sin(PI*t),bz=74.45+.55*t
   coil.push([bx+.075*cos(ang),by+.075*sin(ang),bz+.055*cos(ang)])
  }
  path(coil,.055,.055,gold)
  // Oversized rotary shoulder drum with radial spokes & perimeter rivets
  const px=-12+2.14*s
  cyl(px,3.98,74.24,.38,.18,ink,16)
  cyl(px,3.98,74.14,.32,.075,gold,16)
  cyl(px,3.98,74.09,.24,.04,amber,14)
  cyl(px,3.98,74.06,.11,.036,lemon,8)
  for(let k=0;k<3;k++){
   const a=k*2*PI/3+.35*s
   strut([px,3.98,74.06],[px+.26*cos(a),3.98+.26*sin(a),74.06],.028,.022,snow)
  }
  for(let k=0;k<8;k++){
   const a=k*2*PI/8
   cyl(px+.345*cos(a),3.98+.345*sin(a),74.14,.024,.026,snow,6)
  }
  // Hydraulic bicep + side actuator piston (ink barrel + chrome rod)
  const elbow=[px+.38*s,3.72,74.66],wrist=[-12.72+1.94*s,3.40,75.76]
  strut([px,3.90,74.46],elbow,.37,.32,cobalt)
  const pA=[px+.08*s,4.16,74.38],pMid=add(pA,add(elbow,pA,-1),.58),pB=[elbow[0]-.04*s,elbow[1]+.24,elbow[2]-.12]
  strut(pA,pMid,.085,.085,ink);strut(pMid,pB,.048,.048,ice)
  // Triangulated yellow lifting truss forearm with X-bracing & forearm hydraulic ram
  const A=add(elbow,[-.11*s,.195,-.185]),B=add(elbow,[.11*s,-.195,.185])
  const C=add(wrist,[-.095*s,.145,-.155]),D=add(wrist,[.095*s,-.145,.155])
  for(const [a,b] of [[A,B],[A,C],[B,D],[C,D],[A,D],[B,C]])strut(a,b,.108,.112,gold)
  for(const [a,b] of [[A,C],[B,D]])strut(add(a,[0,.028,-.062]),add(b,[0,.028,-.062]),.032,.016,lemon)
  // Forearm hydraulic piston cylinder flanking the truss
  const rA=add(A,[.14*s,.08,-.04]),rB=add(C,[.10*s,.06,-.04]),rM=add(rA,add(rB,rA,-1),.55)
  strut(rA,rM,.082,.082,navy);strut(rM,rB,.046,.046,snow)
  // Stepped hydraulic joint collars at elbow and wrist
  collar(...elbow,.215,gold,s<0?azure:pink)
  collar(...wrist,.185,gold,s<0?mint:rose)
  // Ribbed flexible pink hydraulic conduit hose with gold & navy rings
  const hose=[]
  for(let i=0;i<=13;i++){
   const t=i/13,w=sin(t*PI)
   hose.push([px+s*(.22+.72*w)+t*(wrist[0]-px-.22*s),4.10-.70*t-.22*w,74.46+1.30*t])
  }
  path(hose,.062,.060,pink)
  for(let i=1;i<hose.length;i+=2)strut(hose[i],add(hose[i],add(hose[i-1],hose[i],-1),.42),.088,.088,i%4===1?gold:ink)
  // Stage-sized open U-clamp magnetic grippers with glowing tool tips
  const k=s<0?blue:pink,X=a=>-12.72+a*s,rz=75.86
  strut(wrist,[X(1.74),3.18,rz],.26,.28,plum)
  casework(X(1.69),3.16,rz,.29,.74,.44,k,.38)
  box(X(1.84),3.16,rz,.045,.42,.26,s<0?mint:lemon)
  for(const j of [-1,1]){
   const y=3.16+j*.262
   casework(X(1.44),y,rz,.56,.22,.43,k,.34)
   box(X(1.16),y,rz,.13,.195,.41,amber)
   box(X(1.09),y,rz,.05,.168,.38,lemon)
   box(X(1.06),y,rz,.02,.13,.34,snow)
   gBurst(X(1.05),y,rz-.20,.26,.22,lemon,.55)
  }
  // Stage-sized controller-shaped split rover halves (strictly over G1/I!)
  casework(X(.59),3.16,rz,1.02,.59,.52,k,.42)
  casework(X(.61),2.96,rz,.98,.23,.53,s<0?navy:'#9f1d5e',.42)
  // Roof highlight ridge & twin glowing headlamps
  box(X(.52),3.465,rz,.44,.048,.34,s<0?azure:rose)
  box(X(1.10),3.21,rz-.12,.04,.09,.12,lemon)
  box(X(1.10),3.21,rz+.12,.04,.09,.12,lemon)
  for(const j of [-1,1]){
   const z=rz+j*.285
   if(s<0){
    // Oversized lime D-pad in dark recess bezel
    box(X(.48),3.18,z-j*.018,.40,.14,.05,ink)
    box(X(.48),3.18,z-j*.018,.14,.36,.05,ink)
    box(X(.48),3.18,z,.36,.108,.075,lime)
    box(X(.48),3.18,z,.118,.33,.078,lime)
    box(X(.48),3.18,z+j*.042,.08,.08,.018,lemon)
   }else{
    // Oversized gold ABXY dome buttons in dark socket rings
    for(let n=0;n<4;n++){
     const bx=X(.47+.142*cos(n*PI/2)),by=3.18+.142*sin(n*PI/2)
     cyl(bx,by,z-j*.01,.086,.048,ink,10)
     cyl(bx,by,z+j*.012,.070,.076,gold,10)
     cyl(bx,by,z+j*.052,.042,.02,lemon,8)
    }
   }
   // Chunky treaded off-road rover wheels (8 outer tread lugs + gold hub)
   const wx=X(.86),wy=2.94
   cyl(wx,wy,z,.245,.135,ink,14)
   for(let t=0;t<8;t++){
    const a=2*PI*t/8
    strut([wx+.21*cos(a),wy+.21*sin(a),z],[wx+.265*cos(a),wy+.265*sin(a),z],.078,.13,ink)
   }
   cyl(wx,wy,z+j*.074,.175,.032,plum,12)
   cyl(wx,wy,z+j*.102,.12,.04,gold,10)
   cyl(wx,wy,z+j*.128,.055,.02,lemon,6)
   // Interlocking magnetic snap-core dovetail teeth at center seam
   box(X(.11),3.16+j*.12,rz,.09,.12,.44,amber)
   box(X(.038),3.16+j*.12,rz,.065,.072,.35,lemon)
  }
 }
 // Blazing magnetic snap-core seam & comic spark bursts above & below!
 box(-12.72,3.16,75.60,.028,.44,.07,snow)
 box(-12.72,3.16,75.64,.065,.38,.05,lemon)
 gBurst(-12.72,3.16,75.56,.58,.52,lemon,.78)
 gBurst(-12.72,3.16,75.54,.30,.30,snow,.92)
 for(let i=-2;i<=2;i++){
  const x=-12.72+i*.065,s=i*.105
  face([[x-.018,3.53,75.62],[x+.018,3.53,75.62],[x+s+.045,3.77-.04*Math.abs(i),75.62],[x+s-.045,3.77-.04*Math.abs(i),75.62]],i===0?snow:lemon)
 }
 for(let i=-1;i<=1;i++){
  const x=-12.72+i*.075
  face([[x-.016,2.80,75.62],[x+.016,2.80,75.62],[x+i*.07+.03,2.67,75.62],[x+i*.07-.03,2.67,75.62]],lemon)
 }

 // ==========================================================================
 // 2. OVERHEAD INDUSTRIAL SKYLIGHTS, CEILING RIBS & POWER DROPS
 // ==========================================================================
 const rib='#3542aa'
 for(const z of [72.62,78.85,80.76]){
  box(-12,5.19,z,15.57,.198,.265,rib)
  for(const s of [-1,1]){
   const x=-12+s*6.9
   strut([x-s*1.26,5.188,z],[x+s*.68,4.47,z],.186,.225,blue)
  }
 }
 // Six prominent recessed circular industrial skylight bays right in view!
 for(const [lx,lz,rad] of [[-16.2,73.1,.60],[-12.0,72.9,.64],[-8.4,73.2,.58],[-16.4,78.5,.58],[-12.0,78.7,.62],[-7.5,78.6,.56]]){
  cylY(lx,5.20,lz,rad,.14,ink,14)
  cylY(lx,5.14,lz,rad*.82,.06,navy,14)
  disc(lx,5.105,lz,rad*.72,gold,1,14)
  disc(lx,5.098,lz,rad*.54,amber,1,14)
  disc(lx,5.090,lz,rad*.35,snow,1,12)
  for(let i=0;i<4;i++){
   const a=i*PI/2+.4
   cylY(lx+rad*.89*cos(a),5.125,lz+rad*.89*sin(a),.032,.03,gold,6)
  }
  gBurst(lx,5.07,lz,rad*1.45,rad*1.45,amber,.52,true)
  gCone(lx,5.06,lz,rad*.56,lx,2.45,lz,rad*2.25,gold,12,.34)
 }
 // Overhead sweeping power drop cables
 for(const s of [-1,1]){
  const lead=[]
  for(let i=0;i<=12;i++){
   const t=i/12
   lead.push([-12+s*(2.64+4.84*t),5.1-.554*sin(PI*t),74.53+.77*sin(PI*t)])
  }
  path(lead,.076,.072,ink)
  path(lead.map(([x,y,z])=>[x,y-.052,z-.06]),.038,.036,s<0?mint:pink)
  for(const i of [2,6,10])box(...lead[i],.135,.185,.235,gold)
 }
 // West wall overhead monorail with hanging striped chassis shells
 box(-19.51,4.24,76,.26,.22,10.55,navy)
 box(-19.37,4.235,76,.032,.052,10.545,mint)
 for(let i=0;i<9;i++){
  const z=71.57+i*1.103
  box(-19.51,4.081,z,.275,.15,.16,gold)
  box(-19.51,3.907,z,.042,.244,.044,lilac)
  box(-19.51,3.788,z+.061,.045,.042,.16,lilac)
  if(i===2||i===7)continue
  const c=i%2?pink:blue
  box(-19.51,3.608,z,.37,.28,.64,c)
  for(const j of [-1,1]){
   box(-19.51,3.49,z+.286*j,.38,.18,.15,c)
   strut([-19.31,3.54,z+j*.095-.06],[-19.31,3.70,z+j*.095+.06],.065,.048,gold)
  }
  box(-19.31,3.62,z,.024,.065,.14,lemon)
 }

 // ==========================================================================
 // 3. REAR ASSEMBLY CONVEYOR, TOOL RACK, CHUTE & GAME NIGHT DEPTH PORTAL
 // ==========================================================================
 // Keep G1/W's two built mecha samples (-15.6, -8.4), center mark (-12.0) & PHASE CORE (-6.2, 80.1) clear!
 box(-12,3.427,81.343,10.2,.18,.28,navy)
 box(-12,3.385,81.185,10.0,.042,.05,amber)
 box(-12,3.368,81.175,9.9,.018,.025,lemon)
 const line=[-14.41,-13.42,-10.65,-9.61]
 for(const x of [-13.91,-10.13]){
  box(x,2.22,81.284,2.60,.085,.47,plum)
  for(const j of [-1,1]){
   box(x,2.26,81.284+.202*j,2.56,.052,.052,amber)
   const u=x+1.184*j
   path([[u,2.267,81.12],[u,2.87,81.12],[u-.2*j,3.213,81.35],[u-.2*j,3.382,81.35]],.14,.17,blue)
   for(let n=0;n<3;n++)box(u,2.58+n*.118,81.025,.145,.052,.038,gold)
  }
  for(let i=0;i<11;i++)cyl(x-1.148+.23*i,2.219,81.04,.060,.055,i%2?gold:amber,6)
 }
 line.forEach((x,i)=>{
  box(x,2.411,81.276,.66,.126,.295,plum)
  for(const s of [-1,1]){
   cyl(x+s*.221,2.365,81.123,.10,.082,ink,10)
   cyl(x+s*.221,2.365,81.072,.058,.026,gold,6)
  }
  if(i>0)casework(x,2.532,81.275,.545,.22,.275,i===1?mint:pink,.46)
  if(i>=2){
   box(x,2.555,81.122,.34,.108,.042,ink)
   for(const j of [-1,1])box(x+.086*j,2.555,81.095,.050,.064,.025,ice)
  }
  if(i===1){
   // Articulated yellow inspection magnifying lens over belt
   strut([x-.24,3.412,81.31],[x-.113,2.95,81.23],.068,.08,gold)
   pivot(x-.064,2.869,81.17,.165,mint)
   cyl(x-.064,2.869,81.13,.11,.025,ice,10)
   gBurst(x-.064,2.869,81.11,.22,.22,ice,.45)
  }
  if(i===3){
   // Mini overhead assembly claw lowering a rover into a golden kit carton
   box(x,2.382,81.081,.71,.215,.088,gold)
   box(x,3.228,81.275,.145,.29,.15,lilac)
   for(const s of [-1,1]){
    path([[x,3.103,81.275],[x+s*.35,2.922,81.267],[x+s*.294,2.623,81.273]],.082,.09,gold)
    pivot(x+.35*s,2.918,81.232,.088,red)
    strut([x+s*.317,2.471,81.08],[x+s*.472,2.614,81.08],.056,.068,lemon)
   }
  }
 })
 // Neat rear pegboard tool & paint-pot rack east of the -8.4 sample, safely behind/above PHASE CORE!
 box(-7.32,2.78,81.48,.96,.84,.08,navy)
 box(-7.32,2.40,81.36,.96,.05,.24,blue)
 for(let i=0;i<5;i++){
  const tx=-7.68+i*.18
  box(tx,2.90,81.40,.032,.30,.032,ice)
  box(tx,3.04,81.40,.065,.14,.065,[gold,pink,mint,red,lime][i])
  paintPot(tx,2.425,81.34,.045,.13,[mint,pink,gold,azure,red][i],[snow,gold,ink,lemon,snow][i])
 }
 // Inclined overhead blue/orange delivery chute on far-right north wall (y 2.65..3.55, z 81.44, clear of PHASE CORE!)
 strut([-6.55,2.68,81.44],[-5.15,3.48,81.44],.12,.38,blue)
 strut([-6.55,2.76,81.32],[-5.15,3.56,81.32],.05,.06,amber)
 for(let k=0;k<2;k++){
  const cx=-6.18+k*.62,cy=2.98+k*.35
  casework(cx,cy,81.38,.36,.24,.26,k?gold:pink,.22)
  box(cx,cy+.03,81.24,.24,.10,.03,navy)
 }
 // Mid-distance Game Night depth portal arch & warm purple/gold transition glow (x = -4.15, y >= 4.52!)
 box(-4.15,4.90,76.8,.28,.64,9.6,'#4b2373')
 box(-4.30,4.60,76.8,.05,.09,9.5,gold)
 box(-4.30,5.16,76.8,.05,.07,9.5,'#e070d4')
 for(let i=0;i<6;i++){
  const gz=72.6+i*1.65
  face([[-4.31,4.73,gz],[-4.31,4.88,gz+.15],[-4.31,5.03,gz],[-4.31,4.88,gz-.15]],i%2?gold:'#e070d4',1.15)
 }
 gCone(-4.4,4.55,78.8,.45,-4.4,2.1,78.8,1.85,'#d880c8',10,.26)
 gBurst(-5.2,4.15,81.1,1.6,.85,'#d880c8',.28)

 // ==========================================================================
 // 4. LEFT SIDE KIT BENCHES: BESPOKE MINI ROBOTS, SPRUE FRAMES & PAINT POTS
 // ==========================================================================
 for(let i=0;i<3;i++){
  const z=73.1+i*2.785
  box(-19.805,2.196,z,.137,1.977,2.538,plum)
  box(-19.64,1.544,z,.46,.125,2.577,azure)
  box(-19.41,1.544,z,.03,.05,2.58,gold)
  box(-19.693,1.277,z-.575,.235,.414,.995,red)
  for(let j=-1;j<=1;j++)box(-19.56,1.28+.121*j,z-.575,.041,.029,.535,snow)
  for(const h of [2.172,2.868])box(-19.71,h,z,.123,.063,2.4,rib)
  if(i===0){
   // Bay 0 south half: Framed Exploded-Robot Blueprint Schematic (fits cleanly between y 2.17..2.87)
   box(-19.72,2.52,z-.56,.06,.64,1.16,red)
   box(-19.69,2.52,z-.56,.04,.58,1.10,navy)
   sprue(-19.66,2.52,z+.38,.40,.42,lime,true)
   sprue(-19.66,2.52,z+.88,.40,.42,gold,true)
  }else{
   // Bays 1-2: Screwdriver rack + colorful snap-fit sprue frames on upper pegboard!
   for(let j=0;j<5;j++){
    const u=z-1.02+.18*j
    box(-19.617,2.495,u,.053,.44,.054,azure)
    box(-19.617,2.62,u,.098,.23,.11,[pink,gold,mint,red,lime][(i+j)%5])
   }
   sprue(-19.66,2.52,z+.32,.44,.42,[lime,pink,mint][i],true)
   sprue(-19.66,2.52,z+.86,.44,.42,[gold,azure,rose][i],true)
  }
  // Paint pots & spray cans lined cleanly along middle shelf & bench front
  for(let p=0;p<6;p++){
   const pz=z-1.02+p*.185
   paintPot(-19.58,2.205,pz,.048,.18,[mint,pink,gold,red,lilac,azure][(i+p)%6],[snow,ink,gold,snow,lemon,ink][p])
  }
  for(let p=0;p<4;p++){
   const pz=z-.96+p*.19
   paintPot(-19.53,1.608,pz,.055,.15,[gold,pink,mint,blue][(i+p)%4],[ink,snow,gold,lemon][p])
  }
  // Bespoke miniature model-kit robot perched on each workbench!
  const rz=z+.58
  cylY(-19.50,1.622,rz,.24,.032,ink,10)
  if(i===0){
   // Bench 1: Cobalt & gold bipedal Striker-Mini on swivel turntable
   for(const s of [-1,1]){
    box(-19.49,1.72,rz+s*.09,.10,.16,.075,navy)
    box(-19.47,1.66,rz+s*.09,.14,.05,.085,gold)
    box(-19.48,1.90,rz+s*.19,.08,.18,.075,gold)
   }
   box(-19.49,1.90,rz,.18,.22,.24,blue)
   box(-19.39,1.90,rz,.03,.10,.14,gold)
   box(-19.49,2.08,rz,.16,.14,.18,azure)
   box(-19.40,2.09,rz,.03,.06,.14,ink)
   box(-19.38,2.09,rz,.02,.035,.10,mint)
  }else if(i===1){
   // Bench 2: Pink & mint mini rover chassis under articulated caliper/magnifier
   box(-19.50,1.72,rz,.26,.12,.38,pink)
   box(-19.50,1.81,rz,.20,.09,.22,mint)
   box(-19.39,1.81,rz,.03,.05,.14,ink)
   for(const s of [-1,1])for(const k of [-1,1])cylY(-19.50+k*.13,1.68,rz+s*.13,.065,.06,ink,8)
   path([[-19.64,1.61,rz-.24],[-19.55,1.96,rz-.30],[-19.44,2.08,rz-.06]],.04,.04,gold)
   cylY(-19.43,2.06,rz-.04,.11,.025,ice,10)
  }else{
   // Bench 3: Gold & lilac quad-walker mini beside spare sprue frame
   for(const s of [-1,1])for(const k of [-1,1])strut([-19.50,1.84,rz],[-19.50+k*.14,1.64,rz+s*.16],.038,.038,ink)
   box(-19.50,1.90,rz,.22,.18,.26,gold)
   box(-19.38,1.91,rz,.03,.10,.18,ink)
   box(-19.36,1.91,rz,.02,.05,.11,lemon)
   sprue(-19.55,1.78,rz-.34,.26,.28,pink,true)
  }
  // Articulated yellow bench lamp + glowing bulb + warm task-lamp light cone
  strut([-19.731,3.052,z],[-19.254,3.238,z],.068,.081,lilac)
  box(-19.26,3.19,z,.35,.115,.88,gold)
  box(-19.26,3.118,z,.28,.036,.74,snow)
  gCone(-19.26,3.10,z,.26,-19.38,1.62,z,.95,gold,10,.36)
 }

 // ==========================================================================
 // 5. MIDGROUND ISLAND (G1/I): PLAYSCAPE DIORAMA, MINI ROBOTS & SHELF GLOW
 // ==========================================================================
 box(-12,1.65,76,5.998,.067,.893,plum)
 box(-12,1.689,76,5.955,.022,.858,'#6650c7')
 for(const s of [-1,1]){
  box(-12+s*1.49,1.65,75.558,2.895,.038,.018,s<0?rose:mint)
  box(-12+s*1.49,1.65,76.442,2.895,.038,.018,s<0?rose:mint)
  box(-12+s*2.959,.888,76,.068,1.464,.866,navy)
  box(-12+s*2.998,1.22,76,.025,.08,.85,s<0?pink:mint)
 }
 for(const y of [.245,1.041]){
  box(-12,y,75.574,5.87,.061,.042,plum)
  box(-12,y-.032,75.556,5.82,.016,.012,y<.5?mint:rose)
 }
 box(-10.83,1.347,75.572,3.507,.038,.033,plum)
 box(-10.83,1.325,75.556,3.48,.014,.012,mint)
 box(-12,.882,76.34,5.892,1.404,.13,navy)
 for(let i=0;i<15;i++)box(-14.79+.4*i,.892,76.412,.326,1.195,.021,[blue,plum,rib][i%3])
 // Vibrant sculpted diorama turf & glowing cyan river channel on island top!
 const ground=1.704
 for(const [tx,tz,tw,td,tc] of [[-14.1,76.02,1.6,.72,emerald],[-12.8,76.12,1.3,.56,'#6be35b'],[-11.2,76.02,1.7,.74,emerald],[-9.65,76.00,1.25,.70,'#6be35b']]){
  box(tx,ground+.009,tz,tw,.018,td,tc)
 }
 // Glowing cyan river winding beneath the ramp
 box(-12.25,ground+.013,75.94,.72,.014,.74,mint)
 box(-12.25,ground+.021,75.94,.42,.008,.72,ice)
 for(let i=0;i<12;i++)disc(-14.817+.511*i,ground+.022,75.66,.058,i%2?lilac:ink,.79,6)
 // Pink drawbridge castle, tooth battlements & movable ramp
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
 // Radiant pink energy beacon tower right in the diorama center (echoing 07.png!)
 aoDisc(-12.02,ground+.023,76.12,.22,.75)
 cylY(-12.02,1.82,76.12,.17,.22,plum,8)
 cylY(-12.02,2.04,76.12,.12,.26,pink,8)
 cylY(-12.02,2.24,76.12,.085,.14,rose,8)
 cylY(-12.02,2.34,76.12,.06,.07,snow,8)
 cyl(-12.02,2.28,76.12,.16,.024,rose,12)
 gBurst(-12.02,2.28,76.02,.32,.32,pink,.62)
 // Cyan gear banner flag & bespoke lime-green Striker Mech miniature!
 box(-11.62,2.02,76.20,.026,.62,.026,gold)
 box(-11.62,2.26,76.19,.24,.24,.028,mint)
 cyl(-11.62,2.26,76.17,.075,.02,ink,8)
 cyl(-11.62,2.26,76.16,.042,.02,lemon,6)
 // Articulated lime-green Striker Mech miniature at (-11.02, 76.22)
 aoDisc(-11.02,ground+.023,76.22,.18,.75)
 for(const s of [-1,1]){
  box(-11.02+s*.075,1.82,76.22,.065,.18,.07,navy)
  box(-11.02+s*.085,1.74,76.21,.085,.045,.10,lime)
  strut([-11.02+s*.13,2.01,76.22],[-11.02+s*.21,1.93,76.14],.055,.055,lime)
  box(-11.02+s*.22,1.92,76.12,.06,.06,.06,gold)
 }
 casework(-11.02,1.98,76.22,.22,.19,.15,lime,.26)
 box(-11.02,2.14,76.22,.15,.12,.13,lime)
 box(-11.02,2.15,76.15,.11,.05,.025,ink)
 box(-11.02,2.15,76.135,.08,.025,.018,mint)
 // Demo snap-fit sprue frame & mini paint pots at west corner of island top!
 sprue(-14.84,1.83,75.72,.24,.22,lime,false)
 paintPot(-14.74,ground+.018,75.65,.032,.085,pink,snow)
 paintPot(-14.66,ground+.018,75.65,.032,.085,mint,gold)
 // Original walkers, rovers, launch gantry & dual-boom flyer (with grounded shadows)
 const walker=(x,z,c,tripod)=>{
  aoDisc(x,ground+.022,z,.28,.72)
  disc(x,ground+.021,z,.26,plum,.72)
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
  aoDisc(x,ground+.022,z,.38,.66)
  disc(x,ground+.021,z,.36,plum,.66)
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
 disc(-10.602,ground+.021,76.113,.241,plum)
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

 // Pass 3: five individually designed display robots on stepped plinths along the back of the island top (z 76.3..76.4, facing the aisle).
 // Each has its own silhouette, palette and face. Display pieces only, nothing stocked, nothing past the island edge.
 const plinth=(x,z,w,h,c,trim)=>{
  aoDisc(x,ground+.023,z,w*.62,.7)
  casework(x,ground+h/2,z,w,h,.3,c,.3)
  box(x,ground+h+.006,z-.15,w*.96,.014,.02,trim)
 }
 // A. TITAN: cobalt bruiser, wide shoulders, twin gold cannons, visor
 {const x=-14.45,z=76.33,b=ground+.16
  plinth(x,z,.5,.16,plum,lemon)
  for(const s of [-1,1]){box(x+s*.11,b+.15,z,.1,.3,.12,navy);box(x+s*.11,b+.02,z-.05,.14,.05,.2,lime);box(x+s*.34,b+.42,z,.14,.34,.12,'#6a4cd1')
   strut([x+s*.3,b+.62,z-.02],[x+s*.36,b+.74,z-.08],.09,.12,gold);cyl(x+s*.37,b+.45,z-.12,.07,.12,gold,8)}
  casework(x,b+.46,z,.44,.34,.26,cobalt,.3);box(x,b+.5,z-.14,.3,.1,.02,lemon);box(x,b+.4,z-.14,.2,.1,.02,ink)
  casework(x,b+.72,z,.28,.2,.22,red,.3);box(x,b+.74,z-.12,.22,.07,.02,ink);box(x-.05,b+.74,z-.135,.06,.03,.01,mint);box(x+.05,b+.74,z-.135,.06,.03,.01,mint)
  box(x,b+.86,z,.05,.08,.05,gold);cyl(x,b+.92,z,.025,.03,pink,6)}
 // B. CYCLOPS: mint tripod walker, one huge eye, antennae
 {const x=-13.25,z=76.32,b=ground+.1
  plinth(x,z,.46,.1,navy,mint)
  for(let j=0;j<3;j++){const lx=x+[-.2,0,.2][j],lz=z+[-.02,.1,-.02][j]
   strut([x,b+.36,z],[lx,b+.03,lz],.06,.06,mint);box(lx,b+.015,lz,.12,.03,.12,ink)}
  cylY(x,b+.4,z,.18,.16,mint,10);cylY(x,b+.5,z,.14,.06,lilac,10)
  for(let i=0;i<4;i++)cylY(x,b+.56+.04*i,z,.045,.025,i%2?gold:ink,6)
  cyl(x,b+.8,z-.02,.2,.2,snow,12);cyl(x,b+.8,z-.12,.14,.05,ink,12);cyl(x,b+.8,z-.15,.09,.03,pink,10);cyl(x+.03,b+.83,z-.17,.025,.02,snow,5)
  strut([x-.12,b+.98,z],[x-.2,b+1.08,z],.025,.025,gold);cyl(x-.2,b+1.1,z,.03,.04,lime,6)
  strut([x+.12,b+.98,z],[x+.17,b+1.1,z],.025,.025,gold);cyl(x+.17,b+1.12,z,.03,.04,pink,6)}
 // C. DOZER: wide pink tracked tank with a front bucket and a lamp
 {const x=-11.95,z=76.36,b=ground+.1
  plinth(x,z,.6,.1,'#6650c7',pink)
  for(const s of [-1,1]){casework(x+s*.22,b+.09,z,.14,.18,.4,ink,.4);for(const k of [-1,0,1])cyl(x+s*.22,b+.09,z-.02+k*.13,.045,.17,gold,6)}
  casework(x,b+.2,z,.34,.14,.34,pink,.3);casework(x,b+.34,z+.02,.24,.14,.24,rose,.3);box(x,b+.37,z-.1,.16,.06,.02,ink);box(x,b+.37,z-.112,.1,.025,.01,lemon)
  strut([x-.1,b+.22,z-.14],[x-.1,b+.3,z-.34],.04,.05,gold);strut([x+.1,b+.22,z-.14],[x+.1,b+.3,z-.34],.04,.05,gold)
  face([[x-.2,b+.1,z-.34],[x+.2,b+.1,z-.34],[x+.24,b+.3,z-.3],[x-.24,b+.3,z-.3]],lemon,[.8,.8,1.1,1.1])
  cylY(x+.1,b+.5,z+.04,.03,.08,gold,6);cyl(x+.1,b+.57,z+.04,.045,.06,lemon,8);gBurst(x+.1,b+.57,z-.02,.2,.2,lemon,.5)}
 // D. SKYKITE: lilac flyer on a pole, swept wings and tail fins
 {const x=-10.75,z=76.33,b=ground+.1
  plinth(x,z,.42,.1,plum,lilac)
  cylY(x,b+.42,z,.03,.65,gold,6);cyl(x,b+.78,z,.05,.05,ink,6)
  casework(x,b+.9,z,.16,.14,.5,lilac,.45);face([[x-.05,b+.97,z-.25],[x+.05,b+.97,z-.25],[x,b+1.02,z-.34]],mint)
  for(const s of [-1,1]){
   face([[x+s*.08,b+.92,z-.05],[x+s*.5,b+.82,z+.1],[x+s*.5,b+.88,z+.18],[x+s*.08,b+.92,z+.2]],s<0?pink:mint,[1.1,.8,.7,1])
   box(x+s*.48,b+.85,z+.14,.04,.12,.12,gold)
   strut([x+s*.06,b+.9,z+.22],[x+s*.12,b+1.06,z+.27],.03,.12,pink)}
  cyl(x,b+.92,z-.25,.05,.06,ice,6)}
 // E. BUDDY: round-headed gold pal with springy arms and a smiling LED mouth
 {const x=-9.5,z=76.3,b=ground+.18
  plinth(x,z,.46,.18,navy,gold)
  for(const s of [-1,1]){box(x+s*.08,b+.07,z,.09,.14,.1,cobalt);box(x+s*.09,b+.01,z-.04,.13,.04,.16,gold)}
  cylY(x,b+.32,z,.17,.3,gold,10);cylY(x,b+.3,z,.175,.05,ink,10);box(x,b+.36,z-.17,.14,.12,.02,snow);cyl(x,b+.36,z-.185,.03,.02,pink,6)
  for(const s of [-1,1])for(let i=0;i<4;i++)box(x+s*(.2+.035*i),b+.34-.014*i*(i%2?-1:1)+.02,z,.04,.025,.05,i%2?snow:red)
  for(const s of [-1,1])cyl(x+s*.36,b+.3,z-.04,.045,.06,lime,6)
  cyl(x,b+.64,z,.19,.3,'#ffd84d',12);cyl(x,b+.64,z-.16,.15,.03,ink,10)
  for(const s of [-1,1])cyl(x+s*.06,b+.67,z-.19,.025,.02,mint,6)
  path([[x-.06,b+.58,z-.2],[x-.03,b+.555,z-.2],[x+.03,b+.555,z-.2],[x+.06,b+.58,z-.2]],.015,.01,lemon)
  box(x,b+.82,z,.03,.1,.03,gold);cyl(x,b+.89,z,.035,.05,red,6)}

 // ==========================================================================
 // 6. CONTROL BAY CONSOLES, TELEMETRY READOUTS & CARTRIDGE READER
 // ==========================================================================
 // Preserve both sculpted controllers, illuminated pedestals, speaker slots & Two Player plaques!
 const lavender='#c3a2ff'
 box(-14,.989,71.844,3.956,.014,1.519,lavender)
 box(-14,.935,71.075,3.941,.080,.034,'#9165de')
 box(-14,.996,71.088,3.941,.014,.026,'#f6caff')
 box(-14,1.871,72.116,3.832,.102,.398,lavender)
 box(-14,1.922,72.116,3.734,.018,.322,'#f6caff')
 box(-14,1.008,72.001,3.736,.056,.118,lavender)
 // Center telemetry readout strip between the two gamepads (clear of handsets at -14±0.874)
 casework(-14,1.018,71.36,.52,.042,.20,ink,.25)
 box(-14,1.042,71.33,.44,.012,.045,navy)
 box(-14-.11,1.046,71.33,.16,.010,.030,pink)
 box(-14+.11,1.046,71.33,.16,.010,.030,mint)
 for(let i=-1;i<=1;i++)disc(-14+i*.10,1.044,71.41,.024,[gold,lemon,mint][i+1],1,8)
 for(const s of [-1,1]){
  const x=-14+s*1.881,u=-14+s*.874,c=s<0?pink:mint
  box(x,1.418,72.143,.208,.892,.348,lavender)
  box(x,1.419,71.957,.152,.496,.035,plum)
  for(let i=-2;i<=2;i++)box(x,1.417+i*.079,71.930,.110,.030,.024,lilac)
  for(const j of [-1,1])cyl(x,1.42+.33*j,71.950,.058,.052,c)
  // Glowing pedestal halo collar around each gamepad base
  disc(u,1.002,71.523,.295,ink,.70,14)
  disc(u,1.005,71.523,.268,c,.70,14)
  gBurst(u,1.015,71.523,.38,.28,c,.38,true)
  path([[u,1.113,71.629],[u+s*.32,1.023,71.789],[u+s*.479,1.058,71.843],[u+s*.547,1.116,71.99]],.026,.025,ink)
  for(let i=0;i<3;i++){
   const q=-14+s*(1.481+.146*i)
   cylY(q,1.008,71.407,.068,.022,ink,10)
   cylY(q,1.022,71.407,.054,.018,[gold,pink,mint][i],10)
  }
  // Sharpened side cabinet panel with recessed backlit cyan cooling louvers
  box(-14+s*1.928,.491,72.28,.050,.820,1.250,navy)
  box(-14+s*1.946,.491,72.28,.018,.740,1.160,plum)
  for(let i=0;i<4;i++)box(-14+s*1.958,.62+i*.072,72.24,.022,.026,.82,i%2?azure:mint)
 }
 // East countertop mini readout gauge
 casework(-12.34,1.018,71.26,.24,.04,.16,ink,.25)
 box(-12.34,1.042,71.26,.18,.012,.09,blue)
 box(-12.34,1.048,71.26,.12,.008,.03,lemon)
 // Upgraded foreground east-end cartridge reader with glowing isometric cube & LED charge bars!
 const reader=-12.398
 casework(reader,1.232,71.802,.42,.48,.33,'#8262bc',.27)
 casework(reader,1.248,71.612,.355,.34,.078,ink,.32)
 box(reader,1.253,71.564,.27,.25,.040,blue)
 // Crisp 3D isometric glowing cube inside reader display
 shell(reader,1.250,71.522,[[0,-.095],[.090,-.038],[.090,.048],[0,.095],[-.090,.048],[-.090,-.038]],.048,gold)
 face([[reader,1.250,71.494],[reader+.086,1.296,71.494],[reader,1.342,71.494],[reader-.086,1.296,71.494]],lemon,1.2)
 face([[reader,1.250,71.494],[reader,1.158,71.494],[reader+.086,1.212,71.494],[reader+.086,1.296,71.494]],amber,1.05)
 gBurst(reader,1.250,71.48,.24,.24,mint,.42)
 // Seated translucent-look glowing pink cartridge with grip ribs
 casework(reader,1.572,71.796,.315,.25,.115,pink,.25)
 for(let r=0;r<3;r++)box(reader,1.605+r*.034,71.732,.21,.016,.024,rose)
 // Recessed 4-bar LED charge gauge on east face of reader (facing camera!)
 box(reader+.212,1.245,71.754,.018,.30,.18,ink)
 for(let i=0;i<4;i++)box(reader+.224,1.14+i*.068,71.754,.022,.034,.135,i===3?lemon:mint)

 // ==========================================================================
 // 7. PAINTED FLOOR CONTACT SHADOWS & FLUSH INLAID WORKSHOP DECK LINES
 // ==========================================================================
 // Zero floor clutter: everything sits flat at y = F0 + 0.003..0.009!
 aoRect(-14.0,72.0,4.05,2.05,.48)          // Control bay grounded shadow
 aoRect(-12.0,76.0,6.05,.96,.44)           // G1/I island grounded shadow
 aoRect(-19.55,76.0,.90,10.6,.38)          // West workshop benches baseboard AO
 aoRect(-12.0,81.28,10.2,.72,.38)          // North wall G1/W baseboard AO
 aoDisc(-8.0,F0+.004,74.0,.36,1,12)        // Foreground guest figure contact shadow
 // Crisp flush inlaid orange/gold tech bay lines & subtle slate deck seams
 const fy=F0+.007
 function floorStripe(pts,w,y,c){
  for(let i=1;i<pts.length;i++){
   const [x0,z0]=pts[i-1],[x1,z1]=pts[i],dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz)
   const nx=-dz/len*w/2,nz=dx/len*w/2
   face([[x0-nx,y,z0-nz],[x0+nx,y,z0+nz],[x1+nx,y,z1+nz],[x1-nx,y,z1-nz]],c,1.08)
  }
 }
 floorStripe([[-16.4,73.32],[-11.65,73.32],[-10.65,74.22],[-7.2,74.22]],.052,fy,amber)
 floorStripe([[-16.4,73.42],[-11.72,73.42],[-10.72,74.32],[-7.2,74.32]],.026,fy+.001,gold)
 floorStripe([[-15.35,75.24],[-8.65,75.24]],.046,fy,amber)
 floorStripe([[-15.35,75.32],[-8.65,75.32]],.022,fy+.001,gold)
 for(const sx of [-17.5,-15.5,-13.5,-11.5,-9.5,-7.5])floorStripe([[sx,70.7],[sx,81.3]],.024,F0+.006,'#5c9eb8')
 for(const sz of [71.5,73.8,75.0,77.6,79.6])floorStripe([[-19.1,sz],[-6.9,sz]],.024,F0+.006,'#5c9eb8')
 // Soft reflected neon cyan/pink floor sheen in front of G1/I & warm skylight pool on open aisle
 gBurst(-13.3,F0+.009,74.85,1.8,.65,mint,.30,true)
 gBurst(-10.6,F0+.009,74.85,1.7,.62,pink,.24,true)
 gBurst(-12.0,F0+.009,74.15,2.2,1.15,gold,.18,true)

 // ==========================================================================
 // 8. SHARED 1024x1024 PROCEDURAL PRINT ATLAS (SIGN, DUEL, BLUEPRINT & KITS)
 // ==========================================================================
 const paper=canvasMat('relayWorksPrint',1024,1024,a=>{
  const fill=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(x,y,w,h)}
  fill(0,0,1024,1024,ink)
  // (0,0..1024,148): RELAY WORKS enamel sign plate
  const sg=a.createLinearGradient(0,0,0,148);sg.addColorStop(0,'#273482');sg.addColorStop(1,'#171b48')
  fill(0,0,1024,148,sg)
  fill(0,4,1024,8,amber);fill(0,136,1024,8,pink)
  a.save()
  a.transform(1,0,-.15,1,18,0)
  a.font='italic 900 108px sans-serif';a.textAlign='center';a.textBaseline='middle'
  a.fillStyle='#a8441c';a.fillText('RELAY WORKS',512,82,940)
  a.fillStyle=gold;a.fillText('RELAY WORKS',512,75,940)
  a.fillStyle=lemon;a.fillText('RELAY WORKS',512,71,940)
  a.restore()
  // (0,160..1024,416): 2-Player Pixel Duel Monitor Screen
  const sky=a.createLinearGradient(0,160,0,416)
  sky.addColorStop(0,'#17215e');sky.addColorStop(.55,'#6b329e');sky.addColorStop(1,'#e65cb0')
  fill(0,160,1024,256,sky)
  for(let i=0;i<90;i++)fill(Math.floor(rnd(i)*1024),164+Math.floor(rnd(i+63)*150),4,4,i%3?snow:ice)
  for(let i=0;i<128;i++){
   const y=336+8*Math.round(3*sin(i*.092)+2*cos(i*.28))
   fill(i*8,y,8,416-y,plum);fill(i*8,y,8,6,lilac)
   fill(i*8,386+8*Math.round(2*sin(i*.26)),8,34,navy)
  }
  // Energy duel beams converging on central glowing gold cube
  const bL=a.createLinearGradient(280,288,512,288);bL.addColorStop(0,mint);bL.addColorStop(1,lemon)
  fill(280,278,232,18,bL);fill(280,283,232,8,snow)
  const bR=a.createLinearGradient(512,288,744,288);bR.addColorStop(0,lemon);bR.addColorStop(1,pink)
  fill(512,278,232,18,bR);fill(512,283,232,8,snow)
  // Two battling pixel robots (cyan on left, pink on right) + dual HP bars
  for(let side=0;side<2;side++){
   const x=side?774:250,c=side?pink:mint,dir=side?-1:1
   fill(x-52,262,104,84,ink);fill(x-44,270,88,68,c)
   fill(x-34,284,68,34,ink)
   for(const s of [-1,1]){
    fill(x+s*16-6,288,12,22,snow)
    fill(x+s*28-12,346,24,22,ink);fill(x+s*34-18,362,36,18,c)
   }
   // Outstretched duel arm firing toward center
   fill(x+dir*44-(dir<0?48:0),280,48,18,c);fill(x+dir*86-12,274,24,28,gold)
   fill(x-dir*56-(dir>0?24:0),300,24,38,c)
   fill(x-4,242,8,24,c);fill(x-12,228,24,18,lemon)
   // Segmented glowing HP bar at top
   fill(x-160,180,320,28,ink)
   const segs=side?7:9
   for(let k=0;k<segs;k++)fill(x-150+k*30,186,24,16,c)
  }
  star(a,512,288,68,48,4,0,lemon);star(a,512,288,50,34,4,0,amber)
  fill(482,258,60,60,gold);fill(490,266,44,44,lemon);fill(498,274,20,20,snow)
  for(let y=162;y<416;y+=8){a.fillStyle='rgba(255,255,255,0.05)';a.fillRect(0,y,1024,2)}
  // (0,432..512,704): Left-wall Exploded-Robot Blueprint Schematic Chart
  fill(0,432,512,272,'#163a84')
  a.strokeStyle='rgba(120,210,255,0.22)';a.lineWidth=1
  for(let gx=16;gx<512;gx+=24){a.beginPath();a.moveTo(gx,432);a.lineTo(gx,704);a.stroke()}
  for(let gy=448;gy<704;gy+=24){a.beginPath();a.moveTo(0,gy);a.lineTo(512,gy);a.stroke()}
  a.strokeStyle=gold;a.lineWidth=4;a.strokeRect(14,446,484,244)
  // Exploded gold robot chassis diagram + gears + wheels
  fill(176,492,160,92,gold);fill(192,508,128,44,'#163a84')
  for(const s of [-1,1]){
   fill(256+s*34-14,518,28,22,lemon)
   a.strokeStyle=gold;a.lineWidth=7;a.beginPath();a.arc(256+s*118,540,34,0,PI*2);a.stroke()
   a.beginPath();a.arc(256+s*118,540,14,0,PI*2);a.stroke()
   a.beginPath();a.arc(256+s*76,638,30,0,PI*2);a.stroke()
   fill(256+s*76-10,628,20,20,lemon)
  }
  fill(204,616,104,42,gold);fill(218,626,76,22,'#163a84')
  star(a,112,626,30,20,8,0,gold);star(a,404,626,26,17,8,0,lemon)
  a.fillStyle=ice;a.font='900 18px sans-serif';a.textAlign='left';a.fillText('UNIT-07 CHASSIS SPEC',26,472)
  // (512,432..1024,704): 4 Wide Feature Kit Boxes (BOLT CREW, DUEL PLAYSET, PHASE CORE, SNAP-FIT SPRUE)
  const wides=[
   ['BOLT CREW',gold,blue,pink],['DUEL PLAYSET',pink,plum,mint],
   ['PHASE CORE',amber,ink,gold],['ADD-ONS KIT',mint,navy,lemon]
  ]
  wides.forEach(([title,c1,c2,c3],idx)=>{
   const ox=512+(idx%2)*256,oy=432+Math.floor(idx/2)*136
   fill(ox,oy,256,136,c1);fill(ox+6,oy+6,244,124,c2)
   a.fillStyle=c1;a.beginPath();a.moveTo(ox+6,oy+130);a.lineTo(ox+250,oy+42);a.lineTo(ox+250,oy+130);a.fill()
   fill(ox+8,oy+10,240,30,ink)
   a.fillStyle=snow;a.font='italic 900 22px sans-serif';a.textAlign='center';a.fillText(title,ox+128,oy+32,230)
   if(idx===3){
    // Snap-fit sprue blister window showing molded robot parts!
    fill(ox+18,oy+48,220,74,ink);fill(ox+24,oy+54,208,62,'#1e2c64')
    a.strokeStyle=c3;a.lineWidth=4;a.strokeRect(ox+36,oy+62,184,46)
    fill(ox+36,oy+83,184,4,c3);fill(ox+126,oy+62,4,46,c3)
    for(let k=0;k<4;k++)star(a,ox+62+k*44,oy+85,14,9,6,k,[gold,pink,mint,lime][k])
   }else{
    fill(ox+26,oy+58,92,54,ink);fill(ox+32,oy+64,80,42,c3)
    star(a,ox+72,oy+85,18,10,6,idx,snow)
    fill(ox+134,oy+56,96,58,ink);fill(ox+140,oy+62,84,46,c1)
    for(let k=0;k<3;k++)star(a,ox+156+k*26,oy+85,11,6,7,k,[c2,snow,c3][k])
   }
  })
  // (0,720..1024,1024): 16 Tall Model-Kit Carton Wraps (128x152 each)
  const labels=['ROVER KIT','STRIKER','ADD-ONS','TURBOBOT','BUDDY','ROBO','BUBBLE','GOLDEN','DUEL','PIXEL','MOONCHI','PALS','ORBIT','CHROME','PAINT','BOLT CREW']
  for(let i=0;i<16;i++){
   a.save();a.translate((i%8)*128,720+152*Math.floor(i/8))
   const c=[pink,mint,red,azure,gold,lilac,rose,blue][i%8],b=[gold,blue,mint,rose][(i*3)%4]
   fill(0,0,128,152,c);fill(6,6,116,140,navy)
   a.fillStyle=c;a.beginPath();a.moveTo(6,122);a.lineTo(122,30);a.lineTo(122,122);a.fill()
   fill(5,8,118,26,ink)
   a.fillStyle=snow;a.font='italic 900 17px sans-serif';a.textAlign='center';a.fillText(labels[i],64,26,112)
   if(i%4===2){
    // Blister window showing colorful snap-fit plastic sprue runner frame!
    fill(14,40,100,76,ink);fill(18,44,92,68,'#1b295e')
    a.strokeStyle=b;a.lineWidth=4;a.strokeRect(26,52,76,52)
    fill(26,76,76,4,b);fill(62,52,4,52,b)
    for(const dx of [44,84])for(const dy of [64,90])star(a,dx,dy,11,7,6,i,c)
   }else{
    for(const j of [-1,1]){
     fill(54+28*j,92,20,24,ink);fill(50+32*j,110,28,10,b)
     fill(56+38*j,62+(j<0?i%3*8:0),14,28,b)
    }
    fill(34,64,60,34,ink);fill(40,68,48,26,c)
    star(a,64,81,15,8,6,.78,b)
    fill(60,36,8,16,b)
    fill(28,44,72,28,b);fill(34,48,60,20,ink)
    if(i%3===0)star(a,64,58,11,7,6,0,mint)
    else for(const j of [-1,1])fill(58+16*j,52,12,12,i%2?ice:lemon)
   }
   fill(8,124,112,20,ink)
   for(let j=0;j<3;j++)star(a,28+36*j,134,9,5,7,i+j,[gold,c,snow][j])
   a.restore()
  }
 })
 paper.transparent=false
 const print=[],uv=[]
 function label(x,y,z,w,h,X,Y,W,H){
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   print.push(x+w*(a-.5),y+h*(b-.5),-z)
   uv.push((X+W*a)/1024,1-(Y+H*(1-b))/1024)
  }
 }
 // East-facing UV panel on west workshop wall (x fixed, width along z).
 function labelEast(x,y,z,w,h,X,Y,W,H){
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   print.push(x,y+h*(b-.5),-(z+w*(a-.5)))
   uv.push((X+W*a)/1024,1-(Y+H*(1-b))/1024)
  }
 }
 // Framed Exploded-Robot Blueprint Schematic UV plate on bay 0 pegboard (z = 73.1 - 0.56 = 72.54)
 labelEast(-19.66,2.52,72.54,1.04,.54,4,436,504,264)
 // Rear RELAY WORKS sign beam hung from ceiling with smiling golden gear emblem!
 const signX=-9.045
 casework(signX,4.156,81.416,6.45,1.18,.34,rib,.78)
 box(signX,4.73,81.25,6.25,.065,.08,amber)
 box(signX,4.745,81.23,6.10,.025,.04,lemon)
 label(signX-.17,4.224,81.242,5.031,.786,2,2,1020,144)
 for(const j of [-1,1]){
  box(signX+j*2.201,4.957,81.436,.105,.66,.155,navy)
  box(signX+j*1.258,3.753,81.228,2.28,.065,.078,pink)
  box(signX+j*.185,3.753,81.204,.20,.135,.115,rose)
  box(signX+j*.076,3.753,81.218,.082,.050,.076,lemon)
 }
 // Sculpted 10-tooth smiling golden gear on the east end of the RELAY WORKS sign!
 const gx=signX+2.62,gy=4.236
 gear3d(gx,gy,81.20,.38,.25,10,.095,gold,lemon)
 cyl(gx,gy,81.14,.18,.035,gold,12)
 for(const s of [-1,1])cyl(gx+s*.068,gy+.045,81.11,.028,.025,ink,8)
 path([[gx-.08,gy-.03,81.11],[gx-.035,gy-.075,81.11],[gx+.035,gy-.075,81.11],[gx+.08,gy-.03,81.11]],.026,.024,ink)
 // Control bay pixel-duel monitor screen
 label(-14,1.425,71.971,3.435,.772,2,162,1020,252)
 // Front pitches on G1/I (atlas + feature kits), twin paint assortments & 30 boxed walker kits on G1/W.
 // Keep cast tabs clear!
 for(let i=0;i<11;i++){
  const x=-13.52+i*.4
  label(x,.71,75.551,.344,.44,128*(i%8)+2,722+152*Math.floor(i/8),124,148)
  if(i%3===1)path([[x-.077,.927,75.628],[x-.06,.982,75.628],[x+.06,.982,75.628],[x+.077,.927,75.628]],.021,.026,gold)
 }
 // Wide feature boxes on G1/I upper/lower front pitches (BOLT CREW, DUEL PLAYSET, PHASE CORE, ADD-ONS)
 for(let i=0;i<3;i++){
  const wIdx=i%4
  label(-14.68+i*.52,1.28,75.551,.492,.381,514+(wIdx%2)*256,434+Math.floor(wIdx/2)*136,252,132)
  const wIdx2=(i+1)%4
  label(-13.13+i*.38,1.18,75.551,.363,.193,514+(wIdx2%2)*256,434+Math.floor(wIdx2/2)*136,252,132)
 }
 for(let i=0;i<15;i++)for(let j=0;j<2;j++){
  const k=(Math.floor(i/2)+j*5)%16
  label(-12.8+i*.4,.68+.6*j,81.05,.328,.474,128*(k%8)+2,722+152*Math.floor(k/8),124,148)
 }
 // Four merged draw calls total (+2 delta): opaque enamel, shared 1024px print sheet, additive glow & soft floor AO.
 const mkGeo=(P,R,I)=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('color',new T.Float32BufferAttribute(R,3))
  g.setIndex(I)
  return g
 }
 const plates=new T.BufferGeometry()
 plates.setAttribute('position',new T.Float32BufferAttribute(print,3))
 plates.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const enamel=new T.Mesh(mkGeo(pos,rgb,idx),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 enamel.name='Relay Works · magnetic assembly and tabletop duel'
 const designs=new T.Mesh(plates,paper)
 designs.name='Relay Works · enamel sign, pixel duel, blueprint and carton wraps'
 const glowFx=new T.Mesh(mkGeo(gPos,gRgb,gIdx),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.26,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 glowFx.name='Relay Works · skylight cones, magnetic snap glow and floor bounce'
 const floorAo=new T.Mesh(mkGeo(sPos,sRgb,sIdx),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide}))
 floorAo.name='Relay Works · painted floor and diorama contact shadows'
 group.add(enamel,designs,glowFx,floorAo)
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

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
import {thin} from '../../core/thin-mesh.mjs'
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import gpArt from '../../../assets/logos/prevn46-glideprints-backdrop.jpg?inline'      // N46 Neon study, 2:1 crop
import moteArt from '../../../assets/logos/prevn47-moteray-wave.jpg?inline'            // N47 Neon study, 3:1 upward-biased crop
import tuggleRimTex from '../../../assets/materials/skyway/m09-tuggle-rim-padded-256x32.webp?inline'
import {randomAt} from '../../core/random.mjs'
import {addScaled} from '../../core/points.mjs'
import {requestRedraw} from '../../core/redraw.mjs'

const PI=Math.PI
const LV=ctx.D.levels
const F0=LV['0']+.08, F2=LV['2']+.08

const X3=new T.Vector3(1,0,0), Y3=new T.Vector3(0,1,0), Z3=new T.Vector3(0,0,1)

// ---- canvas plates --------------------------------------------------------------------------------------------------
const mats=new Map()
const imgLoader=new T.TextureLoader()
function canvasMat(key,cw,ch,draw){
 if(typeof draw==='string'&&!mats.has(key)){                 // preview: a flat image print instead of the drawn plate
  const t=imgLoader.load(draw,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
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

// #378. One small stamped mark shared by the cabinet and the retail cartons.
const gyrewayPlate=(a,W,H)=>{
 const panel=(x,y,w,h,b,c)=>{
  a.beginPath()
  for(const [u,v] of [[b,0],[w-b,0],[w,b],[w,h-b],[w-b,h],[b,h],[0,h-b],[0,b]])a.lineTo(x+u,y+v)
  a.closePath();a.fillStyle=c;a.fill()
 }
 const alloy=a.createLinearGradient(0,0,0,H)
 for(const [t,c] of [[0,'#fffcdb'],[.35,'#a99bb5'],[.55,'#464369'],[.78,'#ffebd0'],[1,'#b5a4b4']])alloy.addColorStop(t,c)
 panel(0,0,W,H,29,alloy);panel(7,7,W-14,H-14,25,'#101637')
 panel(19,H-47,W-38,15,6,'#ff771c')
 panel(105,H-60,W-210,59,16,'#241634')
 panel(109,H-56,W-218,54,14,alloy)
 a.save()
 a.font='900 136px '+BLACK
 a.transform((W-96)/a.measureText('GYREWAY').width,0,-.18,1,W/2+13,0)
 for(let i=6;i>=0;i--)word(a,'GYREWAY',-i,76+i,136,i?'#895229':'#ffeed1',i?'#090f26':'#fff8da',i?8:2)
 a.restore()
 word(a,'T U R N   G A T E',W/2,H-27,37,'#161630')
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
 const grad=(top,bottom)=>{const g=a.createLinearGradient(0,0,0,H*.66);g.addColorStop(0,top);g.addColorStop(1,bottom);return g}
 a.fillStyle=grad('#ffd366','#fc6516');rr(a,0,0,W,H,45);a.fill()
 a.fillStyle=grad('#31305b','#121129');rr(a,13,14,W-26,H-26,37);a.fill()
 // Fit the full name inside the arch even on browsers without Arial Black.
 a.save()
 a.font='900 158px '+BLACK
 a.transform((W-115)/a.measureText('TUGGLE').width,0,-.14,1,W/2+10,0)
 for(let i=13;i>=0;i--)word(a,'TUGGLE',i,102+i,158,i?'#bc350d':grad('#fff384','#ff6300'),i>1?'#5f1723':i?'#ffe0a2':'#ff8510',i>1?14:5)
 a.restore()
 word(a,'telekinesis toy',W*.42,H*.805,45,'#cdff45','#141431',6,'900',FONT)
 a.save();a.translate(W*.833,H*.79);a.rotate(-.31)
 a.strokeStyle='#ffdb64';a.lineWidth=4;a.beginPath();a.ellipse(0,0,65,18,0,0,2*PI);a.stroke()
 star(a,63,0,13,4,4,0,'#fffba8');star(a,-60,-8,10,3,4,0,'#fffba8')
 a.rotate(.58);a.fillStyle='#fff3b3';a.fillRect(-18,-19,36,40);a.fillRect(-14,-26,28,9)
 a.fillStyle='#ff6747';a.fillRect(-18,9,36,12);a.restore()
}
const tuggleFront=(a,W,H)=>{
 a.fillStyle='#241839';rr(a,0,0,W,H,23);a.fill()
 a.fillStyle='#ffe276';rr(a,7,7,W-14,H-14,19);a.fill()
 const ink='#161634'
 for(let i=0;i<3;i++){
  const x=[.205,.505,.8][i]*W
  word(a,['PULL BACK','AIM','RELEASE'][i],x,H*.73,42,ink)
  if(i<2)word(a,'›',(.37+.25*i)*W,H*.4,63,'#277764')
  a.save();a.translate(x,45);a.lineWidth=5;a.lineCap='round';a.strokeStyle=ink;a.fillStyle='#ff7512'
  if(i===1){
   a.beginPath();a.arc(0,0,21,0,PI*2);a.stroke()
   star(a,0,0,32,4,4,0,'#df4421')
  }else{
   a.beginPath();a.arc(33,0,22,-PI/2,PI/2);a.closePath();a.fill();a.stroke()
   if(!i){a.beginPath();a.moveTo(-33,-15);a.lineTo(-60,0);a.lineTo(-33,15);a.moveTo(-60,0);a.lineTo(24,0);a.stroke()}
   for(let j=0;j<4;j++){a.beginPath();a.arc(0-j*(i?15:7),0,11+j*2,-1.25,1.25);a.stroke()}
  }
  a.restore()
 }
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
 for(let i=0;i<120;i++){const x=W*(.2+.78*randomAt(i+3)),y=H*(.1+.8*randomAt(i+91)),s=H*(.006+.012*randomAt(i+17))*(0.4+x/W)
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
 for(let i=0;i<150;i++){a.fillStyle='rgba(255,255,255,'+(.3+.6*randomAt(i))+')';a.fillRect(W*randomAt(i+7),H*randomAt(i+33),1+2*randomAt(i+5),1+2*randomAt(i+5))}
 a.lineCap='round'
 for(let i=0;i<5;i++){a.strokeStyle=['#d8f1dd','#b8dfc8','#9ccfb6','#d8f1dd','#7fb9d6'][i];a.lineWidth=H*(.13-i*.018)
  a.beginPath();a.ellipse(W*.62,H*.58,W*(.46-i*.045),H*(.34-i*.04),-.22,PI*(.15+i*.04),PI*(1.8-i*.03));a.stroke()}
 a.fillStyle='#0a1238';a.beginPath();a.ellipse(W*.66,H*.55,W*.17,H*.13,-.22,0,PI*2);a.fill()
 for(let i=0;i<22;i++){a.fillStyle='#fff';a.fillRect(W*(.55+.2*randomAt(i+201)),H*(.47+.15*randomAt(i+55)),2,2)}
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
 if(ctx.P.streets)return                     // the lane has its own signs now, from the plan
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
 
 function strut(a,b,w,d,c,caps=true){
  const axis=new T.Vector3(...addScaled(b,a,-1)).normalize()
  const u=axis.clone().cross(Math.abs(axis.z)>.97?Y3:Z3).normalize(),v=u.clone().cross(axis)
  const end=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>addScaled(addScaled(p,u.toArray(),i*w/2),v.toArray(),j*d/2))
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
 // Project the display beyond the chest so the low approach can see both eyes.
 casework(-12,4.58,74.17,1.86,.71,.44,red,.3)
 casework(-12,4.58,73.93,1.74,.625,.14,navy,.35)
 casework(-12,4.58,73.855,1.55,.484,.05,ink,.42)
 for(const s of [-1,1]){
  for(const y of [4.42,4.74])cyl(-12+s*.782,y,73.837,.038,.052,gold,6)
  // Each stepped cyan lens is recessed under a black brow.
  const eye=(u,v,z)=>[-12+s*u,v,z]
  face([eye(.125,4.445,73.82),eye(.58,4.466,73.82),eye(.56,4.71,73.82),eye(.147,4.625,73.82)],mint,1.18)
  face([eye(.207,4.487,73.81),eye(.444,4.50,73.81),eye(.435,4.634,73.81),eye(.219,4.59,73.81)],ice,1.1)
  strut(eye(.104,4.646,73.79),eye(.6,4.737,73.79),.063,.055,ink)
  gBurst(-12+s*.34,4.55,73.77,.34,.22,mint,.39)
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
  const pA=[px+.08*s,4.16,74.38],pMid=addScaled(pA,addScaled(elbow,pA,-1),.58),pB=[elbow[0]-.04*s,elbow[1]+.24,elbow[2]-.12]
  strut(pA,pMid,.085,.085,ink);strut(pMid,pB,.048,.048,ice)
  // Triangulated yellow lifting truss forearm with X-bracing & forearm hydraulic ram
  const A=addScaled(elbow,[-.11*s,.195,-.185]),B=addScaled(elbow,[.11*s,-.195,.185])
  const C=addScaled(wrist,[-.095*s,.145,-.155]),D=addScaled(wrist,[.095*s,-.145,.155])
  for(const [a,b] of [[A,B],[A,C],[B,D],[C,D],[A,D],[B,C]])strut(a,b,.108,.112,gold)
  for(const [a,b] of [[A,C],[B,D]])strut(addScaled(a,[0,.028,-.062]),addScaled(b,[0,.028,-.062]),.032,.016,lemon)
  // Forearm hydraulic piston cylinder flanking the truss
  const rA=addScaled(A,[.14*s,.08,-.04]),rB=addScaled(C,[.10*s,.06,-.04]),rM=addScaled(rA,addScaled(rB,rA,-1),.55)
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
  for(let i=1;i<hose.length;i+=2)strut(hose[i],addScaled(hose[i],addScaled(hose[i-1],hose[i],-1),.42),.088,.088,i%4===1?gold:ink)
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
     cyl(bx,by,z+j*.012,.070,.076,[gold,rose,mint,azure][n],10)
     cyl(bx-.012,by+.018,z+j*.052,.022,.02,snow,8)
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
  for(let i=0;i<90;i++)fill(Math.floor(randomAt(i)*1024),164+Math.floor(randomAt(i+63)*150),4,4,i%3?snow:ice)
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
 for(let i=4;i<11;i++){ // the west end stays open for the model paints
  const x=-13.52+i*.4
  label(x,.71,75.551,.344,.44,128*(i%8)+2,722+152*Math.floor(i/8),124,148)
  if(i%3===1)path([[x-.077,.927,75.628],[x-.06,.982,75.628],[x+.06,.982,75.628],[x+.077,.927,75.628]],.021,.026,gold)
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
 enamel.name='Relay Works · magnetic assembly and tabletop duel';thin(enamel)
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
 // #378 GYREWAY. Gate-local coordinates are north (right on the badge), up and east (toward the aisle).
 // The staggered world pieces sit behind the clear bore, with a rock spur reaching out through it.
 {
  const g=rig('toys42',-33.6,F2,47),gPeople=rig('people2',-33.6,F2,47),cy=1.42,tau=2*PI,S=[-1,1]
  const ink='#100f2c',navy='#27234b',plum='#592d68',steel='#8a87ad',silver='#f4dbca',rust='#c36130',
        copper='#b8572a',bronze='#8b4324',gold='#ffab2f',amber='#ff8a1f',cream='#fff3c1',
        ice='#97ffff',blue='#119bff',cobalt='#2452e0',aqua='#00efff',rose='#ff458c',
        violet='#7336eb',orchid='#cf6bff',emerald='#36d47a'
  // Five vertex-color batches (+3 draw calls total):
  //  0: toys42 opaque   1: toys42 RGBA transparent   2: toys42 additive glow
  //  3: people2 opaque  4: people2 RGBA transparent  (toggles cleanly with People button)
  const batches=[0,1,2,3,4].map(()=>({p:[],c:[],i:[]})),colors=new Map()
  let peopleMode=false
  const getColor=key=>{if(!colors.has(key))colors.set(key,new T.Color(key));return colors.get(key)}
  const face=(pts,col,k=1,alpha)=>{
   const bi=peopleMode?(alpha==null?3:4):(alpha==null?0:1)
   const {p,c,i}=batches[bi],j=p.length/3
   pts.forEach(([x,y,z],h)=>{
    const key=Array.isArray(col)?col[h]:col,f=Array.isArray(k)?k[h]:k
    const rgb=getColor(key)
    p.push(z,y,-x);c.push(rgb.r*f,rgb.g*f,rgb.b*(.12+.88*f)+.013*Math.max(0,1-f))
    if(alpha!=null)c.push(Array.isArray(alpha)?alpha[h]:alpha)
    if(h>1)i.push(j,j+h-1,j+h)
   })
  }
  const gFace=(pts,col,k=1)=>{
   const {p,c,i}=batches[2],j=p.length/3
   pts.forEach(([x,y,z],h)=>{
    const key=Array.isArray(col)?col[h]:col,f=Array.isArray(k)?k[h]:k
    const rgb=getColor(key)
    p.push(z,y,-x);c.push(rgb.r*f,rgb.g*f,rgb.b*f)
    if(h>1)i.push(j,j+h-1,j+h)
   })
  }
  const quad=(a,b,c,d,col,k,alpha)=>face([a,b,c,d],col,k,alpha)
  const gQuad=(a,b,c,d,col,k=1)=>gFace([a,b,c,d],col,k)
  const panel=(x,y,z,w,h,col,k,alpha)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,k,alpha)
  const card=(x,y,z,w,h,c)=>quad([x-w/2,y,z-h/2],[x+w/2,y,z-h/2],[x+w/2,y,z+h/2],[x-w/2,y,z+h/2],c)
  const drop=(x,y,z,w,d,c,opacity)=>{
   const p=a=>[x+w*cos(a),y,z+d*sin(a)]
   for(let j=0;j<12;j++)face([[x,y,z],p(tau*j/12),p(tau*(j+1)/12)],c,1,[opacity,0,0])
  }
  // Soft radial additive glow burst (flat on Y, facing Z, facing X, or angled toward camera).
  const gBurst=(cx,cy0,cz,rx,ry,col,k=.82,mode='z',n=12)=>{
   for(let j=0;j<n;j++){
    const a0=tau*j/n,a1=tau*(j+1)/n
    const pt=a=>{
     if(mode==='flat')return [cx+rx*cos(a),cy0,cz+ry*sin(a)]
     if(mode==='x')return [cx,cy0+ry*sin(a),cz+rx*cos(a)]
     if(mode==='cam'){const ca=rx*cos(a),sa=ry*sin(a);return [cx+.707*ca,cy0+sa,cz+.707*ca]}
     return [cx+rx*cos(a),cy0+ry*sin(a),cz]
    }
    gFace([[cx,cy0,cz],pt(a0),pt(a1)],col,[k,0,0])
   }
  }
  // Additive circular energy halo ring around the local depth (z) axis.
  const gRing=(cx,cy0,cz,rIn,rOut,colIn,colOut,kIn=.9,kOut=0,n=36)=>{
   const pt=(r,a)=>[cx+r*cos(a),cy0+r*sin(a),cz]
   for(let j=0;j<n;j++){
    const a=tau*j/n,b=tau*(j+1)/n
    gQuad(pt(rIn,a),pt(rIn,b),pt(rOut,b),pt(rOut,a),[colIn,colIn,colOut,colOut],[kIn,kIn,kOut,kOut])
   }
  }
  // Low-poly 4-point retro star sparkle + additive halo (zero sprites).
  const spark4=(cx,cy0,cz,r,coreCol='#fffce6',haloCol=cream,haloK=.72)=>{
   for(const [ux,uz] of [[.707,.707],[-.707,.707]]){
    const pt=(u,v)=>[cx+ux*u*r,cy0+v*r,cz+uz*u*r]
    for(const d of S)for(const s of S)face([pt(0,0),pt(d,0),pt(.22*d,.22*s),pt(0,s*1.2)],coreCol,1.15)
   }
   gBurst(cx,cy0,cz,r*2.1,r*2.1,haloCol,haloK,'cam',8)
  }
  // Stacked rectangular bevels and faceted elliptical sections. Each row carries its own finish.
  function form(rows,n=0,cut=0){
   let prev
   rows.forEach(([x,y,z,w,d,c],j)=>{
    const a=w/2,b=d/2,r=Math.min(a*.9,b*.9,cut)
    const v=n?Array.from({length:n},(_,m)=>[a*cos(m*tau/n),b*sin(m*tau/n)]):
     r?[[a-r,b],[-a+r,b],[-a,b-r],[-a,r-b],[r-a,-b],[a-r,-b],[a,r-b],[a,b-r]]:[[a,b],[-a,b],[-a,-b],[a,-b]]
    const row=v.map(([u,t])=>[x+u,y,z+t])
    if(!j)face(row,c,.34)
    else prev.forEach((p,m)=>{
     const h=(m+1)%row.length,sh=n?.8+.34*sin(tau*(m+.3)/n):r?[1,1.35,.64,.42,.58,.43,.74,1.1][m]:[1,.63,.45,.8][m]
     quad(p,prev[h],row[h],row[m],rows[j-1][5],[sh*.53,sh*.78,sh,sh*1.21])
    })
    prev=row
   })
   face(prev,rows.at(-1)[5],1.24)
  }
  const box=(x,y,z,w,h,d,c,r=0)=>form([[x,y-h/2,z,w,d,c],[x,y+h/2,z,w,d,c]],0,r)
  const gem=(x,y,z,w,h,d,c,n=5)=>form([[x,y-h/2,z,w*.44,d*.43,c],[x,y+.08*h,z,w,d,c],[x,y+h/2,z,w*.55,d*.52,c]],n)
  const line=(a,b,r,c,end=r,n=4)=>{
   const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize()
   const e=v.clone().cross(Math.abs(v.y)>.94?X3:Y3).normalize(),f=v.clone().cross(e)
   const p=(o,h,t)=>o.clone().addScaledVector(e,h*cos(t)).addScaledVector(f,h*sin(t)).toArray()
   for(let j=0;j<n;j++){
    const u=tau*j/n,t=tau*(j+1)/n
    quad(p(A,r,u),p(A,r,t),p(B,end,t),p(B,end,u),c,.86+.46*sin(u+.5))
   }
  }
  // A lathed profile around the local depth axis, with one or several angular sectors.
  const polar=(x,y,r,a,z)=>[x+r*cos(a),y+r*sin(a),z]
  function lathe(x,y,rows,n=12,start=0,span=tau){
   const p=([r,z],a)=>polar(x,y,r,a,z)
   for(let j=0;j<n;j++){
    const a=start+j*span/n,b=a+span/n
    for(let m=1;m<rows.length;m++){
     const A=rows[m-1],B=rows[m],v=[p(A,a)]
     if(A[0])v.push(p(A,b))
     v.push(p(B,b));if(B[0])v.push(p(B,a))
     const k=A[3]??(.81+.34*sin(a-.35)+.32*Math.pow(cos(3*a),8))
     face(v,A[2],k)
    }
   }
  }
  const disc=(x,y,z,r,c,n=10)=>lathe(x,y,[[r,z,c,1],[0,z]],n)
  const discX=(x,y,z,r,c,n=10)=>{for(let j=0;j<n;j++){const a0=tau*j/n,a1=tau*(j+1)/n;face([[x,y,z],[x,y+r*sin(a0),z+r*cos(a0)],[x,y+r*sin(a1),z+r*cos(a1)]],c,1.08)}}
  const mark=(x,y,z,w,h,side=1)=>g.plate('gyreway',768,196,gyrewayPlate,z,y,x,w,h,side*PI/2)

  // ===================================================================================================================
  // 1. GYREWAY TURN GATE PEDESTAL, GLOWING NEON-CYAN BEVELED RIMS & BACKLIT DECK ACCENTS
  //    Exact 1.04 x 2.54 m footprint preserved; plaques on both sides stay 100% clear.
  // ===================================================================================================================
  form([[0,.008,0,2.42,.95,ink],[0,.052,0,2.52,1,navy],[0,.254,0,2.54,1.04,steel],
        [0,.318,0,2.45,.96,'#615887'],[0,.328,0,2.42,.94,'#533f70']],0,.065)
  for(const s of S){
   const x=1.272*s
   // Recessed glowing neon-cyan end-bay light bar with dark steel ribs & floor spill glow.
   quad([x,.114,-.448],[x,.114,.448],[x,.250,.448],[x,.250,-.448],ink,.8)
   quad([x+s*.004,.125,-.428],[x+s*.004,.125,.428],[x+s*.004,.241,.428],[x+s*.004,.241,-.428],[blue,aqua,ice,aqua],1.15)
   quad([x+s*.007,.165,-.415],[x+s*.007,.165,.415],[x+s*.007,.205,.415],[x+s*.007,.205,-.415],ice,1.25)
   for(const rz of [-.22,0,.22])box(x+s*.006,.183,rz,.014,.128,.018,navy)
   gBurst(x+s*.02,.183,0,.46,.16,aqua,.62,'x',12)
   gBurst(x+s*.28,.012,0,.42,.56,aqua,.40,'flat',12)
   // Chamfered steel-and-bronze bezel housing around the GYREWAY TURN GATE plaque.
   box(0,.18,s*.521,1.56,.298,.038,steel,.014)
   box(0,.18,s*.528,1.58,.024,.026,gold)
   for(const cx of [-.75,.75])for(const cy0 of [.06,.30])box(cx,cy0,s*.538,.026,.026,.014,gold)
   mark(0,.177,s*.542,1.52,.298,s)
   // Glowing neon-cyan beveled rim strips bracketing both sides of the plaque & tracing upper deck lip.
   for(const dir of S){
    const bx=dir*1.015
    box(bx,.255,s*.516,.42,.024,.020,aqua)
    gQuad([bx-.21,.240,s*.528],[bx+.21,.240,s*.528],[bx+.21,.270,s*.528],[bx-.21,.270,s*.528],aqua,[.55,.55,.55,.55])
   }
   box(0,.325,s*.468,2.24,.014,.024,aqua)
   gQuad([-1.12,.332,s*.468],[1.12,.332,s*.468],[1.12,.332,s*.495],[-1.12,.332,s*.495],aqua,[.42,.42,0,0])
   // Tactile backlit deck accents: recessed cyan/violet deck channels & corner brass cleats.
   box(.96*s,.331,0,.22,.008,.68,ink,.016)
   box(.96*s,.335,0,.15,.006,.56,s>0?aqua:orchid)
   gBurst(.96*s,.340,0,.18,.34,s>0?aqua:orchid,.32,'flat',10)
   for(const cz of [-.38,.38])box(1.13*s,.335,cz,.052,.018,.052,gold,.008)
   // Heavy bronze mounting brackets flanking the portal sled.
   box(.36*s,.484,0,.184,.176,.37,copper,.029)
   box(.36*s,.482,s*.186,.156,.048,.024,gold)
   box(.36*s,.528,s*.186,.05,.024,.02,cream)
  }
  drop(0,.330,0,1.24,.49,ink,.96)
  // Stepped bronze, copper and gold mounting sled with crisp beveled risers.
  form([[0,.328,0,1.40,.66,plum],[0,.383,0,1.36,.63,copper],[0,.412,0,1.31,.575,gold],
        [0,.422,0,1.20,.51,rust],[0,.482,0,1.14,.46,silver]],0,.034)
  for(const s of S)for(const rx of [-.54,.54])box(rx,.395,s*.302,.042,.028,.02,cream)
  // Glowing seated world-cartridge dock on the sled (matches the empty cyan slot in the left tester!).
  box(.68,.362,.08,.184,.070,.248,ink,.023)
  box(.68,.395,.08,.168,.016,.232,aqua,.014)
  box(.68,.422,.08,.142,.072,.202,rose,.018)
  panel(.68,.432,.184,.114,.016,cream)
  gBurst(.68,.448,.08,.16,.18,rose,.45,'flat',10)
  gBurst(.68,.422,.19,.12,.09,aqua,.42,'z',8)

  // ===================================================================================================================
  // 2. HERO GYREWAY CIRCULAR PORTAL RING: SEGMENTED BEZEL, AMBER RIVET-BOLTS & TURQUOISE TRACKS
  // ===================================================================================================================
  // Continuous dark seam bed behind the 24 individually chamfered copper, bronze and gunmetal tiles.
  lathe(0,cy,[[.80,.184,ink],[1.016,.184,ink],[1.016,-.184,ink],[.80,-.184,ink],[.80,.184]],48)
  for(let j=0;j<24;j++){
   const t=j*tau/24,a=t-.126,b=t+.126,c=[copper,'#7e7b97','#434568','#a84a26'][j%4]
   const p=(r,q,z)=>polar(0,cy,r,q,z)
   const k=.84+.40*sin(t-.43)+.30*cos(4*t)
   quad(p(1.036,a,-.158),p(1.036,b,-.158),p(1.036,b,.158),p(1.036,a,.158),c,[k*.41,k*.67,k*1.39,k])
   // Machined outer rib highlight on alternating copper/steel armor plates.
   if(j%2===0)quad(p(1.044,a+.022,-.042),p(1.044,b-.022,-.042),p(1.044,b-.022,.042),p(1.044,a+.022,.042),j%4?steel:gold,[k*.7,k,k*1.3,k*.9])
   for(const u of [a,b])quad(p(1.006,u,-.156),p(1.036,u,-.156),p(1.036,u,.156),p(1.006,u,.156),ink)
   for(const s of S){
    const z=s*(j%2?.202:.218)
    quad(p(1.036,a,.158*s),p(1.036,b,.158*s),p(1.014,b,z),p(1.014,a,z),j%3?silver:gold,[.46,k,1.38,k*.74])
    quad(p(1.014,a,z),p(1.014,b,z),p(.830,b,z),p(.830,a,z),c,[k*.63,k*1.15,k*.8,k*.4])
    quad(p(.830,a,z),p(.830,b,z),p(.815,b,.176*s),p(.815,a,.176*s),steel,[k,k,.32,.43])
    for(const u of [a,b])quad(p(.816,u,.178*s),p(1.014,u,.158*s),p(1.014,u,z),p(.830,u,z),navy)
    if(j%2){
     quad(p(.932,a,z+s*.003),p(.932,b,z+s*.003),p(.900,b,z+s*.003),p(.900,a,z+s*.003),steel,[.52,.75,1.42,1])
     continue
    }
    // 12 chunky slotted bronze/gold rivet-bolts with glowing amber collar & warm additive glint!
    const [bx,by]=p(.928,t,z)
    lathe(bx,by,[[.072,z,ink],[.067,z+s*.014,bronze],[.061,z+s*.026,amber,1.15],[.056,z+s*.048,gold],
      [.045,z+s*.057,'#ffd372'],[0,z+s*.057]],10,t)
    const q=(u,v)=>[bx+u*cos(t)-v*sin(t),by+v*cos(t)+u*sin(t),z+s*.059]
    quad(q(-.048,-.008),q(.048,-.008),q(.048,.008),q(-.048,.008),ink)
    if(s>0)gBurst(bx,by,z+.064,.095,.095,amber,.34,'z',8)
   }
  }
  for(const s of S){
   // 10 o'clock vintage cream-and-tangerine pressure dial gauge.
   const z=s*.270,gx=-.665,gy=cy+.64
   lathe(gx,gy,[[.150,.19*s,ink],[.144,.225*s,copper],[.136,.246*s,silver],[.116,.262*s,cream,1.06],[0,.262*s]],16)
   for(let j=0;j<11;j++){
    const t=-.51+j*.42
    line(polar(gx,gy,.080,t,z),polar(gx,gy,.107,t,z),.004,ink,.004,3)
   }
   line([gx-.036,gy-.041,z+.006*s],[gx+.066,gy+.075,z+.006*s],.014,'#ff5a10',.005)
   disc(gx,gy,.286*s,.021,rust)
   if(s>0)gBurst(gx,gy,.288,.14,.14,cream,.22,'z',10)
   // Double-channel glowing turquoise/aqua inner energy track + radiant additive cyan ring halo!
   lathe(0,cy,[[.830,.177*s,'#003da3'],[.814,.185*s,blue,1.08],[.798,.194*s,aqua,1.22],
     [.774,.198*s,ice,1.3],[.760,.184*s,aqua,1.12],[.748,.150*s,'#0062d6']],48)
   gRing(0,cy,.202*s,.750,.838,ice,aqua,.68,0,40)
   gRing(0,cy,.200*s,.712,.766,aqua,blue,.45,0,36)
  }
  // Knurled solid brass tuning dial projecting cleanly on the lower-right with finger clearance & embossed arrows.
  {
   const dx=.905,dy=cy-.578,p=(r,a,z)=>polar(dx,dy,r,a,z)
   lathe(dx,dy,[[0,.154,ink],[.124,.180,ink],[.116,.256,copper],[.162,.268,gold],[.162,.356,gold],
    [.150,.368,rust],[.130,.370,'#ed9622'],[.115,.376,'#b85f14'],[0,.376]],24)
   for(let j=0;j<32;j++){
    const a=tau*j/32
    quad(p(.164,a,.268),p(.164,a+.098,.268),p(.164,a+.098,.356),p(.164,a,.356),[bronze,gold,cream,'#8c3818'])
   }
   face([p(.122,.93,.380),p(.048,.48,.380),p(.048,1.42,.380)],cream,1.15)
   disc(dx,dy,.380,.028,cream)
   for(const s of S){
    lathe(dx,dy,[[.204,.372,cream,1.15],[.218,.372]],6,0,s*.68)
    face([p(.180,s*.68,.373),p(.240,s*.68,.373),p(.210,s*.92,.373)],cream,1.15)
   }
   gBurst(dx,dy,.384,.18,.18,gold,.26,'z',12)
  }

  // ===================================================================================================================
  // 3. DEEP RECESSED MULTI-LAYERED COSMIC VORTEX, COMET RINGS, FLOATING STAR-SKIFFS & PARALLAX WORLD
  // ===================================================================================================================
  // Three visibly staggered polygonal lens-barrel annuli receding deeply behind the cyan gasket.
  const sleeve=[[.756,.160,'#2b0d5e'],[.732,.158,'#b56eff'],[.700,.114,'#5320b8'],[.700,.058,'#150c4e'],
    [.660,.054,'#5c60ff'],[.632,.018,'#291e74'],[.632,-.034,'#220b46'],[.602,-.038,'#db7aff'],
    [.572,-.082,'#5e2fc8'],[.572,-.156,'#2b1e88'],[.618,-.196,violet],[.752,-.164,navy],[.756,.160,'#2b0d5e']]
  for(let j=0;j<32;j++){
   const a=tau*j/32,b=a+tau/32
   for(let h=1;h<sleeve.length;h++){
    const [r,z,c]=sleeve[h-1],[R,Z,C]=sleeve[h],p=(rr,aa,zz)=>polar(0,cy,rr,aa,zz)
    const k=.68+.52*cos(4*a+h*.46)+.40*Math.pow(sin(3*a),6)
    quad(p(r,a,z),p(r,b,z),p(R,b,Z),p(R,a,Z),[c,c,C,C],[k,.28+k,k*1.45,k])
   }
  }
  // Additive glowing inner rim tracks on all three recessed stepped annuli for dazzling portal depth!
  gRing(0,cy,.156,.714,.744,cream,orchid,.62,0,36)
  gRing(0,cy,.052,.642,.676,ice,blue,.58,0,32)
  gRing(0,cy,-.040,.586,.622,orchid,violet,.64,0,32)
  gRing(0,cy,-.158,.545,.605,violet,blue,.48,0,28)
  // Peripheral swirling deep-indigo/violet cosmic nebula veil around outer bore (keeps center wide open!).
  for(let j=0;j<24;j++){
   const a=tau*j/24,b=a+tau/24,p=(rr,aa,zz)=>polar(0,cy,rr,aa,zz)
   const inner=.46+.06*sin(a*3+.7)
   quad(p(inner,a,-.19),p(inner,b,-.19),p(.63,b,-.17),p(.63,a,-.17),
    [violet,blue,'#220e5c','#391480'],1,[0,0,.46,.42])
  }
  // Three swirling translucent violet-orchid plasma vanes with bright lavender leading arcs & tip crystals.
  for(let j=0;j<3;j++){
   const v=(t,r=0)=>polar(0,cy,.655-.135*t+r,j*tau/3+.24+t*2.05,.040+.165*t)
   for(let i=0;i<14;i++){
    const t=i/14,u=(i+1)/14
    quad(v(t),v(t,.092-.054*t),v(u,.092-.054*u),v(u),[violet,rose,orchid,'#e2b8ff'],1,[.64,.22,.36,.85])
    quad(v(t),v(t,.014),v(u,.014),v(u),i>10?'#ffffff':'#f6a8ff',1.18)
    gQuad(v(t),v(t,.036),v(u,.036),v(u),[orchid,violet,orchid,cream],[.55,0,0,.72])
   }
   const [vx,vy,vz]=v(1)
   gem(vx,vy,vz,.078,.064,.046,'#fff5ff')
   disc(vx,vy,vz+.025,.022,'#ffffff')
   gBurst(vx,vy,vz+.028,.12,.12,orchid,.68,'z',10)
  }
  // Two tilted glowing cosmic comet rings crossing in depth (vivid cyan-ice & luminous orchid-violet).
  for(const s of S){
   const v=(a,r)=>[r*cos(a),cy+.88*r*sin(a),.088+.195*sin(a+s*1.13)]
   for(let j=0;j<40;j++){
    const a=j*tau/40,b=a+tau/40
    quad(v(a,.462),v(a,.485),v(b,.485),v(b,.462),s>0?[blue,ice,aqua,blue]:[violet,'#fff0ff','#ee9eff',violet],1.18)
    gQuad(v(a,.438),v(a,.512),v(b,.512),v(b,.438),s>0?aqua:orchid,[0,.52,.52,0])
   }
   // Blazing comet head + trailing sparkle motes gliding along each orbit.
   const ca=s>0?2.15:-.55
   const [cx0,cy0,cz0]=v(ca,.474)
   spark4(cx0,cy0,cz0,.044,'#ffffff',s>0?aqua:orchid,.82)
   for(let m=1;m<=4;m++){
    const [tx,ty,tz]=v(ca-s*m*.16,.474)
    gBurst(tx,ty,tz,.036-.006*m,.036-.006*m,s>0?ice:orchid,.58-.11*m,'cam',8)
   }
  }
  // Hand-laid terraced violet-peach salt islands. Each shelf tapers into a deep indigo fang underneath.
  const island=(x,y,z,w,h,d,flip=1)=>{
   const edge=(a,f,u)=>[x+w*f*cos(a),y+u*flip*h,z+d*f*sin(a)]
   for(let j=0;j<9;j++){
    const a=tau*j/9,b=a+tau/9,p=edge(a,1,0),q=edge(b,1,0)
    const v=i=>edge(tau*i/9,.77,-.28-.21*randomAt(i%9))
    face([[x,y+h*.12*flip,z],p,q],['#ffc6dc','#fff0ff','#c4c8ff'],[1.06,.82,1.28])
    quad(p,q,v(j+1),v(j),['#fff9f2','#d4b0ff','#7b4ec0','#4d4fb0'],.62+.72*randomAt(j))
    face([v(j),v(j+1),edge(0,.18,-1)],['#6545bc','#fe9399',navy],[.78,.87,.4])
   }
  }
  // Luminous sunset sky ribbon behind the miniature horizon. Clear air remains around it for real depth.
  for(let j=0;j<7;j++){
   const sky=(i,h)=>{
    const a=-1+i*2/7
    return [.414+a*.415,cy-.19+h*(.35-.13*a*a),-.43+.09*a*a]
   }
   quad(sky(j,0),sky(j+1,0),sky(j+1,1),sky(j,1),['#ffe994','#ffb191','#8d52ea','#331584'],1,[.95,.92,.16,.16])
  }
  island(.45,cy-.181,-.421,.393,.091,.052)
  island(.335,cy-.221,-.236,.265,.132,.098)
  island(.16,cy-.251,-.043,.24,.167,.108)
  island(-.105,cy-.306,.074,.165,.137,.123)
  island(-.27,cy-.398,.16,.142,.109,.118)
  island(.512,cy+.314,-.343,.198,.136,.09,-1)
  island(.382,cy+.407,-.265,.176,.089,.074,-1)
  // Broken floating white stone arches in true parallax behind the bore.
  for(const [ax,ay,az,r] of [[.056,cy+.084,-.224,.169],[.192,cy-.111,-.393,.084]]){
   const p=(a,u,d)=>[ax+cos(a)*u*r,ay+sin(a)*u*r,az+d*r]
   for(let j=0;j<7;j++){
    const a=.12+2.94*j/7,b=a+.41
    if(j===5)continue
    for(const s of S)quad(p(a,.67,s*.19),p(a,1,s*.19),p(b,1,s*.19),p(b,.67,s*.19),
     ['#8957be','#ffddc9','#fff9df','#efacbf'])
    for(const rr of [.67,1])quad(p(a,rr,.19),p(a,rr,-.19),p(b,rr,-.19),p(b,rr,.19),rr===1?silver:violet)
    for(const t of [a,b])quad(p(t,.67,.19),p(t,.67,-.19),p(t,1,-.19),p(t,1,.19),steel)
   }
  }
  // Candy-pink corkscrew spire rising from the sunlit salt terrace.
  for(const [sx,sy,sz,r] of [[.27,cy-.127,-.055,.111],[.198,cy-.188,-.084,.06]]){
   const p=t=>[sx+r*(1-t*.87)*sin(7.9*t),sy-r*(1-t*.87)*cos(7.9*t),sz+.04*t]
   for(let j=0;j<15;j++)line(p(j/15),p((j+1)/15),r*(.32-.016*j),j%3?rose:'#ff96b8',r*(.308-.016*j))
   const tip=p(1)
   gem(...tip,.028,.028,.032,cream)
   gBurst(tip[0],tip[1],tip[2]+.02,.07,.07,rose,.55,'cam',8)
  }
  // Tiny sculpted floating silver/gold alien star-skiffs banking through the cosmic vortex!
  function starSkiff(cx,cy0,cz,sc,yawA,bankA,hullCol,wingCol,glowCol){
   const cyw=cos(yawA),syw=sin(yawA),cbk=cos(bankA),sbk=sin(bankA)
   const pt=(lx,ly,lz)=>{
    const bx=lx*sc,by=(ly*cbk-lz*sbk)*sc,bz=(ly*sbk+lz*cbk)*sc
    return [cx+bx*cyw-bz*syw,cy0+by,cz+bx*syw+bz*cyw]
   }
   const nose=pt(1.25,0,0),tail=pt(-1.05,.06,0),topC=pt(.08,.30,0),botC=pt(.02,-.18,0)
   const wL=pt(-.42,.08,1.15),wR=pt(-.42,.08,-1.15),mL=pt(.32,.04,.32),mR=pt(.32,.04,-.32)
   // Sleek faceted delta hull & swept crescent wings.
   face([nose,mL,topC],hullCol,1.22);face([nose,topC,mR],hullCol,1.08)
   face([tail,topC,mL],steel,.82);face([tail,mR,topC],steel,.72)
   face([nose,botC,mL],navy,.55);face([nose,mR,botC],navy,.48)
   face([mL,wL,tail],wingCol,1.15);face([mR,tail,wR],wingCol,.95)
   face([wL,pt(-.78,.04,.55),tail],cream,1.05);face([wR,tail,pt(-.78,.04,-.55)],gold,.95)
   // Luminous cockpit dome & glowing ion thruster wake.
   const ck=pt(.24,.24,0)
   gem(ck[0],ck[1],ck[2],.44*sc,.26*sc,.34*sc,glowCol,6)
   const eng=pt(-1.12,.04,0),wake=pt(-2.35,.04,0)
   gBurst(eng[0],eng[1],eng[2],.55*sc,.55*sc,glowCol,.85,'cam',8)
   gQuad(pt(-1.05,.09,.08),pt(-1.05,-.01,-.08),wake,pt(-2.15,.06,.04),[cream,glowCol,glowCol,glowCol],[.8,.8,0,0])
  }
  starSkiff(-.27,cy+.24,-.04,.062,.32,.42,cream,gold,aqua)
  starSkiff(.33,cy+.15,-.15,.054,2.65,-.36,gold,silver,ice)
  starSkiff(-.15,cy-.17,-.10,.048,-.28,.30,silver,gold,orchid)
  // Chunky floating golden star play-token suspended mid-portal with glowing dotted star trail!
  lathe(-.055,cy+.018,[[0,.038,gold],[.084,.038,rust],[.084,.082,gold],[.072,.092,'#ffd024'],[0,.092]],16)
  for(let j=0;j<5;j++){
   const a0=j*tau/5+PI/2,a1=a0+tau/10
   face([polar(-.055,cy+.018,.062,a0,.094),[-.055,cy+.018,.094],polar(-.055,cy+.018,.024,a1,.094)],cream,1.2)
  }
  gBurst(-.055,cy+.018,.098,.16,.16,gold,.62,'z',12)
  for(let j=1;j<=6;j++){
   const tx=-.012+.043*j,ty=cy+.022+.013*j,tz=.092+.012*j
   gem(tx,ty,tz,.026,.021,.020,cream,4)
   gBurst(tx,ty,tz,.048,.048,gold,.45-.05*j,'cam',8)
  }

  // ===================================================================================================================
  // 4. WALL LINERS, BACK LUNETTE WINDOW WITH RIBBON MONORAIL, AND HANGING PRISMATIC CRYSTAL PENDANTS
  // ===================================================================================================================
  const palette=['#151330','#182346','#22214b','#201232','#362348']
  for(let i=0;i<12;i++){
   const x=-3.98+.731*i
   quad([x,0,-1.883],[x+.731,0,-1.883],[x+.731,5.36,-1.883],[x,5.36,-1.883],
    ['#203f65','#1e345f',palette[i%5],palette[(i+1)%5]],[.55,.78,1,.72])
  }
  for(let i=0;i<9;i++){
   const z=-1.89+i*.472
   quad([4.8,0,z],[4.8,0,z+.472],[4.8,5.43,z+.472],[4.8,5.43,z],
    ['#813554','#ff7b41','#6c203c','#501c46'],[.88,1.15,.72,.47])
  }
  // Lunette window over the demonstration niche: saucer-balcony skyline, twin pale moons & gliding ribbon train!
  {
   const point=(t,r,x)=>[x,2.18+1.43*r*sin(t),.28+1.76*r*cos(t)]
   for(let i=0;i<16;i++){
    const a=PI*i/16,b=a+PI/16
    face([point(a,1,4.787),point(b,1,4.787),[4.787,2.18,.28]],['#6d469e','#3a1e69','#ffbe78'])
    for(const [r,R,x,c] of [[1,1.04,4.72,gold],[1.04,1.15,4.69,plum],[1.15,1.17,4.66,rust]])
     quad(point(a,r,x),point(b,r,x),point(b,R,x),point(a,R,x),c,[.75,1,.5,.85])
   }
   for(const [y,z,r] of [[3.19,.79,.182],[3.004,1.04,.084]]){
    gem(4.748,y,z,.04,r*2,r*2,'#ffe7ce',10)
    gBurst(4.71,y,z,r*1.8,r*1.8,'#ffe6bd',.32,'x',10)
   }
   for(let j=0;j<11;j++){
    const z=-1.126+j*.281,h=.21+.74*randomAt(j+8)*sin(.5+j*.22)
    form([[4.68,2.18,z,.156,.2,plum],[4.68,2.18+h,z,.073,.082,'#a94886'],[4.68,2.29+h,z,.015,.017,cream]],6)
    for(const f of [.5,.88])form([[4.66,2.1+h*f,z,.089,.091,violet],[4.66,2.17+h*f,z,.27,.285,gold],
      [4.66,2.19+h*f,z,.264,.28,'#ffad7a']],5)
   }
   // Elevated gold sky-rail arc & sleek cream-and-cobalt offworld ribbon train gliding across the lunette!
   for(let j=0;j<10;j++){
    const t0=j/10,t1=(j+1)/10,z0=-1.18+2.85*t0,z1=-1.18+2.85*t1
    const y0=2.52+.52*sin(PI*t0),y1=2.52+.52*sin(PI*t1)
    line([4.64,y0,z0],[4.64,y1,z1],.014,gold,.014,4)
   }
   for(let k=0;k<3;k++){
    const tz=.02+k*.30,ty=2.92+.13*cos((k-1)*.55)
    box(4.61,ty,tz,.055,.092,.255,cream,.018)
    box(4.585,ty+.014,tz,.014,.034,.215,cobalt)
    box(4.585,ty-.026,tz,.012,.018,.235,gold)
   }
   box(4.694,2.157,.28,.243,.097,3.91,rust)
  }
  // Hanging prismatic crystal ceiling pendants on a curved bronze-and-gold choir rail (clear above portal & MOTERAY!).
  {
   let last
   const chimeCols=[ice,violet,rose,gold,blue,orchid,aqua]
   for(let j=0;j<=18;j++){
    const a=j*PI/18,x=.92-2.78*cos(a),z=-1.38+1.94*sin(a),y=3.64+.22*sin(a)
    const low=2.84+.30*sin(2.5*a)+.16*randomAt(j+22)
    const c=chimeCols[j%chimeCols.length],p=[x,y,z]
    if(last){
     line(last,p,.056,bronze,.056,6)
     line([last[0],last[1]-.055,last[2]],[p[0],p[1]-.055,p[2]],.022,gold,.022,5)
    }
    if(!(j%3))line(p,[x,5.44,z],.015,steel)
    last=p
    // Brass suspension stem & faceted crown cap.
    line(p,[x,low+.28,z],.018,gold)
    form([[x,y-.07,z,.14,.14,gold],[x,y-.14,z,.17,.17,bronze],[x,y-.18,z,.12,.12,cream]],6)
    // 6-sided faceted prismatic crystal pendant body with brilliant specular ribs & diamond point!
    const tip=[x+.035,low,z],top=[x,y-.17,z],rC=.098
    const corner=(m,t)=>[x+rC*cos(m*tau/6),t,z+rC*sin(m*tau/6)]
    for(let m=0;m<6;m++){
     const u=corner(m,low+.15),v=corner(m+1,low+.15),b=corner(m,y-.21),d=corner(m+1,y-.21)
     face([b,d,top],c,1.1)
     quad(u,v,d,b,[c,m%2?cream:ice,plum,c],[1.38,1.05,.42,.66])
     face([tip,u,v],[cream,c,ice],m%2?1.25:.82)
    }
    // Glowing inner crystal core flare on alternate brightest prisms.
    if(j%2===0)gBurst(x,(low+y-.18)*.5,z,.13,(y-low)*.34,c,.46,'cam',8)
    // Three dramatic tapered golden & ice-cyan volumetric light shafts pouring onto the floor!
    if(j===3||j===9||j===14){
     const shaftCol=j===9?ice:gold
     for(const s of S){
      gQuad([x-.06,low+.08,z],[x+.06,low+.08,z],[x+.52,.015,z+.38*s],[x-.34,.015,z+.38*s],shaftCol,[.32,.22,0,0])
     }
     gBurst(x,.014,z,.72,.82,shaftCol,.42,'flat',12)
     drop(x,.011,z,.58,.66,c,.38)
    }
   }
  }

  // ===================================================================================================================
  // 5. SATIN INDIGO FLOOR, RADIATING PORTAL LIGHT POOLS & WARM SUNLIT BRASS DECK INLAYS ALONG RIGHT BALUSTRADE
  //    Aisle z = +0.52..+2.38 remains 100% flat, wide open and walkable!
  // ===================================================================================================================
  for(let i=0;i<11;i++)for(let j=0;j<7;j++){
   const x=-3.4+i*.748,z=-1.40+j*.604
   quad([x-.372,.003,z-.30],[x+.372,.003,z-.30],[x+.372,.003,z+.30],[x-.372,.003,z+.30],
    [navy,'#483775',i>7?'#823754':'#332958','#4d407f'],.74+.42*randomAt(i+j*127))
  }
  // Inset curved brass orbit arcs sweeping around the hero console.
  for(const r of [1.59,2.13])for(let j=0;j<26;j++){
   const p=(i,w)=>[cos(i*.141-.27)*r,.006,sin(i*.141-.27)*(r*.76+w)]
   quad(p(j,0),p(j+1,0),p(j+1,.020),p(j,.020),gold,[.48,.82,.94,.52])
  }
  // Prismatic refracted light lozenges + radiating lavender/cyan rim light pools spilling across the floor!
  for(let i=0;i<26;i++){
   const x=-1.75+randomAt(i+72)*4.1,z=.56+randomAt(i+106)*1.48,c=[orchid,aqua,rose,'#b894ff',gold][i%5]
   quad([x-.16,.008,z],[x,.008,z-.115],[x+.16,.008,z],[x,.008,z+.115],c,1,[.18,.44,.66,.22])
  }
  // Radiating lavender, violet & electric-cyan floor rim pools spilling out from the Gyreway portal bore!
  gBurst(.02,.011,.68,1.95,1.15,violet,.54,'flat',16)
  gBurst(.02,.012,.84,1.35,.82,orchid,.48,'flat',14)
  gBurst(.02,.013,.96,.95,.54,aqua,.44,'flat',14)
  gBurst(-.95,.012,.72,.68,.46,aqua,.36,'flat',12)
  gBurst(1.05,.012,.78,.68,.46,gold,.32,'flat',12)
  drop(.01,.009,.11,1.98,1.09,violet,.92)
  drop(.03,.012,.08,1.86,.93,ink,1)
  card(0,.014,0,2.55,1.058,ink)

  // Warm sunlit brass deck inlays & electric-cyan curb rail along the right aisle balustrade (flush on floor, zero clutter!).
  {
   // Continuous cobalt & electric-cyan glowing curb inlay rail along right edge of open aisle (z = +2.31).
   quad([-2.95,.008,2.27],[4.15,.008,2.27],[4.15,.008,2.37],[-2.95,.008,2.37],cobalt,1.1)
   quad([-2.95,.010,2.295],[4.15,.010,2.295],[4.15,.010,2.345],[-2.95,.010,2.345],aqua,1.25)
   gQuad([-2.95,.012,2.22],[4.15,.012,2.22],[4.15,.012,2.38],[-2.95,.012,2.38],aqua,[0,0,.55,.55])
   // Flush warm sunlit brass deck border strips & segmented brass floor inlays beside the balustrade.
   quad([-2.90,.007,2.14],[4.05,.007,2.14],[4.05,.007,2.20],[-2.90,.007,2.20],gold,[.9,1.2,1.1,.85])
   quad([-2.90,.007,1.86],[4.05,.007,1.86],[4.05,.007,1.895],[-2.90,.007,1.895],amber,[.8,1.1,1.0,.75])
   for(let i=0;i<14;i++){
    const sx=-2.65+i*.48
    quad([sx-.18,.0065,1.91],[sx+.18,.0065,1.91],[sx+.18,.0065,2.12],[sx-.18,.0065,2.12],
     [amber,gold,cream,gold],.85+.22*sin(i*.9))
   }
   gBurst(-.2,.011,2.05,2.2,.45,gold,.26,'flat',14)
   // Balustrade rim polish hugging A2/I's existing y=1.30 tabletop west edge (z = +2.385, strictly in seams between cast cards!).
   box(-.64,1.296,2.384,2.54,.024,.026,cobalt)
   box(-.64,1.302,2.374,2.52,.012,.014,aqua)
   gQuad([-1.90,1.304,2.364],[.62,1.304,2.364],[.62,1.304,2.392],[-1.90,1.304,2.392],aqua,[.58,.58,0,0])
   // Slim brass knuckle-joint posts cleanly tucked in the 2cm gaps between A2/I's colored prism panels!
   for(let i=0;i<=10;i++){
    const px=-1.89+i*.25
    box(px,1.425,2.388,.020,.265,.024,gold,.004)
    box(px,1.560,2.388,.030,.024,.030,cream,.005)
    box(px,1.304,2.388,.028,.026,.028,amber,.005)
   }
   line([-1.89,1.552,2.388],[.61,1.552,2.388],.009,gold,.009,5)
   // Warm sunlit brass deck slat inlays flush on A2/I's y=1.302 top surface (clear of cards & pink near post!).
   for(let i=0;i<10;i++){
    const sx=-1.755+i*.25
    quad([sx-.11,1.302,2.47],[sx+.11,1.302,2.47],[sx+.11,1.302,3.26],[sx-.11,1.302,3.26],
     ['#ffdf8a',cream,'#f5b548',gold],.92+.18*cos(i*.8))
    quad([sx+.114,1.303,2.47],[sx+.128,1.303,2.47],[sx+.128,1.303,3.26],[sx+.114,1.303,3.26],bronze,.85)
   }
   box(-.64,1.298,3.306,2.52,.020,.020,aqua)
  }

  // ===================================================================================================================
  // 6. LEFT WALL GYREWAY DISPLAY BAYS (BOXED PORTAL KITS) & ANGLED HAND-CONTROLLER DEMO PODS
  // ===================================================================================================================
  const chips=[aqua,'#ff6736','#fb50b8',gold]
  function sample(x,y,z,r,c,withGlow=true){
   lathe(x,y,[[.70*r,z-.016,ink],[r,z-.016,steel],[r,z+.026,copper],[.86*r,z+.035,aqua,1.2],
       [.78*r,z+.036,violet],[.69*r,z+.006]],14)
   island(x,y-.37*r,z-.021,r*.64,r*.32,r*.24)
   gem(x+r*.16,y-.27*r,z-.02,r*.39,r*.77,r*.26,c,5)
   disc(x-r*.24,y+.21*r,z-.018,.16*r,cream)
   disc(x+.88*r,y-.45*r,z+.038,r*.19,gold)
   if(withGlow){
    gRing(x,y,z+.039,.72*r,.96*r,ice,aqua,.52,0,18)
    gBurst(x,y,z+.020,.55*r,.55*r,violet,.34,'z',10)
   }
  }
  // Warm amber-lit display shelf rail + glowing persimmon underside strip.
  box(-1.777,1.32,-1.684,3.38,.074,.40,copper,.025)
  panel(-1.777,1.34,-1.480,3.34,.044,gold)
  box(-1.777,1.278,-1.65,3.32,.018,.26,amber)
  gQuad([-3.42,1.26,-1.84],[ -.12,1.26,-1.84],[-.12,.72,-1.84],[-3.42,.72,-1.84],amber,[.34,.34,0,0])
  // Five sleek standing navy & gold boxed GYREWAY portal kits with overhead warm brass spot hoods!
  for(let j=0;j<5;j++){
   const x=-3.05+j*.645,c=chips[j%4]
   box(x,1.799,-1.813,.598,.870,.104,navy)
   for(const s of S){
    box(x+s*.281,1.792,-1.681,.040,.854,.250,navy)
    box(x+s*.280,2.189,-1.681,.054,.072,.260,gold)
    box(x+s*.296,1.792,-1.564,.014,.84,.018,gold)
    line([x+s*.124,2.203,-1.69],[x+s*.096,2.312,-1.69],.022,gold)
   }
   // Side-spine golden ringed-planet icon on the guest-facing left flank of each carton.
   discX(x-.303,1.86,-1.68,.042,gold,10)
   line([x-.307,1.832,-1.742],[x-.307,1.888,-1.618],.008,cream,.008,4)
   line([x-.114,2.314,-1.69],[x+.114,2.314,-1.69],.024,gold)
   box(x,1.494,-1.657,.588,.264,.266,ink,.022)
   box(x,2.202,-1.657,.596,.034,.266,steel)
   box(x,1.374,-1.525,.316,.060,.052,c,.014)
   gBurst(x,1.374,-1.494,.18,.045,c,.38,'z',8)
   mark(x,1.513,-1.518,.548,.179)
   sample(x,1.91,-1.626,.252,c,true)
   // Angled overhead brass spot-hood canopy casting warm amber light cone onto each kit!
   form([[x,2.392,-1.637,.44,.32,copper],[x,2.453,-1.678,.43,.365,gold],[x,2.939,-1.811,.345,.118,navy]])
   card(x,2.388,-1.639,.37,.21,cream)
   gBurst(x,2.38,-1.64,.22,.16,gold,.48,'flat',10)
   gQuad([x-.18,2.38,-1.62],[x+.18,2.38,-1.62],[x+.31,1.88,-1.52],[x-.31,1.88,-1.52],gold,[.34,.34,0,0])
  }

  // Sculpted GameCube-era ergonomic twin-grip hand controller (vivid cobalt & tangerine pods + kid's held controller!).
  function controller(x,y,z,r,c,emitGlow=true){
   // Contoured winged center chassis + glossy upper ridge.
   gem(x,y,z,r*2.05,r*1.06,r*.72,c,10)
   gem(x,y+.18*r,z+.16*r,r*1.65,r*.48,r*.44,c,8)
   // Swept ergonomic twin palm grips with dark rubber inner pads & contoured tips.
   for(const s of S){
    line([x+s*r*.66,y+.04*r,z],[x+s*r*.90,y-r*.42,z+r*.15],r*.46,c,r*.36,7)
    line([x+s*r*.90,y-r*.42,z+r*.15],[x+s*r*.84,y-r*.92,z+r*.28],r*.36,c,r*.22,7)
    gem(x+s*r*.84,y-r*.94,z+r*.29,r*.38,r*.32,r*.34,c,6)
    line([x+s*r*.64,y-.20*r,z+.10*r],[x+s*r*.72,y-.74*r,z+.22*r],r*.14,navy,r*.10,5)
   }
   // Recessed dark socket & oversized faceted pearl-ceramic octagonal thumb rocker on upper-left!
   disc(x-r*.46,y+.10*r,z+r*.395,r*.38,ink,12)
   lathe(x-r*.46,y+.11*r,[[r*.34,z+r*.40,navy],[r*.30,z+r*.46,silver],[r*.28,z+r*.54,cream,1.15],[0,z+r*.54]],8)
   // Crisp golden ringed-planet emblem on center bridge.
   disc(x,y-.22*r,z+r*.365,r*.14,gold,8)
   line([x-.22*r,y-.28*r,z+r*.38],[x+.22*r,y-.16*r,z+r*.38],r*.035,cream,r*.035,4)
   // Four tactile glowing cyan & gold action buttons in dark bezel collars on right shoulder!
   const btns=[[.28,.16,aqua],[.52,.22,ice],[.42,-.04,gold],[.66,.02,aqua]]
   for(const [bx,by,bc] of btns){
    const ux=x+bx*r,uy=y+by*r,uz=z+r*.395
    disc(ux,uy,uz,r*.135,ink,8)
    disc(ux,uy,uz+r*.025,r*.105,bc,8)
    if(emitGlow)gBurst(ux,uy,uz+r*.045,r*.20,r*.20,bc,.42,'z',8)
   }
  }

  // Lower-left angled hand-controller demo pod & world-cartridge tester bay (cantilevered over clear floor).
  {
   const x=-2.29
   form([[x,.44,-1.493,1.06,.73,plum],[x,.66,-1.176,1.22,1.195,copper],
         [x,.702,-1.177,1.245,1.16,navy],[x,1.21,-1.67,1.20,.18,gold]],0,.034)
   // Crisp gold outer picture-frame trim rails flanking the angled pod cabinet.
   for(const s of S){
    line([x+s*.61,.71,-.60],[x+s*.59,1.20,-1.58],.024,gold,.024,5)
    box(x+s*.612,.68,-.88,.026,.042,.60,gold)
   }
   box(x,.692,-.697,1.245,.046,.168,gold)
   box(x,.687,-.572,1.19,.036,.098,cream)
   gQuad([x-.58,.66,-.52],[x+.58,.66,-.52],[x+.58,.46,-.52],[x-.58,.46,-.52],gold,[.32,.32,0,0])
   // Palm-sized playable mini-Gyreway with tiny brass stand & glowing violet-cyan vortex!
   box(x-.367,.828,-1.04,.24,.044,.16,copper,.014)
   box(x-.367,.848,-1.04,.21,.014,.13,gold,.008)
   sample(x-.367,1.018,-1.045,.176,rose,true)
   // Three chunky collectible arched world cartridges + 1 glowing empty cyan socket (j === 3)!
   const cartTop=[ice,'#ff7a3c',emerald,aqua]
   for(let j=0;j<4;j++){
    const u=x-.067+j*.181,c=chips[j]
    box(u,.825,-.902,.168,.064,.186,ink,.012)
    box(u,.808,-.795,.165,.024,.026,j===3?aqua:steel)
    if(j===3){
     // Glowing backlit empty cyan socket (matches the cartridge active in the hero sled!).
     box(u,.858,-.902,.142,.014,.152,aqua,.01)
     box(u,.862,-.902,.108,.010,.118,ice,.008)
     gBurst(u,.878,-.902,.11,.11,aqua,.62,'flat',10)
     continue
    }
    // Chunky arched crystal-capped cartridge shell + 5 gold contact teeth + distinct miniature world diorama!
    form([[u,.885,-.956,.162,.116,c],[u,1.102,-.983,.166,.136,navy],[u,1.162,-.99,.072,.082,cartTop[j]]],0,.011)
    for(let i=-2;i<=2;i++)box(u+i*.028,.876,-.876,.016,.064,.022,gold)
    island(u,.958,-.875,.075,.037,.032)
    if(j===0){
     // Ice crystal spire world cartridge
     gem(u,1.032,-.866,.056,.158,.048,ice,5)
     gem(u-.036,1.005,-.866,.032,.10,.034,aqua,4)
     gem(u+.036,1.002,-.866,.030,.09,.034,cream,4)
    }else if(j===1){
     // Desert sandstone twin-arch cartridge
     box(u-.032,1.01,-.868,.024,.10,.032,'#ff7434')
     box(u+.032,1.01,-.868,.024,.10,.032,'#ff7434')
     box(u,1.062,-.868,.088,.028,.034,gold,.008)
    }else{
     // Lush emerald-gold jungle tower cartridge
     gem(u,1.028,-.866,.068,.135,.052,emerald,6)
     gem(u,1.078,-.866,.056,.064,.044,gold,5)
    }
   }
   // Angled lower controller demo pods: vivid cobalt (left) & tangerine (right) ergonomic controllers!
   for(const s of S){
    const u=x+s*.291,cCol=s<0?cobalt:'#ff551e'
    box(u,.775,-.642,.466,.188,.122,ink,.027)
    box(u,.680,-.565,.448,.056,.100,gold,.023)
    box(u,.766,-.586,.428,.018,.048,s<0?aqua:amber)
    gBurst(u,.765,-.55,.24,.12,s<0?aqua:amber,.34,'z',10)
    controller(u,.820,-.524,.178,cCol,true)
   }
  }

  // ===================================================================================================================
  // 7. DISTANT LOCK-AND-KEY DEMO DAIS & SHELF BOXES (toys42 — stays visible even if People are hidden!)
  // ===================================================================================================================
  {
   box(4.528,.072,-.074,.512,.137,3.307,plum,.044)
   box(4.534,.150,-.074,.504,.033,3.307,copper,.022)
   // Chunky mechanical numeral lock ("1   3") with copper shackle & glowing amber dial backlight.
   box(4.501,.543,-1.116,.408,.756,.914,ink,.057)
   for(const s of S){
    const u=-1.116+s*.204
    form([[4.308,.326,u,.168,.342,rust],[4.308,.394,u,.238,.346,navy],
     [4.308,.707,u,.238,.346,steel],[4.308,.761,u,.154,.340,steel]],6)
    for(let j=0;j<5;j++)box(4.196,.359,u+.044*(j-2),.026,.040,.020,gold)
    for(const yy of [.24,.854])gem(4.278,yy,u+.138*s,.086,.080,.088,gold)
   }
   gBurst(4.16,.562,-1.116,.38,.18,gold,.30,'x',10)
   g.plate('gy-drum',192,92,(a,w,h)=>word(a,'1   3',w*.5,h*.51,78,'#ffbd26','#391529',4),-1.116,.562,4.177,.66,.279,0)
   for(let j=0;j<8;j++){
    const p=t=>[4.497,.901+.254*sin(t*PI/8),-1.11+.278*cos(t*PI/8)]
    line(p(j),p(j+1),.038,gold)
   }
   // Shallow warm-lit upper wall shelf behind the lock stocked with 4 tiny colorful puzzle-lock houses (matching 04.png!).
   box(4.62,1.26,-.82,.34,.055,1.56,copper,.015)
   box(4.62,1.29,-.82,.32,.014,1.52,gold)
   gBurst(4.48,1.38,-.82,.75,.28,gold,.26,'x',10)
   for(let k=0;k<4;k++){
    const lz=-1.36+k*.36,hc=k<2?rose:cobalt,tc=k<2?gold:aqua
    box(4.59,1.46,lz,.20,.30,.28,hc,.018)
    box(4.59,1.64,lz,.18,.08,.24,k<2?copper:navy,.014)
    box(4.48,1.45,lz,.02,.14,.14,ink,.01)
    discX(4.466,1.45,lz,.045,tc,8)
   }
  }

  // ===================================================================================================================
  // 8. ALIEN VISITORS IN people2 (toggles cleanly with People button; aisle & plaque sightlines 100% clear!)
  // ===================================================================================================================
  peopleMode=true
  const lilac='#d89cf2',orchidSkin='#f4c6ff',mulberry='#8545a8',pupil='#0d1032'
  // Curious lavender alien kid in mustard-gold hooded jacket aiming a glowing cobalt Gyreway controller at the portal!
  {
   const x=-1.514,z=.019
   drop(x,.019,z,.41,.30,ink,.95)
   // Planted indigo trousers & chunky rust-and-gold boots.
   for(const s of S){
    const u=x+.105*s
    line([u,.095,z+s*.05],[x+.076*s,.39,z],.056,navy,.085)
    gem(u+.014,.061,z+s*.05,.186,.112,.130,rust,6)
    gem(u+.034,.068,z+s*.05,.176,.076,.132,gold,6)
   }
   // Padded mustard-gold hooded jacket with cinched bronze waist belt, hip pouch & folded draped hood!
   form([[x,.285,z,.382,.338,cream],[x,.312,z,.406,.344,gold],[x,.478,z,.288,.246,bronze],
    [x,.516,z,.294,.256,rust],[x,.542,z,.314,.278,gold],[x,.735,z,.362,.326,'#ff931e'],
    [x,.824,z,.238,.228,gold]],8)
   box(x+.076,.566,z+.138,.020,.372,.024,cream)
   // Belt buckle & cute leather satchel pouch on the kid's hip.
   box(x+.145,.500,z+.02,.042,.056,.068,gold,.008)
   box(x-.11,.465,z+.145,.11,.12,.075,copper,.018)
   box(x-.11,.515,z+.155,.11,.03,.080,gold,.01)
   // Sculpted draped mustard hood behind the neck.
   gem(x-.124,.772,z,.322,.232,.348,gold,8)
   gem(x-.075,.792,z,.255,.165,.285,cream,7)
   line([x,.788,z],[x+.034,.958,z],.074,mulberry,.054)
   // Broad triangular lilac-lavender alien head tilted eagerly up toward the floating token!
   form([[x+.058,.896,z,.174,.142,mulberry],[x+.042,.952,z,.324,.270,lilac],
    [x+.010,1.074,z,.482,.384,lilac],[x-.020,1.176,z,.302,.276,orchidSkin]],8)
   for(const s of S){
    // Three swept-back fin lobes per side (upper crest, mid ear-fin, lower cheek-fin).
    for(let j=0;j<3;j++){
     line([x-.042,1.125-.062*j,z+s*(.080+.015*j)],[x-.325-.052*j,1.128-.096*j,z+s*(.188-.01*j)],
       .102-j*.018,j===2?mulberry:j===1?lilac:orchidSkin,.008,6)
    }
    // Huge expressive side-set almond eyes with dark lashes, icy sclera, deep violet pupil & twin catchlights!
    const u=x+.158,v=z+s*.118
    gem(u,1.066,v,.148,.096,.112,ink)
    gem(u+.008,1.071,v+.022*s,.124,.078,.098,'#c6f0ff')
    gem(u+.039,1.084,v+.044*s,.074,.076,.076,pupil)
    gem(u+.059,1.106,v+.073*s,.020,.021,.019,ice,4)
    gem(u+.052,1.072,v+.070*s,.011,.011,.011,'#ffffff',4)
    // Raised mustard-gold jacket sleeves with cream cuffs & lilac three-fingered hands gripping the controller!
    const elbow=[x+.086,.575,z+s*.200],wrist=[x+.268,.750,z+.098*s]
    line([x+.058,.735,z+s*.110],elbow,.086,gold,.076,7)
    line(elbow,wrist,.086,gold,.052,7)
    line([x+.206,.696,z+s*.126],wrist,.069,cream,.060)
    gem(...wrist,.102,.100,.108,lilac)
   }
   // Excited open happy grin!
   gem(x+.196,.980,z+.068,.082,.052,.084,pupil)
   gem(x+.206,.968,z+.072,.048,.024,.052,'#ff78a8')
   // Glowing cobalt-blue Gyreway hand controller aimed straight at the portal + soft radial cyan uplight in people2!
   controller(x+.286,.780,z+.016,.110,cobalt,false)
   for(let j=0;j<10;j++){
    const a0=tau*j/10,a1=tau*(j+1)/10
    face([[x+.28,.82,z+.075],[x+.28+.18*cos(a0),.82+.18*sin(a0),z+.075],[x+.28+.18*cos(a1),.82+.18*sin(a1),z+.075]],
     aqua,1.1,[.36,0,0])
   }
  }
  // Distant coral tripod kid testing the numeral lock & tall ivory-coated attendant holding the glowing puzzle key!
  {
   const joint=(a,b,c,r)=>line(a,b,r,c,r*.78,6)
   const coral='#ff6555',x=4.403,z=-.225,y=.661
   drop(x,.172,z,.284,.406,ink,.96)
   gem(x,y,z,.298,.332,.324,coral,8)
   for(const i of [-1,0,1]){
    const foot=[x+(i?.067:-.094),.208,z+i*.291],knee=[foot[0]-.033,.399,z+.203*i]
    joint([x,y-.035,z],knee,coral,.05);joint(knee,foot,coral,.043)
    gem(...foot,.12,.066,.121,rust)
    const a=x-(i?0:.062),b=.972+.067*cos(i*2)-.043*i,d=z+.204*i
    line([x,y+.056,z],[a,b,d],.047,coral,.022)
    gem(a,b,d,.158,.154,.232,coral)
    gem(a-.066,b,d,.086,.114,.155,cream)
    gem(a-.093,b,d-.011,.058,.078,.082,pupil)
    gem(a-.119,b+.016,d-.026,.020,.026,.020,ice,4)
   }
   joint([x,y,z],[x-.064,.607,z-.224],coral,.039)
   joint([x-.064,.607,z-.224],[4.275,.733,-.785],coral,.033)
   joint([x,y,z],[x-.112,.812,.056],coral,.037)
   // Tall ivory-coated long-necked attendant demonstrating the glowing faceted golden puzzle key.
   const a=4.536,b=.912
   drop(a,.174,b,.234,.422,ink,.95)
   for(const s of S){
    joint([a,.862,b+.075*s],[a,.211,b+.121*s],navy,.083)
    gem(a-.032,.21,b+.123*s,.186,.09,.115,ink)
   }
   form([[a,.372,b,.321,.561,'#ffe6ce'],[a,.878,b,.28,.35,silver],[a,1.118,b,.186,.235,cream],
    [a,1.345,b,.261,.411,'#fff8e2'],[a,1.411,b,.177,.188,cream]],8)
   line([a,1.396,b],[a-.046,1.731,b-.081],.075,lilac,.053)
   line([a-.167,.382,b-.059],[a-.096,1.106,b],.014,coral)
   line([a-.096,1.106,b],[a-.137,1.346,b-.124],.015,coral)
   form([[a-.068,1.637,b-.109,.188,.176,mulberry],[a-.049,1.794,b-.059,.354,.520,lilac],
    [a-.023,1.895,b,.264,.332,orchidSkin]],8)
   for(const s of S){
    gem(a-.186,1.763,b-.089+s*.12,.092,.060,.125,ink)
    gem(a-.217,1.775,b-.108+s*.12,.036,.030,.062,ice)
    const e=[a-.081,1.072,b+s*.207],p=[a-.247,s<0?1.318:1.003,b-.486]
    joint([a,1.316,b+s*.149],e,cream,.064)
    joint(e,p,cream,.052)
    gem(...p,.128,.096,.098,lilac)
   }
   const kp=i=>[4.26,1.471+.136*sin(i*tau/8),.404+.136*cos(i*tau/8)]
   for(let j=0;j<8;j++)line(kp(j),kp(j+1),.025,gold)
   line([4.26,1.358,.399],[4.26,1.113,.408],.026,gold)
   box(4.257,1.161,.361,.066,.066,.092,gold)
   gem(4.26,1.47,.405,.112,.168,.168,aqua,5)
   // Radiant golden key-jewel halo (lives in people2 alpha so it hides cleanly with the attendant!).
   for(let j=0;j<10;j++){
    const a0=tau*j/10,a1=tau*(j+1)/10
    face([[4.22,1.47,.405],[4.22,1.47+.28*sin(a0),.405+.28*cos(a0)],[4.22,1.47+.28*sin(a1),.405+.28*cos(a1)]],
     gold,1.2,[.58,0,0])
   }
  }
  peopleMode=false

  // Mount merged batches: toys42 (opaque, transparent, additive) + people2 (opaque, transparent).
  const meta=[
   [g,3,false,false,'Gyreway • stepped gate and choir'],
   [g,4,true,false,'Gyreway • glass and light'],
   [g,3,true,true,'Gyreway • vortex, cyan tracks and prism glow'],
   [gPeople,3,false,false,'Gyreway • alien visitors'],
   [gPeople,4,true,false,'Gyreway • visitor shadows and uplight']
  ]
  batches.forEach(({p,c,i},layer)=>{
   if(!p.length)return
   const [rigTarget,stride,trans,addBlend,label]=meta[layer]
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(c,stride))
   geo.setIndex(i)
   const mat=addBlend
    ?new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
    :new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:trans,depthWrite:!trans})
   if(trans&&!addBlend)mat.forceSinglePass=true
   rigTarget.mesh(geo,mat,0,0,0,1,1,1).name=label
  })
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
   const f=-.3+2.1*randomAt(i+1), cr=.07+.5*(f-fm)/2.27, rad=cr*Math.sqrt(randomAt(i+2)), an=randomAt(i+3)*2*PI
   const sz=(.02+.035*randomAt(i+4))*(.7+.5*(f-fm)/2.3)
   K('box',f,by+rad*sin(an),rad*cos(an),sz,sz,sz,['#fff2d6','#ffb547','#ff4fa0','#9bd2ff'][i%4],true,randomAt(i)*3,randomAt(i+8)*3,0)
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
    const out=.02+.18*k*randomAt(seed), sz=vs*(.8-.55*k)
    K('box',f-out*.8,u+(randomAt(seed+1)-.5)*.2*k,l+(randomAt(seed+2)-.5)*.2*k,sz,sz,sz,k<.5?'#ffb547':randomAt(seed+3)<.5?'#ff4fa0':'#fff2d6',true,randomAt(seed)*3,randomAt(seed+5)*3,randomAt(seed+9)*3)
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
  const g=rig('toys42',33,F2,42.12),{K,plate,mesh}=g
  const ink='#14132f',blue='#39427c',lapis='#676ab4',navy='#232550',plum='#573069',
        hot='#ff6a11',peach='#ffb14b',red='#d93613',lime='#bbff13',ice='#78fffc',
        gold='#f69e21',brass='#ffd147',butter='#fff094',teal='#19bfbe',cream='#fff0b9',
        pink='#ff4fa0',rose='#ff92cf',jade='#47b85e',moss='#8fd13b',marigold='#ff9d12'
  const by=.918, tau=2*PI
  // Local (east, up, north). Three shared vertex-color batches (+1 draw call):
  //  0: opaque enamel/rubber/foil/courier   1: RGBA haze & contact AO   2: additive emitter & sparkle glow
  const batches=[0,1,2].map(()=>({pos:[],rgb:[],idx:[]})),inks=new Map()
  const identity=p=>p
  let frame=identity
  const getInk=c=>{if(!inks.has(c))inks.set(c,new T.Color(c));return inks.get(c)}
  function face(v,c,k=1,alpha){
   const col=getInk(c),{pos,rgb,idx}=batches[alpha==null?0:1],start=pos.length/3
   for(let i=0;i<v.length;i++){
    const [x,y,z]=frame(v[i]),b=Array.isArray(k)?k[i]:k
    pos.push(x,y,-z)
    rgb.push(col.r*b,col.g*b,col.b*(.18+.82*b)+.022*Math.max(0,1-b))
    if(alpha!=null)rgb.push(Array.isArray(alpha)?alpha[i]:alpha)
    if(i>1)idx.push(start,start+i-1,start+i)
   }
  }
  function gFace(v,c,k=1){
   const col=getInk(c),{pos,rgb,idx}=batches[2],start=pos.length/3
   for(let i=0;i<v.length;i++){
    const [x,y,z]=frame(v[i]),b=Array.isArray(k)?k[i]:k
    pos.push(x,y,-z)
    rgb.push(col.r*b,col.g*b,col.b*b)
    if(i>1)idx.push(start,start+i-1,start+i)
   }
  }
  function gBurst(cx,cy,cz,rx,ry,c,k=.85,mode='cam',n=10){
   for(let i=0;i<n;i++){
    const a0=i*tau/n,a1=(i+1)*tau/n
    const pt=a=>{
     if(mode==='flat')return [cx+rx*cos(a),cy,cz+ry*sin(a)]
     if(mode==='x')return [cx,cy+ry*sin(a),cz+rx*cos(a)]
     if(mode==='z')return [cx+rx*cos(a),cy+ry*sin(a),cz]
     const ca=rx*cos(a),sa=ry*sin(a)
     return [cx-.75*ca,cy+sa,cz+.66*ca]
    }
    gFace([[cx,cy,cz],pt(a0),pt(a1)],c,[k,0,0])
   }
  }
  // Crisp crossed low-poly 4-point retro sparkle star + additive halo (zero sprites).
  function spark4(cx,cy,cz,r,coreCol='#ffffd4',haloCol=lime,haloK=.72){
   for(const [ux,uz] of [[-.75,.66],[.66,.75]]){
    const p=(u,v)=>[cx+ux*u*r,cy+v*r,cz+uz*u*r]
    for(const d of [-1,1])for(const s of [-1,1]){
     face([p(0,0),p(d,0),p(.2*d,.2*s),p(0,s*1.25)],coreCol,1.15)
    }
   }
   gBurst(cx,cy,cz,r*1.85,r*1.95,haloCol,haloK,'cam',8)
  }
  function octa(cx,cy,cz,rx,ry,rz,topCol,botCol,rot=0){
   const cr=cos(rot),sr=sin(rot)
   const ring=Array.from({length:4},(_,i)=>{
    const a=i*PI/2+.4,lx=rx*cos(a),lz=rz*sin(a)
    return [cx+lx*cr-lz*sr,cy,cz+lx*sr+lz*cr]
   })
   const top=[cx,cy+ry,cz],bot=[cx,cy-ry,cz]
   for(let i=0;i<4;i++){
    const n=(i+1)%4
    face([ring[i],ring[n],top],topCol,[.95,1.15,.78,1.02][i])
    face([ring[n],ring[i],bot],botCol,[.62,.76,.5,.68][i])
   }
  }
  function shell(rows,cuts,shine=.2){
   const rings=rows.map(([x,y,z,w,d])=>{const r=Math.min(cuts,w/2,d/2),a=w/2,b=d/2
    const corners=r?[[a-r,b],[-a+r,b],[-a,b-r],[-a,r-b],[r-a,-b],[a-r,-b],[a,r-b],[a,b-r]]:[[a,b],[-a,b],[-a,-b],[a,-b]]
    return corners.map(([dx,dz])=>[x+dx,y,z+dz])})
   face(rings[0],rows[0][5],.37)
   for(let i=1;i<rows.length;i++){
    const A=rings[i-1],B=rings[i]
    for(let j=0;j<A.length;j++){
     const n=(j+1)%A.length,k=A.length===4?[.92,.51,.51,.79][j]:[.97,1.2,.51,.4,.49,.58,.78,1.09][j]
     face([A[j],A[n],B[n],B[j]],rows[i-1][5],[k-shine,k-shine,k,k])
    }
   }
   face(rings.at(-1),rows.at(-1)[5],1.12)
  }
  const box=(x,y,z,w,h,d,c,r=0)=>shell([[x,y-h/2,z,w,d,c],[x,y+h/2,z,w,d,c]],r)
  // Profile along the axle, or upright. A row's paint runs to the next row.
  function turn(x,y,z,profile,N=12,up=false){
   const point=([h,r],a)=>up?[x+r*sin(a),y+h,z+r*cos(a)]:[x+h,y+r*sin(a),z+r*cos(a)]
   for(let j=0;j<N;j++){
    const a=j*tau/N,b=(j+1)*tau/N,k=.75+.33*sin(a+.27)+.16*cos(a+.4)
    for(let i=1;i<profile.length;i++){
     const A=profile[i-1],B=profile[i],s=A[3]??k
     const v=[point(A,a)]
     if(A[1])v.push(point(A,b))
     v.push(point(B,b))
     if(B[1])v.push(point(B,a))
     face(v,A[2],s)
    }
   }
  }
  const drop=(x,y,z,w,d,c,opacity)=>{
   const p=a=>[x+w*cos(a),y,z+d*sin(a)]
   for(let j=0;j<14;j++)face([[x,y,z],p(j*tau/14),p((j+1)*tau/14)],c,1,[opacity,0,0])
  }
  // Variable-width curved sections. Transport the profile perpendicular to
  // each chord so the two open handles and their rubber sleeves stay joined.
  function pipe(rows,N,axis,opacity,additive=false){
   let last
   for(let i=0;i<rows.length;i++){
    const [x,y,z,r]=rows[i],A=rows[Math.max(i-1,0)],B=rows[Math.min(i+1,rows.length-1)]
    const tangent=new T.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize()
    const ref=tangent.clone().cross(axis).lengthSq()>1e-5?axis:(axis===Y3?X3:Y3)
    const n=tangent.clone().cross(ref).normalize(),m=n.clone().cross(tangent)
    const next=Array.from({length:N},(_,j)=>{const a=j*tau/N,l=r*cos(a),h=r*sin(a)
     return [x+m.x*l+n.x*h,y+m.y*l+n.y*h,z+m.z*l+n.z*h]})
    if(last)for(let j=0;j<N;j++){
     const v=(j+1)%N,a=(j+.5)*tau/N,k=.73+.33*(m.y*cos(a)+n.y*sin(a))+.17*(m.x*cos(a)+n.x*sin(a))
     const paint=rows[i-1][4],col=Array.isArray(paint)?paint[j]:paint,sh=rows[i-1][5]??k
     if(additive)gFace([last[j],last[v],next[v],next[j]],col,sh)
     else face([last[j],last[v],next[v],next[j]],col,sh,opacity)
    }
    last=next
   }
  }
  const rod=(a,b,r,c,axis=Y3)=>pipe([[...a,r,c],[...b,r]],5,axis)

  // ---- 1. Stepping-stone garden plaza (artTuggle footprint only, 100% unobstructed) ----
  // Subtle flush beveled peacock-jade tile seams & sunlit apricot dapples around plinth base.
  for(const z of [-.98,-.34,.34,.98])face([[-.66,.004,z-.012],[1.14,.004,z-.012],[1.14,.004,z+.012],[-.66,.004,z+.012]],'#195a63',.85,.34)
  for(const x of [-.56,.06,.68,1.12])face([[x-.012,.004,-1.04],[x+.012,.004,-1.04],[x+.012,.004,1.04],[x-.012,.004,1.04]],'#195a63',.85,.34)
  gBurst(.55,.007,.62,.42,.26,butter,.24,'flat',10)
  gBurst(.32,.007,-.72,.38,.24,peach,.20,'flat',10)
  // Crown the 6 nearby east-aisle stepping pads from art-garden.mjs (k=2..7) with crisp mossy-jade
  // faceted leaf inlays, golden chamfered rim highlights & leaf veins (flush at y = 0.022..0.056).
  for(let k=2;k<=7;k++){
   const px=33.75+randomAt(k)*.5-33,pz=38.2+k*.7-42.12,rx=.22+.12*randomAt(k+2),rz=.19+.06*randomAt(k+5)
   const N=12,outer=[],inner=[],topIn=[]
   for(let j=0;j<N;j++){
    const a=j*tau/N,ca=cos(a),sa=sin(a)
    outer.push([px+rx*1.03*ca,.024,pz+rz*1.03*sa])
    inner.push([px+rx*.92*ca,.053,pz+rz*.92*sa])
    topIn.push([px+rx*.84*ca,.056,pz+rz*.84*sa])
   }
   for(let j=0;j<N;j++){
    const n=(j+1)%N,sh=.78+.32*cos(j*tau/N-.7)
    face([outer[j],outer[n],inner[n],inner[j]],gold,sh)
    face([inner[j],inner[n],topIn[n],topIn[j]],brass,sh*1.06)
    const leafCol=j<N/2?moss:jade
    face([[px,.057,pz],topIn[j],topIn[n]],leafCol,.88+.2*cos(j*tau/N-.4))
   }
   // Golden central midrib & angled leaf veins flush on pad face.
   face([[px-rx*.72,.058,pz-.011],[px+rx*.72,.058,pz-.011],[px+rx*.72,.058,pz+.011],[px-rx*.72,.058,pz+.011]],butter,1.08)
   for(const s of [-1,1])for(const t of [-.38,0,.38]){
    const x0=px+rx*t,x1=x0+rx*.22,z1=pz+s*rz*.56
    face([[x0-.009,.058,pz],[x0+.009,.058,pz],[x1+.007,.058,z1],[x1-.007,.058,z1]],brass,1.02)
   }
  }

  // ---- 2. Vivid tangerine-and-navy demo table / carry case + recessed lower display shelf ----
  // Keep the exact .92 x 1.42 footprint and .49 deck height.
  drop(0,.007,0,.80,1.06,ink,.56)
  shell([[0,0,0,.88,1.37,ink],[0,.048,0,.92,1.42,blue],[0,.066,0,.88,1.38,plum],
         [0,.196,0,.88,1.38,lapis],[0,.211,0,.86,1.36,ink],[-.024,.37,0,.812,1.36,blue],
         [-.062,.407,0,.736,1.38,red],[-.068,.473,0,.752,1.4,peach],[-.068,.49,0,.735,1.37,hot]],.045)
  for(const s of [-1,1]){
   box(0,.292,s*.683,.663,.152,.022,blue)
   // Luminous recessed green power window with brass cell dividers & additive lime glow!
   box(.09,.294,s*.695,.284,.134,.016,ink,.01)
   box(.09,.294,s*.702,.254,.106,.009,'#18391e')
   for(let j=0;j<3;j++){
    box(.015+j*.075,.294,s*.706,.056,.082,.008,j===2?'#92d62a':lime)
    box(.015+j*.075,.308,s*.710,.032,.034,.005,butter)
   }
   for(const dx of [.052,.128])box(dx,.294,s*.708,.010,.096,.008,brass)
   gBurst(.09,.294,s*.722,.20,.12,lime,.58,'z',10)
   // Tangerine corner guards with brass hex pins & coral clasps.
   for(const x of [-.363,.355]){
    box(x,.327,s*.664,.115,.193,.078,hot,.015)
    box(x,.35,s*.704,.092,.068,.01,red)
    box(x,.355,s*.707,.065,.026,.006,peach)
    box(x,.264,s*.706,.024,.024,.008,brass)
    box(x,.09,s*.659,.119,.11,.088,hot,.016)
    box(x,.09,s*.706,.024,.024,.008,brass)
   }
   box(.433,.185,s*.497,.036,.125,.104,blue)
   box(.452,.173,s*.497,.012,.063,.078,'#fb515b')
   // Recessed lower display shelf cubby tucked neatly on the plinth flank, stocked with tidy Tuggle boxes!
   box(-.01,.136,s*.694,.535,.134,.008,ink)
   box(-.01,.074,s*.710,.545,.014,.038,gold)
   box(-.01,.199,s*.708,.545,.012,.034,navy)
   box(-.01,.191,s*.709,.48,.006,.014,butter)
   gBurst(-.01,.152,s*.726,.24,.065,butter,.30,'z',8)
   for(let b=0;b<4;b++){
    const bx=-.192+b*.122,yawB=b===2?.14:(b===0?-.1:0)
    const boxPal=[hot,teal,pink,gold][b],trimPal=[butter,lime,cream,ice][b]
    frame=([lx,ly,lz])=>[bx+lx*cos(yawB)-lz*sin(yawB),.136+ly,s*(.711+lx*sin(yawB)+lz*cos(yawB))]
    box(0,0,0,.092,.106,.028,navy,.005)
    box(0,.034,.015,.082,.026,.004,boxPal)
    box(0,-.012,.015,.074,.054,.004,ice)
    // Miniature Tuggle icon inside box window (tiny orange grips + glowing lime core ring)
    box(-.018,-.012,.018,.014,.032,.003,hot)
    box(.018,-.012,.018,.014,.032,.003,hot)
    box(0,-.012,.018,.022,.022,.004,lime)
    box(.028,.043,.017,.022,.012,.003,trimPal)
    frame=identity
   }
   // Recessed corner screw heads on the tangerine deck.
   for(const x of [-.324,.294])turn(x,.491,s*.622,[[0,.031,ink],[.006,.027,'#b6b2df'],[.012,.02,'#efe8ee'],[.012,.01,ink],[.012,0]],8,true)
  }
  // Sloping front instruction bevel ("PULL BACK • AIM • RELEASE") receding INTO deck to keep trail clear.
  const pitch=.603
  face([[.45,.282,-.58],[.45,.282,.58],[.309,.487,.58],[.309,.487,-.58]],blue)
  for(const s of [-1,1])face([[.45,.282,s*.58],[.31,.487,s*.58],[.31,.282,s*.58]],red)
  const steps=plate('tgfront',768,152,tuggleFront,.385,.392,0,1.116,.219,PI/2)
  steps.quaternion.multiply(new T.Quaternion().setFromAxisAngle(X3,-pitch))
  box(.431,.224,0,.037,.085,.52,ink)
  box(.452,.232,0,.009,.022,.406,ice)
  gBurst(.462,.222,0,.28,.085,ice,.58,'x',10)

  // ---- 3. TUGGLE header signboard, chunky orange carry-handle arch & glowing marigold flower topper ----
  for(const s of [-1,1]){
   box(-.423,.815,s*.586,.046,.66,.105,navy)
   box(-.394,.808,s*.586,.016,.58,.035,blue)
   for(const ry of [.56,.78,1.02])box(-.384,ry,s*.586,.014,.024,.024,brass)
  }
  box(-.426,1.322,0,.048,.542,1.301,navy)
  box(-.417,1.614,0,.073,.052,1.34,hot)
  box(-.378,1.627,0,.007,.009,1.298,peach)
  plate('tghead',768,304,tuggleHeader,-.394,1.325,0,1.273,.515,PI/2)
  plate('tghead',768,304,tuggleHeader,-.454,1.325,0,1.273,.515,-PI/2)
  // Chunky tangerine carry-handle loop arch rising cleanly above the TUGGLE signboard (matching 08.png).
  for(const s of [-1,1]){
   box(-.42,1.646,s*.215,.088,.046,.088,navy,.012)
   box(-.42,1.671,s*.215,.074,.016,.074,brass,.008)
  }
  const handleArch=[]
  for(let j=0;j<=14;j++){
   const t=j/14,a=PI*t,hz=-.215*cos(a),hy=1.662+.215*sin(a)
   handleArch.push([-.42,hy,hz,.038,j>3&&j<11?peach:hot])
  }
  pipe(handleArch,10,X3)
  // Glowing orange-gold marigold flower topper rising behind the upper-right shoulder of the TUGGLE frame.
  {
   const fx=-.52,fy=1.96,fz=.58
   pipe([[-.46,1.58,.56,.022,jade],[-.50,1.74,.58,.020,moss],[-.52,1.90,.58,.017,brass]],6,X3)
   // Two crisp folded emerald leaves framing the marigold stem.
   for(const s of [-1,1]){
    const lf=(u,v,w)=>[fx+.04*u-.05*w,1.73+.11*u+.03*v,fz+s*(.03+.14*u+.05*v)]
    face([lf(0,0,0),lf(.55,.85,.4),lf(1.15,.15,0),lf(.55,-.45,-.2)],jade,1.06)
    face([lf(0,0,0),lf(.55,.15,.08),lf(1.15,.15,0),lf(.55,-.05,.08)],brass,1.12)
   }
   // Marigold blossom oriented directly toward the artTuggle camera (+0.68, -0.05, +0.73).
   const bPt=(u,v,n)=>[fx-.73*u+.68*n,fy+v-.05*n,fz+.68*u+.73*n]
   for(let ring=0;ring<2;ring++){
    const petals=10,rOut=ring?.155:.245,rMid=ring?.085:.13,wPet=ring?.042:.062,zOff=ring?.038:.01
    for(let j=0;j<petals;j++){
     const a=j*tau/petals+ring*(PI/petals),ca=cos(a),sa=sin(a),pa=-sa,pb=ca
     const p0=bPt(.03*ca,.03*sa,zOff),pL=bPt(rMid*ca+wPet*pa,rMid*sa+wPet*pb,zOff+.018)
     const pR=bPt(rMid*ca-wPet*pa,rMid*sa-wPet*pb,zOff+.018),pTip=bPt(rOut*ca,rOut*sa,zOff-(ring?-.01:.022))
     const col=ring?brass:(j%2?marigold:gold)
     face([p0,pL,pTip,pR],col,[.78,1.05,1.22,.96])
    }
   }
   // Domed plum-brown seed button with golden pollen studs & warm sunlit glow.
   const cRing=Array.from({length:10},(_,j)=>bPt(.062*cos(j*tau/10),.062*sin(j*tau/10),.044))
   const cApex=bPt(0,0,.082)
   for(let j=0;j<10;j++){
    const n=(j+1)%10
    face([cRing[j],cRing[n],cApex],'#4e2135',.85+.3*sin(j*tau/10))
    if(j%2===0){
     const st=bPt(.036*cos(j*tau/10),.036*sin(j*tau/10),.068)
     box(st[0],st[1],st[2],.016,.016,.016,butter)
    }
   }
   gBurst(fx+.04,fy,fz+.04,.34,.34,marigold,.48,'cam',12)
   gBurst(fx+.05,fy,fz+.05,.18,.18,butter,.55,'cam',10)
  }
  // Warm fairy-light sparks floating high above the TUGGLE frame & garden canopy (clear of text & helix).
  for(const [sx,sy,sz,sr,sc] of [
   [-.34,1.98,-.44,.028,butter],[-.16,2.10,.14,.024,peach],[-.58,2.22,.34,.030,butter],
   [-.46,1.88,.84,.026,marigold],[-.24,1.76,-.68,.024,butter],[.18,1.72,.78,.022,peach],
   [-.62,1.62,-.62,.024,butter],[.36,1.66,-.58,.020,butter],[-.32,2.14,.74,.026,butter]
  ])spark4(sx,sy,sz,sr,'#fffbe0',sc,.64)

  // ---- 4. Inset landing mat, pivoting demo cradle & hero Tuggle telekinesis launcher ----
  turn(0,.491,0,[[0,.318,red],[.004,.302,peach],[.004,.282,hot],[.004,.238,'#ff9234'],[.004,0]],20,true)
  // Scalloped radial docking notches on the inset landing mat.
  for(let j=0;j<8;j++){
   const a=j*tau/8+.39,tx=.268*cos(a),tz=.268*sin(a)
   box(tx,.496,tz,.024,.006,.024,j%2?brass:butter)
  }
  drop(.014,.496,.026,.321,.483,'#842034',.88)
  for(const s of [-1,1])drop(.08,.496,s*.455,.16,.18,'#782440',.67)
  shell([[0,.494,0,.325,.308,navy],[0,.552,0,.274,.282,lapis],[0,.568,0,.228,.242,blue],
         [0,.571,0,.174,.170,navy],[0,.657,0,.175,.170,ink]],.021)
  box(.128,.54,0,.035,.033,.068,ink)
  box(.146,.54,0,.008,.014,.044,ice)
  for(const s of [-1,1]){
   K('post',0,.605,.104*s,.032,.034,.032,gold,true,PI/2)
   turn(0,.605,s*.098,[[0,.042,ink],[.008,.038,brass],[.014,.026,butter],[.014,0]],10)
  }
  // Offset the axle on the saddle so the full pull stroke clears the header.
  frame=([x,y,z])=>[x+.092,y,z]
  // Spring-loaded pull-back plunger: brass retaining ring, 5 crisp tangerine accordion bellows,
  // chrome piston rod with calibrated cyan/lime travel ticks & fluted orange mushroom cap.
  const axle=(rows,n=14)=>turn(0,by,0,rows,n)
  axle([[-.458,0,red],[-.458,.055,'#9c2220'],[-.450,.082,hot],[-.436,.118,hot],[-.405,.146,peach],[-.375,.152,hot],
        [-.358,.145,red],[-.358,.118,'#94242b'],[-.378,.092,brass],[-.381,.058,gold],
        [-.362,.050,'#eef4ff'],[-.12,.050,ink],[-.12,0]],16)
  for(let j=0;j<12;j++){
   const a=j*tau/12,p=(x,r,t)=>[x,by+r*sin(t),r*cos(t)]
   face([p(-.445,.106,a),p(-.405,.148,a-.03),p(-.371,.154,a),p(-.405,.148,a+.04)],j%2?peach:red)
  }
  // Brass flange ring at bellows base & sliding dark collar with brass stop ring on chrome shaft.
  axle([[-.126,.050,ink],[-.124,.128,gold],[-.116,.128,brass],[-.114,.050]],14)
  axle([[-.314,.049,blue],[-.310,.056,brass],[-.303,.056,'#b4bafa'],[-.296,.056,ink],[-.292,.049]],12)
  for(let i=0;i<5;i++){
   const f=-.129-.031*i,r=.118-.006*i
   axle([[f,.049,red],[f-.007,r-.013,hot],[f-.014,r,peach],[f-.021,r-.002,hot],[f-.032,.050]],12)
  }
  for(let i=0;i<3;i++)box(-.344+.013*i,by+.01,.050,.005,.020,.005,i===1?ice:lime)
  // A6 saucer. Deep pressed flutes run from the piston seat to the rolled lip.
  axle([[-.135,0,ink],[-.135,.142,blue],[-.084,.307,navy],[-.018,.322,ink],
        [-.015,.348,lapis],[-.005,.358]],32)
  {
   const N=32,R=.358,h0=-.005,h1=.019,v0=5/32,v1=27/32
   const pos=[],nrm=[],uv=[],idx=[]
   for(let j=0;j<=N;j++){
    const a=j===N?0:j*tau/N,sa=sin(a),ca=cos(a),u=8*j/N
    const [x0,y0,z0]=frame([h0,by+R*sa,R*ca]),[x1,y1,z1]=frame([h1,by+R*sa,R*ca])
    pos.push(x0,y0,-z0, x1,y1,-z1)
    nrm.push(0,sa,-ca, 0,sa,-ca)
    uv.push(u,v0, u,v1)
    if(j<N){const r0=2*j,f0=r0+1,r1=r0+2,f1=r0+3;idx.push(r0,r1,f1, r0,f1,f0)}
   }
   const rimGeo=new T.BufferGeometry()
   rimGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   rimGeo.setAttribute('normal',new T.Float32BufferAttribute(nrm,3))
   rimGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   rimGeo.setIndex(idx)
   const rimTex=imgLoader.load(tuggleRimTex,requestRedraw)
   rimTex.colorSpace=T.SRGBColorSpace;rimTex.wrapS=T.RepeatWrapping;rimTex.wrapT=T.ClampToEdgeWrapping;rimTex.anisotropy=4
   const rimMat=new T.MeshStandardMaterial({map:rimTex,roughness:.42,metalness:.05})
   mesh(rimGeo,rimMat,0,0,0,1,1,1).name='Tuggle • rolled lid navy rim'
  }
  axle([[.019,.358,navy],[.029,.349,ink],
        [.029,.319,navy],[.044,.317,blue],[.079,.314,navy],[.099,.298,ink],
        [.105,.287,blue],[.118,.279,ink],[.118,.253,navy],[.097,.245,ink],[.097,0]],32)
  for(let j=0;j<16;j++){
   const a=tau*j/16
   const row=(x,r,w)=>[a-w,a+w].map(t=>[x,by+r*sin(t),r*cos(t)])
   const A=row(-.137,.135,.110),B=row(-.094,.312,.101),C=row(-.078,.338,.098),D=row(-.014,.345,.099)
   const k=.82+.39*sin(a+.29)
   face([...A,B[1],B[0]],blue,k)
   face([...B,C[1],C[0]],lapis,k)
   face([...C,D[1],D[0]],blue,k)
   for(const i of [0,1])face([A[i],B[i],C[i],D[i],row(-.014,.312,.099)[i]],i?navy:ink)
  }
  // Hinged citron clasp straddling the rolled edge.
  box(.019,by+.349,0,.136,.052,.123,ink,.016)
  box(.023,by+.372,0,.112,.031,.085,'#98cf11',.009)
  box(.084,by+.341,0,.033,.089,.085,lime,.008)
  box(.103,by+.342,0,.009,.039,.051,'#638314')
  box(.109,by+.322,0,.012,.017,.046,butter)
  // Chunky ribbed orange dual grip-claws with stepped brass shoulder flanges & brass grip-joint collars!
  for(const s of [-1,1]){
   const path=(rows,N=8)=>pipe(rows.map(([z,y,r,c])=>[.048,by+y,s*z,r,c]),N,X3)
   // Upper U-arm + brass shoulder bolt collar + brass upper grip joint!
   path([[.191,.094,.090,brass],[.216,.098,.092,gold],[.232,.101,.084,navy],[.349,.117,.080,blue],
         [.403,.146,.066,blue],[.47,.15,.062,navy],[.523,.128,.059,blue],[.548,.098,.070,gold],
         [.555,.082,.072,brass],[.555,.070,.064,ink]])
   const grip=[]
   for(let j=0;j<5;j++){
    const profile=(t,r,c)=>{const a=(j+t)/5
     grip.push([.55+.038*sin(PI*a)-.019*a,.084-.290*a,r,c])}
    profile(0,.065,'#c9340e');profile(.22,.081,peach);profile(.54,.082,hot);profile(.82,.069,'#df420b')
   }
   grip.push([.531,-.206,.066])
   path(grip,10)
   // Lower U-arm + brass lower grip joint + brass lower disc mount collar!
   path([[.534,-.196,.070,brass],[.526,-.214,.068,gold],[.514,-.236,.064,blue],[.473,-.261,.052,navy],
         [.412,-.266,.049,navy],[.358,-.245,.047,blue],[.32,-.155,.062,navy],
         [.222,-.096,.072,gold],[.196,-.074,.074,brass],[.188,-.068,.066]])
   // Raised twin switch pods with brass bezel collars, glowing chartreuse lamp eyes & cyan status bars.
   const z=s*.361
   turn(0,by+.078,z,[[-.04,0,navy],[-.04,.069,blue],[.05,.088,lapis],[.104,.084,navy],
        [.132,.072,gold],[.138,.065,brass],[.138,0]],10)
   turn(0,by+.094,z,[[.139,.049,ink],[.143,.041,'#8ece10',1],[.151,.034,lime,1],[.162,.023,'#ffffb4',1],[.166,0]],10)
   gBurst(.174,by+.094,z,.085,.085,lime,.72,'x',10)
   box(.14,by+.05,z,.012,.028,.102,ink)
   box(.149,by+.052,z,.010,.013,.088,ice)
   gBurst(.160,by+.052,z,.07,.025,ice,.52,'x',8)
   for(let j=0;j<3;j++)box(.144,by+.081+.011*j,z+s*.051,.013,.005,.011,ink)
  }
  // A flush annular emitter with a dark radial well. Leave the rim legible under glow.
  axle([[.098,.247,'#325664'],[.108,.237,'#67952e'],[.111,.222,lime,1],
        [.112,.205,'#faff91',1],[.109,.194,'#548820'],[.102,.181,'#1f3a44'],
        [.102,.117,'#81ba15'],[.111,.101,lime,1],[.112,.09,'#dbff3e',1],
        [.12,.053,'#fffdb2',1],[.124,0]],32)
  for(let j=0;j<24;j++){
   const a=j*tau/24,p=(r,t)=>[.104,by+r*sin(t),r*cos(t)]
   face([p(.126,a),p(.174,a+.05),p(.174,a+.074),p(.126,a+.02)],j%3?teal:butter,.83)
  }
  gBurst(.127,by,0,.205,.205,lime,.42,'x',20)
  frame=identity

  // ---- 5. Crisp double-helix glowing lime-and-buttercream telekinetic wave stream ----
  for(const s of [-1,1]){
   const pts=[]
   const edge=s>0?'#c8ff17':'#ffe866',mid=s>0?'#e6ff66':'#fff6a0'
   for(let j=0;j<=48;j++){
    const t=j/48,a=t*PI*4,r=(.107-.036*t)*(1-.62*t**9)
    pts.push([.214+.613*t,by-.024*t+s*r*sin(a),s*.34*r*cos(a),.0085-.002*t,['#ffffea',edge,mid,edge],1.08])
   }
   pipe(pts,4,Z3)
   pipe(pts.map(([x,y,z,r])=>[x,y,z,r*2.15,s>0?lime:butter,.31]),4,Z3,null,true)
  }
  // Three delicate additive cyan-lime pulse rings & orbiting sparkle motes along the wave stream.
  for(const [t,rad,col] of [[.20,.122,ice],[.50,.104,lime],[.78,.084,butter]]){
   const rx=.214+.613*t,ry=by-.024*t
   const loop=Array.from({length:17},(_,j)=>{const a=j*tau/16;return [rx,ry+rad*sin(a),rad*.55*cos(a),.004,col,.36]})
   pipe(loop,4,X3,null,true)
  }
  for(const [tx,ty,tz,tr,tc] of [
   [.34,by+.09,.06,.024,butter],[.50,by-.08,-.05,.026,lime],[.66,by+.07,.05,.024,ice],
   [.74,by-.06,.04,.022,butter],[.43,by+.02,-.08,.020,lime]
  ])spark4(tx,ty,tz,tr,'#ffffde',tc,.68)
  g.cone([.231,by,0],[.897,by-.028,0],.148,glow(lime,.039))

  // ---- 6. Tumbling pink ribbon-wrapped gable parcel + floating packing slip ----
  const parcel=(x,y,z)=>{
   const u=y*cos(.29)-z*sin(.29),v=z*cos(.29)+y*sin(.29)
   return [.85+x*cos(.53)-v*sin(.53),by-.03+u,x*sin(.53)+v*cos(.53)]
  }
  frame=p=>parcel(...p)
  box(0,0,0,.143,.179,.134,cream)
  // Lime under-bounce glow rim along the bottom edge of the lifted carton.
  box(0,-.090,0,.145,.006,.136,lime)
  for(const s of [-1,1]){
   const x=.072*s
   face([[x,.089,-.068],[x,.089,.068],[x,.138,0]],'#c47c41')
   face([[-.074,.09,s*.069],[.074,.09,s*.069],[.074,.138,0],[-.074,.138,0]],s===1?'#fffbcb':'#e7b459')
   for(let j=0;j<7;j++){
    const a=j/7,b=(j+1)/7
    const wave=(t,base)=>[x,base?-.089:-.032+.013*sin(t*tau),.134*(t-.5)]
    face([wave(a,1),wave(b,1),wave(b),wave(a)],'#ff6147',[.79,.79,1,1])
   }
   face([[-.072,-.089,s*.068],[.072,-.089,s*.068],[.072,-.032,s*.068],[-.072,-.032,s*.068]],'#fa483b')
   for(const side of [-1,1]){
    const swirl=[]
    for(let j=0;j<=10;j++){
     const a=-.68+j*.398
     swirl.push([x*1.063,.024+side*.022*sin(a),side*(.023+.022*cos(a)),.008,'#af35cb',1])
    }
    pipe(swirl,4,X3)
   }
  }
  // Crisp pink satin ribbon collar, gable-hugging top strap & sculpted twin-loop bow (clear of swirl & barcode)!
  box(0,.074,0,.150,.018,.140,pink)
  box(0,.074,0,.152,.007,.142,rose)
  for(const s of [-1,1]){
   face([[-.012,.083,s*.071],[.012,.083,s*.071],[.012,.141,s*.006],[-.012,.141,s*.006]],pink,[.92,.92,1.12,1.12])
   face([[-.005,.083,s*.072],[.005,.083,s*.072],[.005,.141,s*.007],[-.005,.141,s*.007]],rose,1.15)
   const lp=[[0,.156,.008,.008,pink],[s*.026,.178,.018,.011,rose],[s*.042,.169,.028,.012,pink],[s*.024,.152,.014,.009,rose],[0,.156,.008,.008]]
   pipe(lp,5,Y3)
   pipe([[0,.152,.010,.007,pink],[s*.022,.135,.036,.008,rose],[s*.038,.114,.054,.006,pink]],4,Y3)
  }
  box(0,.158,.010,.020,.020,.020,butter,.004)
  box(0,.15,0,.148,.026,.014,'#ffeab2')
  box(0,.147,.008,.138,.002,.002,'#d6a552')
  box(.005,-.023,.07,.083,.049,.004,cream)
  for(let j=0;j<10;j++)box(-.029+j*.0075,-.022,.073,j%3?.003:.006,.035,.002,ink)
  frame=identity
  drop(.84,.009,0,.17,.118,ink,.57)
  gBurst(.85,by-.03,0,.22,.22,lime,.42,'cam',12)
  for(const [x,y,z,r] of [[.955,.948,.014,.048],[.856,.716,.039,.040],[.758,1.024,.085,.032],[.982,.818,.053,.026]]){
   spark4(x,y,z,r,'#ffffb0',lime,.74)
  }
  // Fluttering loose paper packing slip caught in the green updraft.
  frame=([x,y,z])=>[.724-x,.676+y+.48*z-.31*x,.036+z+.28*x]
  box(0,0,0,.094,.003,.105,cream)
  for(let j=0;j<4;j++)box(-.006,.0025,-.033+j*.019,j%2?.037:.056,.001,.007,'#c24d86')
  frame=identity

  // ---- 7. Right-corner miniature shipment tray + sparkling floating crystal/cube targets ----
  box(-.177,.508,.548,.396,.034,.172,gold,.021)
  box(-.177,.525,.548,.368,.01,.149,'#763241',.016)
  for(const side of [-1,1])box(-.177,.536,.548+.074*side,.355,.017,.011,butter)
  for(const sx of [-.355,.002])for(const sz of [.476,.620])box(sx,.528,sz,.014,.014,.014,brass)
  // Rose holographic faceted pyramid
  const tip=[-.045,.715,.544]
  const base=[[-.105,.53,.493],[.014,.53,.493],[.014,.53,.605],[-.105,.53,.605]]
  for(let j=0;j<4;j++){
   const A=base[j],B=base[(j+1)%4],P=A.map((n,i)=>(B[i]+n)*.35+tip[i]*.3)
   face([A,B,P],'#cc3c97');face([A,P,tip],'#ff8ed1');face([B,P,tip],'#953bc5')
   rod(A,tip,.0045,gold,X3)
  }
  K('stone',-.043,.589,.592,.021,.021,.012,gold,true)
  // Strapped aqua gift cube
  box(-.174,.59,.549,.105,.116,.106,'#35dacc',.012)
  box(-.174,.641,.549,.111,.026,.114,'#81f6df',.01)
  box(-.174,.595,.549,.019,.123,.116,gold)
  box(-.174,.595,.549,.115,.124,.017,peach)
  K('stone',-.174,.668,.55,.03,.014,.018,butter,true)
  // Translucent purple seed vial with 6-prong brass crown
  turn(-.297,.53,.546,[[0,.047,gold],[.014,.047,'#6425ac'],[.024,.04,'#c951ef'],[.129,.04,plum],
       [.142,.042,gold],[.155,.048,butter],[.155,0]],9,true)
  for(let j=0;j<6;j++){
   const a=j*PI/3
   K('stone',-.297+.033*cos(a),.69,.546+.033*sin(a),.011,.026,.013,gold,true)
   K('stone',-.297+.039*cos(a),.599+.014*cos(a*3),.546+.039*sin(a),.014,.029,.013,'#ffacc8',true,.43)
  }
  // Sparkling floating geometric crystal & cube targets hovering cleanly over the right corner tray!
  gBurst(-.175,.535,.548,.19,.085,ice,.32,'flat',12)
  // 1) Floating faceted rose-magenta crystal octahedron
  octa(-.075,.792,.562,.032,.052,.032,rose,'#a62288',.42)
  spark4(-.048,.828,.578,.024,'#fff8e6',pink,.68)
  // 2) Floating tilted aqua-and-gold target cube with glowing core rim
  frame=([lx,ly,lz])=>[-.196+lx*.86-lz*.51,.764+ly*.90+lz*.43,.536+lx*.51+lz*.86-ly*.24]
  box(0,0,0,.052,.052,.052,ice,.007)
  box(0,0,0,.056,.013,.056,brass)
  box(0,0,0,.013,.056,.056,gold)
  frame=identity
  gBurst(-.196,.722,.536,.048,.048,ice,.58,'flat',10)
  spark4(-.172,.798,.558,.022,'#ffffdc',ice,.66)
  // 3) Floating buttercream-lime prism crystal shard above the seed tube
  octa(-.302,.776,.556,.024,.044,.024,butter,lime,-.35)
  spark4(-.318,.808,.568,.022,'#ffffd8',butter,.65)

  // ---- 8. Foreground-left wheeled alien parcel courier cart/bot (Busling 07) ----
  // Narrow enough to stand under the hovering parcel in the clear gap between leaf inlays at z 41.70 and 42.40.
  const bus=(x,y,z)=>[.79+z,y,-.069+x]
  frame=p=>bus(...p)
  // Preserve grounded contact shadow AND courier's defined lime bounce pool!
  drop(0,.008,0,.277,.209,'#260e39',.77)
  drop(.022,.01,0,.202,.176,lime,.24)
  // Four splayed articulated wheel-legs with chunky navy-and-gold striped wheels!
  for(const s of [-1,1])for(const d of [-1,1]){
   const lift=d>0?0:.048,wx=d*.162,wy=.044+lift,wz=.138*s
   const knee=[d*.118,wy+.068,.138*s]
   rod([d*.09,.128,.081*s],knee,.020,peach,X3)
   rod(knee,[wx,wy+.016,wz],.017,teal,Z3)
   // Curved wheel fork guard & brass axle pin.
   box(wx,wy+.034,wz,.064,.016,.058,navy,.006)
   box(wx,wy+.043,wz,.044,.008,.046,gold)
   // Chunky 12-stripe faceted tire (alternating ink-navy & sunflower-gold treads + brass hubcap).
   const wRad=.044,wHalf=.025
   for(let j=0;j<12;j++){
    const a0=j*tau/12,a1=(j+1)*tau/12,tCol=j%2?gold:ink,sh=.78+.32*sin(a0+.4)
    const p0=[wx+wRad*cos(a0),wy+wRad*sin(a0),wz-wHalf],p1=[wx+wRad*cos(a1),wy+wRad*sin(a1),wz-wHalf]
    const q0=[wx+wRad*cos(a0),wy+wRad*sin(a0),wz+wHalf],q1=[wx+wRad*cos(a1),wy+wRad*sin(a1),wz+wHalf]
    face([p0,p1,q1,q0],tCol,sh)
    const sideZ=wz+s*wHalf,inZ=wz-s*wHalf
    face([[wx,wy,sideZ],[wx+wRad*cos(a0),wy+wRad*sin(a0),sideZ],[wx+wRad*cos(a1),wy+wRad*sin(a1),sideZ]],j%2?navy:plum,.82)
    face([[wx,wy,inZ],[wx+wRad*cos(a1),wy+wRad*sin(a1),inZ],[wx+wRad*cos(a0),wy+wRad*sin(a0),inZ]],ink,.55)
   }
   // Gleaming brass hubcap on outer wheel face.
   const hz=wz+s*(wHalf+.006)
   box(wx,wy,hz,.038,.038,.010,brass,.008)
   box(wx,wy,hz+s*.005,.018,.018,.006,butter,.004)
   if(d===1)drop(wx,.009,wz,.068,.048,ink,.65)
  }
  // Adorable yellow-and-navy faceted chassis with teal accent band & coral racing trim.
  shell([[0,.082,0,.220,.172,navy],[0,.118,0,.324,.230,teal],[0,.181,0,.344,.254,gold],
         [0,.198,0,.346,.256,'#0b5965'],[-.005,.267,0,.304,.234,butter],[-.012,.293,0,.266,.196,'#ffbd28']],.044)
  // Expressive custard-yellow porthole eyes swiveled up toward the hovering parcel + warm eye-glints.
  function eye(x,z,a,r){
   frame=([f,u,l])=>bus(x+f*cos(a)-l*sin(a),.233+u,z+l*cos(a)+f*sin(a))
   turn(0,0,0,[[-.021,1.12*r,ink],[.006,1.10*r,brass],[.008,r,'#482031'],[.012,.89*r,'#ffbf54'],
         [.019,.72*r,cream,1.08],[.023,0]],8)
   turn(0,.009,.003,[[.018,r*.54,'#9f3525'],[.026,r*.44,'#371329'],[.027,0]],8)
   turn(0,.015,.008,[[.028,.006,'#fffef1',1.15],[.028,0]],5)
   gBurst(.030,.006,0,r*.9,r*.9,butter,.32,'x',8)
   frame=p=>bus(...p)
  }
  eye(.162,0,0,.034)
  for(const s of [-1,1]){
   eye(.16,s*.061,s*.15,.029)
   eye(.141,s*.097,s*.77,.028)
   for(let j=0;j<3;j++)eye(.073-.069*j,s*.122,s*PI/2,.028)
   // Glowing round headlamps & coral wraparound bumper trim.
   turn(0,.15,.089*s,[[.148,.027,ink],[.169,.029,gold],[.18,.021,butter,1],[.183,.013,'#ffffef',1.1],[.185,0]],9)
   gBurst(.192,.15,.089*s,.045,.045,butter,.45,'x',8)
   box(-.036,.145,s*.125,.157,.018,.009,'#ff5c4a')
   box(-.103,.162,s*.123,.06,.007,.009,cream)
   turn(0,.165,s*.087,[[-.199,0,'#ff3640'],[-.192,.024,gold],[-.184,.031,red],[-.14,.031]],8)
  }
  // Smiling bumper grille with separately cut teeth & crisp "07" fleet badge.
  box(.167,.151,0,.026,.067,.126,peach,.009)
  box(.182,.151,0,.009,.061,.116,ink)
  for(let i=-2;i<=2;i++){
   const h=.046-.004*i*i
   for(const d of [-1,1])box(.187,.15+.0017*i*i+d*.26*h,.021*i,.005,.44*h,.017,cream)
  }
  box(-.013,.15,.131,.084,.059,.008,ink)
  box(-.013,.15,.136,.079,.054,.005,cream)
  for(const s of [-1,1]){
   box(-.031,.15+s*.017,.140,.021,.006,.004,ink)
   box(-.031+s*.009,.15,.140,.006,.036,.004,ink)
  }
  box(.002,.167,.140,.023,.006,.004,ink)
  rod([.013,.167,.142],[.001,.131,.142],.004,ink,Z3)
  // Brass roof cargo rail with corner finials & stacked pastel parcels on rear half!
  for(const s of [-1,1]){
   for(const x of [-.116,.006,.082]){
    box(x,.312,.082*s,.014,.060,.014,gold)
    box(x,.346,.082*s,.018,.014,.018,brass,.004)
   }
   box(-.017,.338,.082*s,.228,.013,.013,butter)
   box(-.083,.331,.04*s,.11,.064,.015,plum)
  }
  for(let j=0;j<4;j++)box(-.115+.065*j,.312,0,.014,.012,.176,gold)
  // Strapped plum overnight case
  box(-.077,.363,.017,.099,.099,.117,'#8025b5',.016)
  box(-.077,.362,.017,.106,.013,.121,'#d96bf6')
  for(const x of [-.103,-.056]){
   box(x,.366,.017,.009,.099,.126,gold)
   box(x,.364,.081,.013,.014,.004,butter)
  }
  rod([-.101,.432,.01],[-.052,.432,.01],.008,'#792f24')
  for(const x of [-.101,-.052])box(x,.422,.01,.011,.025,.012,gold)
  // Mint-aqua star-stamped cylinder
  turn(0,.357,-.078,[[-.144,0,gold],[-.14,.031,'#46f6bf'],[-.023,.031,peach],[-.02,.03,butter],[-.02,0]],8)
  for(const x of [-.116,-.043])turn(0,.357,-.078,[[x,.033,gold],[x+.009,.033]],8)
  for(let i=0;i<5;i++){
   const p=(t,r)=>[-.019,.357+r*cos(t),-.078+r*sin(t)],a=i*tau/5
   face([p(a,.021),p(a+1.96,.014),p(a-1.96,.014)],teal)
  }
  // Cute pastel rose-pink & buttercream parcel tucked on top of the suitcase!
  box(-.072,.444,.044,.064,.054,.068,rose,.008)
  box(-.072,.444,.044,.068,.012,.072,butter)
  box(-.072,.444,.044,.012,.058,.072,pink)
  box(-.072,.475,.044,.022,.012,.022,butter,.004)
  // Snapped golden bungee cord curling upward from the conspicuously vacant front half of the roof rack!
  pipe([[.042,.322,.055,.0045,gold],[.048,.368,.044,.004,butter],[.032,.405,.026,.0035,gold]],4,X3)
  // Jaunty tilted magenta-purple courier visor cap with swirl badge.
  shell([[.117,.28,0,.092,.133,ink],[.131,.303,0,.139,.156,'#ed2658'],[.086,.321,0,.077,.108,'#922888']],.025)
  box(.2,.304,0,.012,.008,.09,peach)
  turn(0,.312,0,[[.148,.021,gold],[.156,.015,plum],[.157,0]],8)
  // Comic surprise ticks beside Busling's visor.
  for(let j=0;j<3;j++){
   const a=.48+.43*j
   face([[.189,.291,.093],[.205+.057*cos(a),.291+.079*sin(a),.097],
         [.211+.065*cos(a),.28+.071*sin(a),.095]],butter)
  }
  frame=identity
  // Tiny glowing lime-and-buttercream tether sparks & energy wisps rising from Busling's rack to the hovering parcel!
  for(const s of [-1,1]){
   const wisp=[]
   for(let j=0;j<=12;j++){
    const t=j/12,a=t*PI*3+s*1.1
    wisp.push([.79+.055*t+.024*cos(a),.35+.41*t,-.025+.025*t+.024*sin(a),.0045*(1-.3*t),s>0?lime:ice,.52])
   }
   pipe(wisp,4,Z3,null,true)
  }
  for(const [tx,ty,tz,tr,tc] of [
   [.79,.39,-.01,.020,butter],[.82,.47,.018,.024,lime],[.77,.54,-.022,.018,ice],
   [.83,.61,.012,.026,butter],[.80,.69,-.015,.022,lime],[.85,.74,.020,.020,butter]
  ])spark4(tx,ty,tz,tr,'#ffffde',tc,.68)

  // ---- 9. 08.png's right-hand depth: a seed shelf over the A4/I end, a greenhouse vista and a hanging leaf garland ----
  // All three stay above the floor and the tallest A4/I stock (local x -2.3 is world 30.7), so routes and reach are unchanged.
  frame=identity
  {
   const deck=1.42
   box(-2.3,deck,.9,.4,.045,.98,'#e7992f',.015)
   box(-2.095,deck,.9,.02,.065,1,brass)
   for(const z of [.82,1.34])rod([-2.55,1,z],[-2.55,deck,z],.018,gold,X3)
   ;[[.56,lime,'#2f9e3a','#ff8a2a'],[.9,'#a9f4ff','#3f7be0','#3f8cff'],[1.24,'#ff9ad6','#c2267a','#ff4fa0']].forEach(([z,hi,lo,crate],i)=>{
    const x=-2.27,y=deck+.02
    box(x,y+.075,z,.29,.15,.29,crate,.02);box(x,y+.155,z,.31,.022,.31,brass)
    face([[x+.148,y+.03,z-.07],[x+.148,y+.03,z+.07],[x+.148,y+.12,z+.07],[x+.148,y+.12,z-.07]],cream,1.05)
    const b=y+.165
    turn(x,b,z,[[0,.14,brass],[.03,.13,'#5a321c'],[.075,.06,'#4f9a34'],[.085,0]],10,true)
    rod([x,b+.06,z],[x,b+.2,z],.012,lo,X3)
    if(i===0)for(const d of [-1,1])face([[x,b+.16,z],[x+.03,b+.25,z+d*.09],[x,b+.23,z+d*.12],[x-.01,b+.17,z+d*.055]],hi,1.15)
    else{octa(x,b+.21,z,.05,.08,.05,hi,lo,.4);for(const d of [-1,1])octa(x,b+.15,z+d*.058,.027,.043,.027,hi,lo,d)}
    gBurst(x,b+.19,z,.14,.14,hi,.5,'x',10)
    // Glass cloche: faint shell, one bright glint and a brass knob.
    const ring=(h,r)=>Array.from({length:12},(_,j)=>[x+r*sin(j*tau/12),b+h,z+r*cos(j*tau/12)])
    const rows=[ring(.03,.135),ring(.22,.132),ring(.29,.095),ring(.325,.032)]
    for(let k=1;k<rows.length;k++)for(let j=0;j<12;j++){
     const n=(j+1)%12,glint=j===1
     face([rows[k-1][j],rows[k-1][n],rows[k][n],rows[k][j]],glint?'#ffffff':'#bfeaff',1,glint?.55:.16)
    }
    turn(x,b+.32,z,[[0,.028,gold],[.026,.033,brass],[.055,0]],8,true)
   })
   // Glasshouse window at the atrium's west edge: the violet ranges and blossom terraces behind the Loamlight badge.
   const vx=-6.8
   plate('tgvista',1280,512,(a,w,h)=>{
    a.save();a.beginPath()
    for(let i=0;i<4;i++){const x0=i*320;a.moveTo(x0+6,h);a.lineTo(x0+6,170);a.arc(x0+160,170,154,PI,0);a.lineTo(x0+314,h);a.closePath()}
    a.clip()
    const sky=a.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#6f86ee');sky.addColorStop(.42,'#f7b6e4');sky.addColorStop(.66,'#ffe6a8')
    a.fillStyle=sky;a.fillRect(0,0,w,h)
    a.fillStyle='#fff3fb';for(const [x,y,r] of [[90,110,34],[135,95,46],[180,115,32],[520,160,30],[556,148,42],[900,90,38],[945,105,28],[1180,170,36]]){a.beginPath();a.arc(x,y,r,0,2*PI);a.fill()}
    const range=(c,pts)=>{a.fillStyle=c;a.beginPath();a.moveTo(0,h);pts.forEach(([u,v])=>a.lineTo(u,v));a.lineTo(w,h);a.fill()}
    range('#a586e0',[[0,290],[150,160],[300,285],[470,195],[640,300],[830,150],[1010,280],[1150,200],[1280,270]])
    range('#6f52b8',[[0,330],[240,240],[400,350],[600,265],[760,360],[980,250],[1280,350]])
    range('#2f9a72',[[0,385],[210,345],[470,405],[700,350],[950,400],[1280,355]])
    for(let j=0;j<170;j++){a.fillStyle=['#ff5fa8','#ffd23f','#ff8ed1','#b9ff5a','#ff7a5c'][j%5];a.beginPath();a.arc(j*193%w,400+(j*71%105),7+j%9,0,2*PI);a.fill()}
    a.restore()
    for(let i=0;i<4;i++){
     const x0=i*320
     for(const [c,lw] of [['#c9821f',18],['#ffe28a',6]]){
      a.strokeStyle=c;a.lineWidth=lw;a.beginPath();a.moveTo(x0+9,h);a.lineTo(x0+9,170);a.arc(x0+160,170,151,PI,0);a.lineTo(x0+311,h)
      a.moveTo(x0+160,19);a.lineTo(x0+160,h);a.moveTo(x0+9,185);a.lineTo(x0+311,185);a.stroke()
     }
    }
   },vx,2.55,-1.02,5.8,2.5,PI/2)
   for(const z of [-3.9,1.86]){rod([vx-.03,0,z],[vx-.03,2.9,z],.05,gold,X3);box(vx-.03,.03,z,.2,.06,.2,brass)}
   box(vx-.02,1.28,-1.02,.09,.09,5.84,'#c9821f')
   // Garland of broad leaves and rose lantern crystals across the top of the view.
   const gx=-2.2,gy=2.42
   rod([gx,gy,-2.4],[gx,gy,1.2],.018,'#2f7a3c',X3)
   for(const z of [-2.4,1.2])rod([gx,gy,z],[gx,6.2,z],.006,gold,X3)
   for(let i=0;i<20;i++){
    const z=-2.35+i*.185,d=i%2?1:-1,y=gy+.04*sin(i*2.3)
    face([[gx,y,z],[gx+.12,y-.06,z+d*.14],[gx+.06,y-.25,z+d*.19],[gx-.02,y-.08,z+d*.02]],i%3?jade:moss,.9+.3*(i%2))
   }
   for(const [z,y] of [[-1.85,2.18],[-.75,2.26],[.45,2.14]]){
    rod([gx,gy,z],[gx,y,z],.005,gold,X3)
    octa(gx,y-.08,z,.06,.1,.06,rose,'#b01f78')
    gBurst(gx,y-.08,z,.16,.18,pink,.45,'x',10)
   }
  }

  batches.forEach(({pos,rgb,idx},i)=>{
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,i===1?4:3))
   geo.setIndex(idx)
   const mat=i===2
    ?new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
    :new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:i===1,depthWrite:i===0})
   if(i===1)mat.forceSinglePass=true
   mesh(geo,mat,0,0,0,1,1,1).name=['Tuggle • enamel and courier','Tuggle • lift scatter','Tuggle • emitter and sparkle glow'][i]
  })
  pool('night2',33.0,F2+.02,42.1,1.4,lime,.22);lamp('night2',33.3,F2+1.4,42.1,'#d8ff6a',2.5,4)
 }
}

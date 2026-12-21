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

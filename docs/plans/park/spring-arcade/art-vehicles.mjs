// Art Room (#45) seat: art-vehicles. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Steven's review, Vehicles 2, 6, 13-15, 18, 21, 23, 27-28 and Studio 133, 137, 145: the vehicle toy line and hover gear as toy hero displays.
// Toys are blown up to about two metres so they read at cart height; every display has a plinth, a header plate and a ground glow.
//
//  R1 Cycles (x 15..23, z 70..82)          Dirt Angel hover dirt bike, alien rider, backdrop with the original logo (#133, #13-15)
//  R2 Crawler Canyon (x 23..40, z 70..82)  Turbo Shift kid hover trike + speed badge (#27-28), Turbo Puff Pitlane Puff (#2), Radbug (#6)
//  R3 Skiff Works (x 15..40, z 56..70)     Hover gear demo: Arc Forge (#18), Zoomkin scooter (#21), Cloud Racers (#23)
//  A4 High Orchard (level 2, Moon Buddies run)  Pop Ops Rock Drop (Studio #137) and Updraft Sky Seeds (Studio #145), one small table
//
// All hover vehicles share one pad kit (a squat dark puck, a trim rim, a bowl hub, a lit underside) so the pads read as the same
// VEYR-inspired family as the guest-lot cars. Dirt Angel carries it forward per Studio #133 (art-parking.mjs documents the kit).
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'

const PI=Math.PI, INK='#14121c', STEEL='#cfd5e2', GUN='#2c2b36'
const Y2=ctx.D.levels['2']+.08

// A frame in the toy's own metres: lx forward, lz to the left, y up. s scales it, o.pitch / o.roll tilt the whole toy about (0, o.py, 0).
function rig(cx,y0,cz,a=0,s=1,o={}){
 const {put,beam,tube,sign}=ctx, c=cos(a), n=sin(a), py=o.py||0, mz=o.mirror?-1:1   // mirror: author with the front at +lz, show it facing -lz
 const qy=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
 const qt=new T.Quaternion().setFromEuler(new T.Euler(o.roll||0,0,o.pitch||0))
 const tilt=!!(o.roll||o.pitch)
 const P=(lx,lz)=>[cx+(lx*c-lz*n)*s, cz+(lx*n+lz*c)*s]
 // local point -> plan x, height, plan z, after the whole-toy tilt
 const W=(lx,y,lz)=>{
  const v=new T.Vector3(lx,y-py,-lz*mz);if(tilt)v.applyQuaternion(qt)
  const [X,Z]=P(v.x,-v.z);return [X,y0+(py+v.y)*s,Z]
 }
 const K=(kind,lx,y,lz,w,h,d,col,lit=false,rx=0,ry=0,rz=0)=>{
  const [X,Y,Z]=W(lx,y,lz)
  put(kind,X,Y,Z,w*s,h*s,d*s,col,qy.clone().multiply(qt).multiply(new T.Quaternion().setFromEuler(new T.Euler(rx*mz,ry*mz,rz))),0,0,lit)
 }
 const M=(p,q,r,col,lit=false)=>{const A=W(...p),B=W(...q);beam(A,B,r*s,col,lit)}
 const TU=(pts,r,col,lit=false,smooth=true)=>tube(pts.map(p=>W(...p)),r*s,col,lit,smooth)
 // A sign facing local direction f (0 = forward, PI/2 = to the left).
 const S=(str,lx,y,lz,w,h,bg,fg,f=0)=>{
  const [X,Y,Z]=W(lx,y,lz), t=a+f*mz
  sign(str,X,Y,Z,w*s,h*s,bg,Math.atan2(cos(t),-sin(t)),fg)
 }
 // A canvas plate (multi-colour logos). g is the group it joins.
 const PL=(g,key,cw,ch,draw,lx,y,lz,w,h,f=0,tilt=0)=>{
  const [X,Y,Z]=W(lx,y,lz), t=a+f*mz
  const o=new T.Mesh(new T.PlaneGeometry(w*s,h*s),plateMat(key,cw,ch,draw))
  o.position.copy(V(X,Y,Z));o.rotation.y=Math.atan2(cos(t),-sin(t));if(tilt)o.rotateZ(tilt);g.add(o)
 }
 return {K,M,TU,S,PL,P,W}
}

// ---- canvas plates: logos with more than one colour, cached like sign() does -----------------------------------------------
const mats=new Map()
function plateMat(key,cw,ch,draw){
 if(!mats.has(key)){
  const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
  draw(cv.getContext('2d'),cw,ch)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  mats.set(key,new T.MeshBasicMaterial({map:t}))
 }
 return mats.get(key)
}
const FONT='"Trebuchet MS","Arial Black",Verdana,sans-serif'
function word(g,str,x,y,size,fill,stroke,lw,style='italic 900'){
 g.font=`${style} ${size}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 g.lineWidth=lw;g.strokeStyle=stroke;g.strokeText(str,x,y);g.fillStyle=fill;g.fillText(str,x,y)
}
function star(g,x,y,r,col,pts=4,inner=.35){
 g.fillStyle=col;g.beginPath()
 for(let i=0;i<pts*2;i++){const rr=i%2?r*inner:r,t=-PI/2+i*PI/pts;g.lineTo(x+cos(t)*rr,y+sin(t)*rr)}
 g.closePath();g.fill()
}
// Dirt Angel (#15): pink bubble "dirt", chrome "Angel", mud-flecked wings, checker band, stars.
const logoDirtAngel=(g,w,h)=>{
 const bg=g.createRadialGradient(w/2,h/2,40,w/2,h/2,w*.6);bg.addColorStop(0,'#3a2430');bg.addColorStop(1,'#120c12');g.fillStyle=bg;g.fillRect(0,0,w,h)
 for(const sx of [-1,1])for(let i=0;i<4;i++){
  g.save();g.translate(w/2+sx*w*.37,h*.34+i*h*.1);g.rotate(sx*(-.55+i*.12));g.fillStyle=i%2?'#e9e6ee':'#ffffff';g.strokeStyle='#14101a';g.lineWidth=7
  g.beginPath();g.ellipse(sx*w*.06,0,w*.12,h*.045,0,0,PI*2);g.fill();g.stroke();g.restore()
 }
 g.fillStyle='#14101a';for(let i=0;i<22;i++){const x=w*.25+i*w*.023,y=h*.8;g.fillStyle=i%2?'#f23d9d':'#14101a';g.fillRect(x,y+(i%2?0:-h*.04),w*.023,h*.04);g.fillStyle=i%2?'#14101a':'#f23d9d';g.fillRect(x,y+(i%2?-h*.04:0),w*.023,h*.04)}
 word(g,'dirt',w*.5,h*.34,h*.42,'#f23d9d','#14101a',16)
 word(g,'Angel',w*.5,h*.62,h*.34,'#e9edf5','#14101a',14,'italic 700')
 star(g,w*.37,h*.14,h*.07,'#ffffff');star(g,w*.82,h*.7,h*.07,'#f23d9d')
}
const logoNum=(g,w,h)=>{
 g.fillStyle='#1c1a24';g.fillRect(0,0,w,h)
 g.fillStyle='#f6f3ec';g.fillRect(10,10,w-20,h-20)
 g.strokeStyle='#cfd5e2';g.lineWidth=6;g.strokeRect(14,14,w-28,h-28)
 for(const [rx,ry] of [[28,28],[w-28,28],[28,h-28],[w-28,h-28]]){g.fillStyle='#8c94a8';g.beginPath();g.arc(rx,ry,8,0,PI*2);g.fill()}
 word(g,'14',w*.5,h*.54,h*.74,'#17141d','#f6f3ec',4,'italic 900')
}
// Runtime cutouts of Vehicles #2, #6 and #27. Keep the physical aspect of each
// alpha-padded atlas and mount the lettering just proud of the backing board.
import puffMark from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/retail__turbo-slug-pocket-racer/mark.webp?inline'
import radbugMark from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/gear__radbug-remote-runner/mark.webp?inline'
import shiftMark from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/gear__turbo-fern-identity/mark.webp?inline'
// Phase 2 PBR materials: M05 Crawler Canyon basalt + tread trim, M06 Dirt Angel pit ceramic + scuff decal.
import m05BasaltBaseUrl from './materials/m05-crawler-canyon/m05-canyon-basalt-base-512.webp?inline'
import m05BasaltNormUrl from './materials/m05-crawler-canyon/m05-canyon-basalt-normal-gl-512.png?inline'
import m05TrimBaseUrl from './materials/m05-crawler-canyon/m05-tread-trim-base-256x64.webp?inline'
import m05TrimNormUrl from './materials/m05-crawler-canyon/m05-tread-trim-normal-gl-256x64.png?inline'
import m06CeramicModUrl from './materials/m06-dirt-angel-pit/m06-pit-ceramic-mod-512.webp?inline'
import m06CeramicRoughUrl from './materials/m06-dirt-angel-pit/m06-pit-ceramic-roughness-256.webp?inline'
import m06CeramicNormUrl from './materials/m06-dirt-angel-pit/m06-pit-ceramic-normal-gl-256.png?inline'
import m06ScuffDecalUrl from './materials/m06-dirt-angel-pit/m06-pit-scuff-decal-256.webp?inline'

const matTexLoader=new T.TextureLoader()
function matTex(url,{srgb=true,wrapS=T.RepeatWrapping,wrapT=T.RepeatWrapping}={}){
 const t=matTexLoader.load(url,()=>globalThis.study?.draw?.())
 t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace
 t.wrapS=wrapS;t.wrapT=wrapT;t.anisotropy=4
 return t
}

function canyonMark(group,board,url,y,depth,width,aspect=2){
 const map=new T.TextureLoader().load(url,()=>globalThis.study?.draw?.())
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const plate=new T.Mesh(new T.PlaneGeometry(width,width/aspect),new T.MeshBasicMaterial({map,alphaTest:.42}))
 plate.position.copy(V(...board.W(0,y,depth)))
 group.add(plate)
}
const puffBurst=(g,w,h)=>{
 g.fillStyle='#c4151c';g.fillRect(0,0,w,h)
 g.fillStyle='#ffe9b8';g.beginPath()
 for(let i=0;i<28;i++){
  const t=i*PI/14,r=i%2?.32:.49
  g.lineTo(w*(.5+cos(t)*r),h*(.5+sin(t)*r))
 }
 g.fill()
}
const logoCloudRacers=(g,w,h)=>{
 const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#16237a');bg.addColorStop(1,'#2d4bc4');g.fillStyle=bg;g.fillRect(0,0,w,h)     // polish2: deep sky blue, the pale gradient lost the white RACERS
 g.strokeStyle='#ff4a5e';g.lineWidth=14;g.beginPath();g.ellipse(w*.5,h*.52,w*.46,h*.3,-.12,0,PI*2);g.stroke()
 word(g,'CLOUD',w*.3,h*.38,h*.3,'#ffffff','#0b1450',10);word(g,'RACERS',w*.6,h*.66,h*.3,'#ffd23a','#0b1450',10)     // polish2: stacked, the two words overlapped at one size
 g.fillStyle='#ffffff';for(const [x,y,r] of [[.06,.8,.09],[.12,.84,.07],[.19,.86,.06]]){g.beginPath();g.arc(w*x,h*y,h*r,0,PI*2);g.fill()}
}
const logoArcForge=(g,w,h)=>{
 g.fillStyle='#16161c';g.fillRect(0,0,w,h);g.strokeStyle='#b8ff2a';g.lineWidth=10;g.beginPath();g.moveTo(w*.05,h*.7);g.lineTo(w*.36,h*.3);g.stroke()
 star(g,w*.1,h*.5,h*.22,'#b8ff2a',4,.25)
 word(g,'ARC',w*.3,h*.55,h*.5,'#b8ff2a','#16161c',6,'italic 800');word(g,'FORGE',w*.7,h*.55,h*.5,'#f1f1ea','#16161c',6,'700')
 g.fillStyle='#ff5a1f';for(let i=0;i<6;i++)g.fillRect(w*.56+i*w*.04,h*.88,w*.025,h*.05)
}
const logoZoomkin=(g,w,h)=>{
 g.fillStyle='#0b1c66';g.fillRect(0,0,w,h);g.fillStyle='#2a6cff';g.beginPath();g.moveTo(0,h*.2);g.lineTo(w*.8,h*.2);g.lineTo(0,h*.8);g.fill()
 g.fillStyle='#ff5a1f';g.beginPath();g.moveTo(w,h*.1);g.lineTo(w*.5,h*.9);g.lineTo(w,h*.9);g.fill()
 word(g,'Zoomkin',w*.5,h*.5,h*.62,'#2a8cff','#ff5a1f',0,'italic 900');g.lineWidth=5;g.strokeStyle='#0b1c66';g.strokeText('Zoomkin',w*.5,h*.5)
 word(g,'Zoomkin',w*.5,h*.5,h*.62,'#3a9cff','#0b1c66',10,'italic 900')
}
// POP OPS / ROCK DROP: the brand over the toy name (Studio #137).
const logoPopOps=(g,w,h)=>{
 g.fillStyle='#1d2f5e';g.fillRect(0,0,w,h)
 const cols=['#fff2cd','#fff2cd','#fff2cd'];
 word(g,'POP',w*.24,h*.42,h*.62,'#fff2cd','#1d2f5e',4,'900');word(g,'OPS',w*.7,h*.42,h*.62,'#8ee32e','#1d2f5e',4,'900')
 word(g,'ROCK DROP',w*.5,h*.86,h*.22,'#fff2cd','#1d2f5e',2,'700')
}

// ---- shared bits --------------------------------------------------------------------------------------------------------
// The hover pad: squat dark puck, trim rim, bowl hub, lit core and underside (same parts as art-parking's VEYR pads, own copy).
function hoverPad(f,lx,lz,y,rim,glow,r=1){
 const {K}=f
 K('round',lx,y,lz,.42*r,.13*r,.42*r,'#22212b')
 K('post',lx,y+.01*r,lz,.45*r,.035*r,.45*r,rim)
 K('dome',lx,y+.05*r,lz,.25*r,.12*r,.25*r,GUN)
 K('post',lx,y+.11*r,lz,.14*r,.02*r,.14*r,glow,true)
 K('post',lx,y-.12*r,lz,.33*r,.03*r,.33*r,glow,true)
}
// A round display plinth: body, a trim band on top, and a lit ring. y is the floor. Returns the top height.
function drum(f,r,h,body,trim,glow){
 const {K}=f
 K('post',0,h/2,0,r,h,r,body)
 K('post',0,h+.01,0,r+.04,.03,r+.04,trim)
 K('band',0,h+.04,0,r-.12,r-.12,r-.12,glow,true,PI/2)
 K('band',0,h+.04,0,r-.2,r-.2,r-.2,glow,true,PI/2)
 return h+.04
}
// A rectangular plinth.
function slab(f,lx,lz,w,d,h,body,trim,glow){
 const {K}=f
 K('box',lx,h/2,lz,w,h,d,body)
 K('box',lx,h+.012,lz,w+.08,.025,d+.08,trim)
 K('box',lx,h+.03,lz,w-.2,.012,d-.2,glow,true)
 return h+.04
}
function ringOf(f,cx,cy,cz,rad,n,col,tiltX=0,tiltZ=0,r=.03,lit=false){
 const {K}=f
 for(let i=0;i<n;i++){
  const t=i*2*PI/n;let x=cos(t)*rad,y=0,z=sin(t)*rad
  const y1=y*cos(tiltX)-z*sin(tiltX), z1=y*sin(tiltX)+z*cos(tiltX)
  const x2=x*cos(tiltZ)-y1*sin(tiltZ), y2=x*sin(tiltZ)+y1*cos(tiltZ)
  K('seed',cx+x2,cy+y2,cz+z1,r,r,r,col,lit)
 }
}

// ===== R1 · Dirt Angel (Studio #133 rework, Vehicles #13-15) ======================================================================
// Rework: alien girl rider on a hover dirt bike, VEYR-style pads in place of the Earth wheels and skis, the original logo (#15)
// on a backdrop and on the plinth. The silhouette cues of #13 stay: long low seat, pink fender, number plate 14, checker band,
// pink and chrome, a clear canopy.
// The bike turns side-on to the artVehDirt camera (nose to screen left, a touch toward the guest) and grows to hero size.
const DIRT_A=-.70, DIRT_S=1.24, DIRT_PR=1.2   // bike yaw and scale, plinth radius factor
function dirtAngel(g){
 const PINK='#f23d9d', PKHI='#ff86c8', DK='#b81d72', CHECK='#17141d', DARK='#1d1c24', AQUA='#54fce6', TEAL='#1ea89e'
 const f=rig(17.3,0,74.0,0,1)
 const top=.34
 f.K('post',0,.15,0,1.25*DIRT_PR,.3,1.25*DIRT_PR,'#2b2236')
 f.K('post',0,.31,0,1.29*DIRT_PR,.03,1.29*DIRT_PR,'#8a1a5c')
 angelPit(g)
 const B=rig(17.3,top,74.0,DIRT_A,DIRT_S), {K,M,TU}=B
 const H=.16   // clean hover air gap above plinth (no chunky retail stand underneath)
 const y=v=>v+H
 // two sleek inline VEYR-style hover pads (front & rear): dark saucer housing, chrome collar, glowing hot-pink + turquoise plasma emitters
 const veyrPad=lx=>{
  const py=y(.16), PS=1.04   // broad ~0.9 m anti-gravity pucks like the model sheet
  K('post',lx,py,0,.44*PS,.17,.44*PS,'#121019')                     // thick charcoal bumper
  K('post',lx,py+.09,0,.36*PS,.05,.36*PS,'#a8a0bc')              // stepped silver bowl
  K('post',lx,py+.115,0,.30*PS,.03,.30*PS,'#d9d2ea')
  K('band',lx,py-.02,0,.39*PS,.39*PS,.39*PS,'#ff4fa8',true,PI/2) // magenta vent ring
  K('post',lx,py-.095,0,.33*PS,.024,.33*PS,'#ff72c6',true)       // bright pink undersurface
  K('post',lx,py-.108,0,.205*PS,.018,.205*PS,AQUA,true)
  K('band',lx,py+.14,0,.255*PS,.255*PS,.255*PS,AQUA,true,PI/2)
  K('round',lx,py+.10,0,.232*PS,.09,.232*PS,GUN)
  for(const sx of [-1,1]){
   K('post',lx,py+.22,sx*.17,.094,.07,.094,'#b8c0d2',false,PI/2)
   K('post',lx,py+.22,sx*.215,.056,.03,.056,PINK,false,PI/2)
  }
 }
 veyrPad(.76);veyrPad(-.78)
 // articulated front telescopic chrome forks with triple-clamp crowns, accordion dust boots & leading-link clevis arms; rear swingarm truss + coil monoshock
 K('box',.48,y(1.00),0,.11,.034,.35,STEEL,false,0,0,.38)        // upper machined triple-clamp crown
 K('box',.59,y(.76),0,.105,.030,.34,STEEL,false,0,0,.38)        // lower machined triple-clamp crown
 K('post',.48,y(1.02),0,.042,.038,.042,PINK,false,0,0,.38)      // center steering stem nut
 for(const sx of [-1,1]){
  // front fork inner chrome stanchion + beefy outer slider + accordion dust boot rings + pink seal collars
  M([.76,y(.29),sx*.148],[.46,y(1.04),sx*.148],.040,STEEL)
  M([.60,y(.69),sx*.148],[.46,y(1.04),sx*.148],.052,'#bcc4d6')
  K('post',.60,y(.69),sx*.148,.058,.028,.058,PINK,false,0,0,.38)
  K('post',.47,y(1.03),sx*.148,.054,.024,.054,PINK,false,0,0,.38)
  for(let b=0;b<4;b++){
   const t=.16+b*.09
   K('post',.76-.30*t,y(.29+.75*t),sx*.148,.049,.020,.049,DARK,false,0,0,.38)
  }
  // articulated front lower leading-link rocker arm + upper stabilizer link to front hover-pad clevis
  M([.20,y(.50),sx*.148],[.76,y(.29),sx*.148],.042,STEEL)
  M([.34,y(.58),sx*.148],[.70,y(.42),sx*.148],.024,'#9aa3b8')
  K('post',.70,y(.42),sx*.155,.046,.024,.046,PINK,false,PI/2)
  // rear triangulated chrome swingarm truss from mid-chassis pivot to rear hover-pad clevis
  M([-.78,y(.29),sx*.148],[-.18,y(.48),sx*.148],.046,STEEL)
  M([-.76,y(.36),sx*.142],[-.28,y(.62),sx*.142],.026,'#9aa3b8')
  // lower tubular chrome cradle rails with hot-pink anodized pivot bolt rings (floating cleanly above plinth)
  M([-.22,y(.42),sx*.135],[.14,y(.42),sx*.135],.028,STEEL)
  M([.14,y(.42),sx*.135],[.33,y(.69),sx*.135],.028,STEEL)
  K('post',.14,y(.42),sx*.150,.048,.026,.048,PINK,false,PI/2)
  K('post',.14,y(.42),sx*.164,.024,.018,.024,STEEL,false,PI/2)
  K('post',-.22,y(.42),sx*.150,.042,.024,.042,PINK,false,PI/2)
  // twin angled under-tail auxiliary turquoise hover-thruster nozzles
  K('post',-.80,y(.80),sx*.105,.058,.13,.058,GUN,false,0,0,1.22)
  K('post',-.86,y(.77),sx*.105,.064,.024,.064,STEEL,false,0,0,1.22)
  K('post',-.875,y(.763),sx*.105,.044,.018,.044,AQUA,true,0,0,1.22)
 }
 // rear angled monoshock with vibrant pink/chrome coil spring rings & gold piggyback canister
 M([-.58,y(.34),0],[-.26,y(.70),0],.024,'#8d95a8')
 K('post',-.34,y(.60),.062,.028,.12,.028,'#ffaa36',false,0,0,-.72)
 for(let i=0;i<6;i++)K('post',-.53+i*.048,y(.40+i*.052),0,.052,.018,.052,i%2?PINK:STEEL,false,0,0,-.72)
 // compact sculpted engine block, ribbed cylinder fins, curved copper exhaust coil & chrome crankcase covers
 K('box',-.05,y(.58),0,.54,.30,.28,'#2c2a36')
 K('box',.08,y(.72),0,.28,.16,.24,'#484c5c')
 for(let i=0;i<5;i++)K('box',.08,y(.64+i*.034),0,.33,.012,.28,'#8c95a8')
 // curved copper exhaust header wrapping down from engine cylinder under the belly
 TU([[.22,y(.72),.11],[.26,y(.54),.13],[.15,y(.44),.11],[-.16,y(.44),.10],[-.48,y(.48),.12]],.026,'#d87836',false,true)
 K('post',-.52,y(.49),.12,.042,.075,.042,STEEL,false,0,0,1.42)
 K('post',-.56,y(.50),.12,.030,.018,.030,AQUA,true,0,0,1.42)     // glowing aqua-tuned exhaust/vent lip
 for(const sx of [-1,1]){
  K('post',-.06,y(.56),sx*.155,.13,.046,.13,'#b6bed0',false,PI/2)
  K('post',-.06,y(.56),sx*.184,.076,.026,.076,'#5c6272',false,PI/2)
  K('post',-.06,y(.56),sx*.198,.036,.018,.036,PINK,false,PI/2)
  K('post',-.06,y(.56),sx*.206,.016,.012,.016,STEEL,false,PI/2)
 }
 // sculpted chrome main body, nose brow, tapered chrome tail cowl with pink trim & tail LED
 K('round',.14,y(.94),0,.56,.19,.24,STEEL)                       // sculpted chrome tank/fairing
 K('round',.52,y(.97),0,.34,.13,.23,STEEL)                       // sleek chrome nose cowl
 K('round',-.62,y(.92),0,.44,.135,.22,STEEL)                     // tapered chrome tail cowl
 K('box',-.66,y(.91),0,.56,.042,.248,PINK,false,0,0,-.06)        // pink accent stripe along chrome tail
 K('box',-.96,y(.92),0,.055,.048,.15,'#ff3868',true,0,0,.22)     // glowing tail light strip
 // solid faired body: fat chrome tank, black belly pan, big pink nose and tail wedges with a chrome top line
 K('round',.10,y(.84),0,.60,.27,.215,STEEL)
 K('box',-.12,y(.54),0,.92,.26,.25,'#17141d')
 K('round',.62,y(.96),0,.40,.22,.215,PINK)
 K('saw',.90,y(.95),0,.42,.20,.30,PINK,false,0,0,-.14)
 K('round',-.66,y(.90),0,.50,.17,.215,PINK)
 K('box',-.66,y(1.04),0,.62,.05,.20,'#f4f1f8',false,0,0,-.06)
 K('round',-.34,y(1.05),0,.36,.075,.17,'#17141d')
 K('round',1.13,y(.95),0,.075,.095,.11,'#ffd86a',true)         // nose lamp, reads side-on
 // swept hot-pink front & rear fenders
 K('box',.76,y(.90),0,.38,.045,.26,PINK,false,0,0,-.16)
 K('box',.98,y(.83),0,.28,.04,.24,PINK,false,0,0,-.38)
 K('box',.82,y(.92),0,.44,.018,.18,PKHI,false,0,0,-.22)
 K('box',-.82,y(.74),0,.36,.042,.24,PINK,false,0,0,.38)
 K('box',-.97,y(.65),0,.22,.038,.22,DK,false,0,0,.58)
 // dipped black saddle tucked between tank and chrome tail hump
 K('box',-.40,y(1.01),0,.52,.075,.24,'#1c1924',false,0,0,-.05)
 K('box',-.40,y(.97),0,.56,.03,.26,STEEL,false,0,0,-.05)
 // pink-and-black checker stripe along both side fairings behind the #14 plate
 for(const sx of [-1,1]){
  for(let i=0;i<8;i++)for(let j=0;j<2;j++){
   const cx=-.66+i*.085, cy=y(.84-.008*i+j*.062)
   K('box',cx,cy,sx*.192,.084,.06,.02,(i+j)%2?PINK:CHECK,false,0,0,-.08)
  }
  // prominent white #14 racing number plates on both flanks
  K('box',.22,y(.80),sx*.224,.52,.385,.049,'#1c1a24',false,0,0,-.06)
  K('box',.22,y(.80),sx*.249,.494,.366,.015,'#f6f3ec',false,0,0,-.06)
  B.PL(g,'num14',256,256,logoNum,.22,y(.80),sx*.259,.492,.366,sx*PI/2,sx*.06)
 }
 // forward-swept clear bubble canopy arching over nose, lit dash & handlebars
 const visor=new T.Mesh(new T.SphereGeometry(1,12,6,0,2*PI,0,PI*.5),
  new T.MeshBasicMaterial({color:'#c894fb',transparent:true,opacity:.34,depthWrite:false}))
 visor.position.copy(V(...B.W(.666,y(1.094),0)))
 visor.scale.set(.32,.21,.218).multiplyScalar(DIRT_S);visor.rotation.set(0,DIRT_A,-.21,'YXZ');g.add(visor)
 // sleek arched dark-chrome windscreen perimeter trim rails
 for(const sx of [-1,1]){
  M([.385,y(1.155),sx*.087],[.711,y(1.123),sx*.185],.016,STEEL)
  TU([[.38,y(1.155),sx*.087],[.56,y(1.245),sx*.145],[.76,y(1.18),sx*.185],[.94,y(1.05),sx*.15]],.012,'#362848',false,true)
 }
 // lit digital dash gauges tucked inside the canopy + bright star-bezel headlight under nose
 K('box',.32,y(1.08),0,.08,.07,.16,DARK,false,0,0,.35)
 K('box',.30,y(1.09),0,.02,.045,.12,'#ffb83a',true,0,0,.35)
 K('round',.31,y(1.10),.04,.016,.016,.016,AQUA,true)
 K('round',.78,y(.92),0,.065,.048,.08,'#fff5d6',true)
 // handlebars, stem clamp, lever guards & dark grips positioned cleanly inside the canopy rear lip
 M([.42,y(1.04),0],[.35,y(1.10),0],.034,DARK)
 M([.34,y(1.10),-.33],[.34,y(1.10),.33],.028,DARK)
 for(const sx of [-1,1]){
  K('post',.34,y(1.10),sx*.28,.036,.115,.036,'#181620',false,PI/2)
  K('round',.34,y(1.10),sx*.35,.038,.038,.038,PINK)
  M([.38,y(1.11),sx*.24],[.42,y(1.09),sx*.34],.010,STEEL)       // front brake/clutch lever
 }
 // Leathers follow the loaded saddle, with the elbows flared outside the tank.
 const leather='#e83482', welt='#ff95be', berry='#921449'
 K('round',-.36,y(1.156),0,.184,.146,.176,leather)
 M([-.37,y(1.174),0],[.036,y(1.39),0],.139,leather)
 K('round',.018,y(1.38),0,.156,.145,.171,leather)
 M([-.266,y(1.228),0],[-.231,y(1.247),0],.147,berry)
 M([-.231,y(1.247),0],[-.22,y(1.253),0],.148,welt)
 M([.055,y(1.39),0],[.185,y(1.543),0],.086,berry)
 for(const s of [-1,1]){
  const p=(x,h,z)=>[x,y(h),s*z]
  const joint=(q,r,c)=>K('round',...q,r,r,r,c)
  const shoulder=p(.034,1.4,.166),elbow=p(.112,1.192,.323),hand=p(.34,1.11,.285)
  M(shoulder,elbow,.072,leather)
  joint(shoulder,.089,leather)
  M(p(.052,1.352,.202),p(.059,1.334,.216),.081,welt)
  M(elbow,hand,.069,leather)
  joint(elbow,.078,berry)
  joint(p(.114,1.195,.35),.061,leather)
  M(p(.231,1.15,.303),p(.261,1.139,.298),.076,berry)
  M(p(.261,1.139,.298),p(.279,1.132,.295),.074,welt)
  joint(hand,.071,leather)
  for(let i=0;i<4;i++)M(p(.355,1.15,.244+.026*i),p(.39,1.089,.244+.026*i),.016,i%2?PINK:welt)
  const knee=p(-.061,1.007,.242),ankle=p(-.21,.64,.246)
  M(p(-.365,1.153,.11),knee,.107,leather)
  M(knee,ankle,.081,berry)
  joint(knee,.101,berry)
  K('round',...p(-.052,1.006,.306),.08,.092,.048,leather)
  M(p(-.167,.742,.244),p(-.125,.844,.244),.088,leather)
  for(const h of [.71,.8]){
   const x=-.21+.41*(h-.64)
   M(p(x,h,.246),p(x+.013,h+.032,.246),.091,welt)
   K('box',...p(x,h+.015,.337),.058,.048,.009,STEEL,false,0,0,-.38)
   K('box',...p(x,h+.015,.344),.035,.025,.009,berry,false,0,0,-.38)
  }
  M(p(-.18,.54,.14),p(-.18,.54,.31),.024,STEEL)
  K('round',...p(-.155,.621,.244),.134,.079,.078,leather)
  K('box',...p(-.155,.564,.244),.229,.028,.132,DARK)
 }
 // plinth lettering and the backdrop with the original logo
 ctx.sign('Dirt Angel',17.3,.16,74.0-1.28*DIRT_PR-.02,1.9,.2,'#2b2236',0,'#ff9ccf')
 const bd=rig(15.55,0,74.0,0,1)
 bd.K('box',0,1.9,0,.12,3.8,4.0,'#2b2236');bd.K('box',.07,2.2,0,.04,1.75,3.4,'#120c12')
 bd.K('post',.2,1.1,-1.8,.08,2.2,.08,STEEL)
}

// All lacquer, chrome, painted light and miniature racing scenery share a single vertex colour draw,
// plus two lightweight translucent overlays (+2 draws: additive overhead garage light beams & clear cubby glass).
function angelPit(g){
 const {box,put}=ctx,points=[],colors=[],indices=[],palette=new Map()
 const S=DIRT_S, dc=cos(DIRT_A), dn=sin(DIRT_A)
 const wPts=[],wCols=[],wIdx=[]                                 // warm additive light: backdrop halo, floor pool, overhead shafts
 const gPts=[],gCols=[],gIdx=[],lPts=[],lCols=[],lIdx=[]
 function ink(c){
  if(c.isColor)return c
  if(!palette.has(c))palette.set(c,new T.Color(c))
  return palette.get(c)
 }
 function pushFace(P,C,I,pts,...shades){
  const base=P.length/3
  pts.forEach(([x,y,z],i)=>{
   const c=ink(shades[i]??shades[0])
   P.push(x,y,-z);C.push(c.r,c.g,c.b)
   if(i>1)I.push(base,base+i-1,base+i)
  })
 }
 const face=(pts,...shades)=>pushFace(points,colors,indices,pts,...shades)
 const glass=(pts,...shades)=>pushFace(gPts,gCols,gIdx,pts,...shades)
 const beamLit=(pts,...shades)=>pushFace(lPts,lCols,lIdx,pts,...shades)
 const quad=(a,b,c,d,...cols)=>face([a,b,c,d],...cols)
 const strip=(a,b,...cols)=>{for(let i=1;i<a.length;i++)quad(a[i-1],a[i],b[i],b[i-1],...cols)}
 // Most small rods terminate inside another piece. Five painted sides replace
 // the kit's capped twelve-sided cylinders on these braces and visor hinges.
 function beam(a,b,r,c,lit=false,n=5){
  const axis=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  const u=new T.Vector3(0,1,0)
  if(Math.abs(axis.y)>.9)u.set(1,0,0)
  u.cross(axis).normalize()
  const v=axis.clone().cross(u)
  function sample(p,i){
   const t=i*2*PI/n
   return new T.Vector3(...p).addScaledVector(u,r*cos(t)).addScaledVector(v,r*sin(t)).toArray()
  }
  for(let i=0;i<n;i++)quad(sample(a,i),sample(a,i+1),sample(b,i+1),sample(b,i),
   lit?c:ink(c).clone().multiplyScalar(.68+.38*sin((i+.5)*2*PI/n)))
 }
 const rose='#ff398a',blush='#ffa3bd',plum='#281634',frost='#fff3e3',gold='#ffaf45',lit='#fff6ad',teal='#21677b',aqua='#64ffe2',dark='#1d1c24'
 const xy=(x,y,z,w,h,b,t=b)=>quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],b,b,t,t)
 const yz=(x,y,z,w,h,b,t=b)=>quad([x,y,z],[x,y,z+w],[x,y+h,z+w],[x,y+h,z],b,b,t,t)
 const floor=(x,y,z,w,d,b,t=b)=>quad([x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],b,b,t,t)
 // Inlaid five-point badge; local U follows the fascia and D is relief above it.
 const crest=(p,r,wings=false,tone=rose)=>{
  const v=(u,h,d=0)=>p(u*r,h*r,d*r)
  for(let i=0;i<10;i++){
   const tip=j=>v(sin(j*PI/5)*(j%2?.48:1),cos(j*PI/5)*(j%2?.48:1),.1)
   face([v(0,0,.48),tip(i),tip(i+1)],i%2?tone:frost,tone,tone)
  }
  if(wings)for(const s of [-1,1])for(let i=0;i<3;i++){
   const u=s*(3.3-.44*i),h=.34-i*.37
   face([v(s*.62,h),v(u,h+.59),v(u*.88,h+.15),v(u*.72,h-.03),v(s*.49,h-.24)],'#835276',frost,'#e4e2ff','#ca9eae','#fff2dc')
  }
 }
 // Pearl-chrome rims & glowing turquoise/pink emitters on the two VEYR field generators.
 const ring=(x,y,z,r,n=16)=>Array.from({length:n+1},(_,i)=>[x+r*cos(i*2*PI/n),y,z+r*sin(i*2*PI/n)])
 const chrome=['#82748e','#d298b0','#a998bc','#f6ebff','#ffeedc','#887086','#958499','#eabdcf']
 for(const lx of [.76,-.78]){
  const x=17.3+S*lx*dc, z=74+S*lx*dn, up=y=>.34+(y-.34)*S, deck=r=>ring(x,0,z,r*S*.72)
  const profile=[[.31,.554],[.408,.590],[.444,.622],[.444,.676],[.406,.714],[.308,.766],[.256,.766],[.214,.751]]
  const shades=['#c8fff4',rose,'#23182c','#483246','#baa7b9','#2c2038',aqua]
  for(let j=0;j<profile.length-1;j++){
   const [r,y]=profile[j],[R,Y]=profile[j+1],a=ring(x,up(y),z,r*S),b=ring(x,up(Y),z,R*S)
   for(let i=0;i<16;i++){
    const c=j===4?chrome[i%8]:(j===2&&i%2===0?'#1f5866':shades[j])
    const t=j===4?frost:j===0?'#ff4fa0':j===5?aqua:j===2?(i%2===0?aqua:'#64425c'):c
    quad(a[i],a[i+1],b[i+1],b[i],c,c,t,t)
   }
  }
  // Plinth deck reflections: dark outer contact shadow, vibrant pink ring, bright turquoise emitter core
  const lift=(a,y)=>a.map(([u,,w])=>[u,y,w])
  const sh=lift(deck(.52),.361),q=lift(deck(.432),.363),m=lift(deck(.34),.365),k=lift(deck(.29),.367),cIn=lift(deck(.19),.369)
  strip(sh,q,'#4c1842','#4c1842','#9c1c5c','#9c1c5c')
  strip(q,m,'#b52061','#b52061','#ff74b6','#ff74b6')
  strip(m,k,'#ffe3f5','#ffe3f5','#b8fff4','#b8fff4')
  strip(k,cIn,'#8affef','#8affef',aqua,aqua)
  for(let i=0;i<16;i++)face([[x,.370,z],cIn[i],cIn[i+1]],'#e8fffc',aqua,aqua)
 }
 // Stepped canyon-berm display plinth: keeps the original south-facing Dirt Angel sign completely clear.
 const radial=(a,r,h)=>[17.3+r*DIRT_PR*cos(a),h,74+r*DIRT_PR*sin(a)]
 for(let i=0;i<16;i++){
  const a=i*PI/8,b=a+PI/8,t=a+PI/16
  const isSouth=sin(t)<-.72
  // Grounded contact shadow halo on the satin floor outside the stepped canyon-berm curb
  quad(radial(a,1.39,.088),radial(b,1.39,.088),radial(b,1.68,.088),radial(a,1.68,.088),'#121629','#121629','#2a475c','#2a475c')
  // Stepped canyon-berm lower flange (tapers flush beneath the south sign so lettering stays 100% readable)
  const bermH=isSouth?.096:.146, bermR=isSouth?1.30:1.415
  quad(radial(a,bermR,.089),radial(b,bermR,.089),radial(b,bermR-.05,bermH),radial(a,bermR-.05,bermH),'#3a1d38','#482341','#a84a52','#c76459')
  quad(radial(a,bermR-.05,bermH),radial(b,bermR-.05,bermH),radial(b,1.262,bermH-.004),radial(a,1.262,bermH-.004),'#d97a63','#b55558','#4a1e3e','#381733')
  // Main plum fascia drum & glossy beveled hot-pink stage lip
  quad(radial(a,1.261,.098),radial(b,1.261,.098),radial(b,1.261,.278),radial(a,1.261,.278),'#21112a','#241934','#6e2853','#622245')
  quad(radial(a,1.308,.292),radial(b,1.308,.292),radial(b,1.248,.349),radial(a,1.248,.349),rose,'#cb2366',i%2?blush:'#ff6cb4',rose)
  // Top pink glossy deck rim ring
  quad(radial(a,1.248,.349),radial(b,1.248,.349),radial(b,1.08,.350),radial(a,1.08,.350),'#ff78bc','#ff4e9c','#5c1244','#6a154c')
  if(i!==1&&i!==2&&!isSouth){
   const p=(u,h,r=1.278)=>radial(t+u,r,h)
   quad(p(-.108,.142,1.274),p(.108,.142,1.274),p(.108,.216,1.274),p(-.108,.216,1.274),'#1c1026')
   quad(p(-.095,.152,1.280),p(.095,.152,1.280),p(.095,.206,1.280),p(-.095,.206,1.280),gold,gold,lit,lit)
  }
 }
 // Recessed dark backing shield, brass corner rivets & prominent chrome-winged star emblem facing the camera
 const badge=(u,h,d)=>[17.3+(1.268*DIRT_PR+d)*.831-u*.556,.208+h,74+(1.268*DIRT_PR+d)*.556+u*.831]
 quad(badge(-.46,-.095,.006),badge(.46,-.095,.006),badge(.44,.095,.006),badge(-.44,.095,.006),'#1b0e24','#241330','#351942','#281436')
 for(const s of [-1,1])put('round',...badge(s*.52,-.01,.025),.032,.032,.024,'#e89c4c')
 crest(badge,.146,true)
 // Two-tone satin tiles. Rings of reflected pink fall off into a cool shadow beneath the drum.
 const tile=(x,z)=>{
  const r=Math.hypot(x-17.3,z-74),d=Math.max(0,Math.min(1,(r-1.2)*1.4))
  const c=ink('#203046').clone().lerp(ink('#5c91a2'),d*(.73+.2*cos(x*1.65+z)))
  const streak=Math.max(0,sin(5*x+1.85*z))**4
  c.lerp(ink('#f69f73'),streak*.31*d)
  c.lerp(ink('#ff4492'),.42*Math.exp(-(((r-1.5)*3)**2)))
  return c
 }
 floor(15.2,.082,70.2,7.6,11.6,'#25304c')
 // M06 Dirt Angel Pit Floor: isolate 10x14 satin tile top quads into a dedicated UV-equipped PBR mesh,
 // keeping dark subfloor joints, contact shadows, checker arc, and pink hover vertex tints intact.
 {
  const tPts=[],tCols=[],tUvs=[],tIdx=[]
  for(let i=0;i<10;i++)for(let j=0;j<14;j++){
   const x=15.2+i*.76,z=70.2+j*11.6/14,w=.752,d=11.6/14-.008
   const q=[[x,.085,z],[x+w,.085,z],[x+w,.085,z+d],[x,.085,z+d]]
   const uv=[[0,0],[1,0],[1,1],[0,1]],base=tPts.length/3
   q.forEach(([px,py,pz],k)=>{
    const c=tile(px,pz)
    tPts.push(px,py,-pz);tCols.push(c.r,c.g,c.b);tUvs.push(uv[k][0],uv[k][1])
   })
   tIdx.push(base,base+1,base+2,base,base+2,base+3)
  }
  const tGeo=new T.BufferGeometry()
  tGeo.setAttribute('position',new T.Float32BufferAttribute(tPts,3))
  tGeo.setAttribute('color',new T.Float32BufferAttribute(tCols,3))
  tGeo.setAttribute('uv',new T.Float32BufferAttribute(tUvs,2))
  tGeo.setIndex(tIdx)
  tGeo.computeVertexNormals()
  const tMat=new T.MeshStandardMaterial({
   color:'#d4d4d4',
   map:matTex(m06CeramicModUrl,{srgb:true}),
   roughnessMap:matTex(m06CeramicRoughUrl,{srgb:false}),
   roughness:1.0,
   normalMap:matTex(m06CeramicNormUrl,{srgb:false}),
   normalScale:new T.Vector2(.5,.5),
   emissive:'#ffffff',emissiveIntensity:.54,
   metalness:.05,
   vertexColors:true
  })
  tMat.customProgramCacheKey=()=>'diffuse-emissive-v1'
  tMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')}
  const tMesh=new T.Mesh(tGeo,tMat)
  tMesh.name='R1 · Dirt Angel pit ceramic tiles'
  g.add(tMesh)
  // Batched flush hairline scuff decal quads (+1 draw call) along the open pit cart path.
  const sPts=[],sUvs=[],sIdx=[]
  for(const [cx,cz,sz,ang] of [[20.10,74.85,.92,.28],[20.45,73.15,.85,-.42],[19.45,72.10,.80,.64],[17.35,76.85,.88,-.18]]){
   const ux=cos(ang)*sz*.5,uz=sin(ang)*sz*.5,vx=-uz,vz=ux,base=sPts.length/3
   for(const [px,pz,u,v] of [[cx-ux-vx,cz-uz-vz,0,0],[cx+ux-vx,cz+uz-vz,1,0],[cx+ux+vx,cz+uz+vz,1,1],[cx-ux+vx,cz-uz+vz,0,1]]){
    sPts.push(px,.0865,-pz);sUvs.push(u,v)
   }
   sIdx.push(base,base+1,base+2,base,base+2,base+3)
  }
  const sGeo=new T.BufferGeometry()
  sGeo.setAttribute('position',new T.Float32BufferAttribute(sPts,3))
  sGeo.setAttribute('uv',new T.Float32BufferAttribute(sUvs,2))
  sGeo.setIndex(sIdx)
  sGeo.computeVertexNormals()
  const sMesh=new T.Mesh(sGeo,new T.MeshStandardMaterial({
   map:matTex(m06ScuffDecalUrl,{srgb:true,wrapS:T.ClampToEdgeWrapping,wrapT:T.ClampToEdgeWrapping}),
   roughness:.58,
   metalness:0,
   transparent:true,
   opacity:.75,
   depthWrite:false,
   polygonOffset:true,
   polygonOffsetFactor:-1,
   polygonOffsetUnits:-1
  }))
  sMesh.name='R1 · Dirt Angel pit scuff decals'
  g.add(sMesh)
 }
 // Sweeping checkered racing arc on the floor
 for(let i=0;i<48;i++){
  const p=(j,r)=>radial((j-18)*PI/32,r,.092)
  if(i<18)for(let k=0;k<2;k++)quad(p(i,1.78+.15*k),p(i+1,1.78+.15*k),p(i+1,1.93+.15*k),p(i,1.93+.15*k),(i+k)%2?'#f4d2c4':'#202136')
  else if(i<36||i%4<2)quad(p(i,1.81),p(i+1,1.81),p(i+1,1.917),p(i,1.917),'#edc3b6','#fdd8c7','#c59a9f','#bd91a3')
 }
 // Painted floor contact shadows anchoring the left racks, pit-tech station, backdrop & foreground right bench
 const contactShadow=(x,z,w,d,edge='#2b4c5e',core='#101828')=>{
  floor(x,0.089,z,w,d,core,edge)
  floor(x+.08,.090,z+.06,Math.max(.05,w-.16),Math.max(.05,d-.12),core)
 }
 contactShadow(16.72,70.30,4.54,.92,'#2d4c5e','#111829')       // left helmet/hover-pad rack base
 contactShadow(17.50,70.95,1.25,.56,'#2d4c5e','#111728')       // pit technician stool & station
 contactShadow(15.44,71.96,.52,4.12,'#283c50','#121222')       // Dirt Angel backdrop base
 contactShadow(18.45,76.62,1.08,2.14,'#2d4c5e','#121828')      // foreground right bench (R1/I)
 // Fairing plates, cheek shrouds, vents, chrome wings & leg armour follow the rider rig.
 const B=(x,y,z)=>[17.3+S*(x*dc-z*dn),.34+S*(.16+y),74+S*(x*dn+z*dc)]
 for(const s of [-1,1]){
  const side=(x,y,z)=>B(x,y,z*s)
  // 4-blade sculpted metallic chrome angel-wing fairing reliefs behind the #14 plate
  const wing=(u,h,d)=>side(-.74-u,.775+h,.178+d)
  for(let i=0;i<4;i++){
   const h=.068-.052*i,t=.46-.058*i
   face([wing(-.1,h,0),wing(t,h+.112,.018),wing(t-.052,h+.022,.025),wing(.16,h-.032,.015),wing(-.08,h-.048,0)],'#8e4c7c',frost,'#fff0df','#b092b4',frost)
  }
  // Sculpted angular aerodynamic nose fairing & chrome trim cheek edge
  const fender=[[.35,1.09,.192],[.66,1.142,.216],[.918,1.050,.178],[1.124,.978,.140]]
  let prev
  for(const [x,y,w] of fender){
   const row=[side(x,y+.032,0),side(x,y,w*.76),side(x,y-.042,w),side(x,y-.172,w*.84),side(x,y-.192,0)]
   if(prev)for(let j=0;j<4;j++)quad(prev[j],row[j],row[j+1],prev[j+1],...[ [rose,blush,rose,rose],[blush,frost,blush,rose],['#e72374',rose,'#ac115b','#9e185d'],[plum] ][j])
   prev=row
  }
  face(prev,'#95225d',rose,rose,plum,plum)
  // Aerodynamic side tank/mid-fairing sculpted cowling plates framing the #14 plate cleanly (|z|<=.208)
  quad(side(.52,1.04,.168),side(.05,1.02,.198),side(-.12,.89,.206),side(.44,.86,.188),blush,rose,'#ba1868',rose)
  quad(side(.52,1.04,.168),side(.05,1.02,.198),side(.03,1.06,.145),side(.50,1.08,.125),frost,'#ffd2e8',blush,frost)
  quad(side(-.14,.92,.188),side(-.68,.95,.162),side(-.74,.84,.155),side(-.16,.79,.194),'#c21b6d',rose,plum,'#6e164a')
  // Front fork clevis gusset bracket connecting fork lower to leading-link hub
  face([side(.76,.29,.152),side(.66,.46,.152),side(.56,.37,.152)],STEEL,frost,'#7e879c')
  for(let i=0;i<4;i++){const h=.47+.036*i;quad(side(.145,h,.15),side(.145,h,.188),side(.145,h+.014,.188),side(.145,h+.014,.15),'#6f6581',frost)}
  for(let i=0;i<4;i++){const h=.456+.036*i;quad(side(.01,h,.181),side(.17,h,.181),side(.17,h+.014,.181),side(.01,h+.014,.181),'#8d6988',frost)}
  for(let i=0;i<5;i++)beam(side(.23+i*.018,.51+i*.044,.118),side(.23+i*.018,.51+i*.044,.148),.031*S,i%2?'#d97a37':'#ffbc7c')
  beam(side(.42,1.076,.187),side(.4,1.056,.357),.012*S,STEEL)
 }
 // Open helmet and tapered portrait share a tilted local frame facing the aisle.
 const head=(x,y,z)=>{
  const u=z*.987-y*.16
  return B(.25+.82*x-.572*u,1.67+.987*y+.16*z,.572*x+.82*u)
 }
 function shell(rows){
  let prev
  for(const [y,x,r,w,c] of rows){
   const row=Array.from({length:21},(_,i)=>head(x+r*cos(i*PI/10),y,w*sin(i*PI/10)))
   if(prev)strip(prev.row,row,prev.c,prev.c,c,c)
   prev={row,c}
  }
 }
 shell([[-.238,.111,0,0,'#298279'],[-.21,.093,.086,.093,'#57bfa9'],[-.143,.056,.154,.17,'#8de7c7'],[-.075,.03,.203,.212,'#7de0c0'],[.069,.012,.215,.224,'#48aa99'],[.13,0,.14,.14,'#267074']])
 shell([[.014,-.015,.271,.256,plum],[.042,-.015,.277,.263,'#522039'],[.052,-.015,.28,.266,'#bf165f'],[.147,-.015,.251,.235,rose],[.224,-.015,.19,.181,'#ff73ac'],[.276,-.015,.104,.1,blush],[.296,-.015,0,0,'#ffd4e1']])
 for(let i=0;i<16;i++)for(const s of [-1,1]){
  const q=(j,k)=>head(-.015+.284*cos(.19*j)*(k?.976:1),.045+.255*sin(.19*j)*(k?.976:1),s*.063*k)
  quad(q(i,0),q(i+1,0),q(i+1,1),q(i,1),(i+(s>0?1:0))%2?plum:rose)
 }
 for(const s of [-1,1]){
  const p=(x,y,z)=>head(x,y,z*s)
  const gem=(a,r,c)=>put('round',...a,r*S,r*S,r*S,c,0,0,0,true)
  // Swept black lashes and purple irises over the mint cheek.
  const eye=(u,v,d=0)=>p(.215-.055*u+.027*v+d,-.086+.032*u+.056*v,.103+.069*u)
  const shape=[[-1,-.31],[-.61,.57],[.18,.96],[.96,.78],[.85,-.28],[.37,-.91],[-.38,-.9]]
  for(let i=0;i<shape.length;i++)face([eye(0,0,.024),eye(...shape[i]),eye(...shape[(i+1)%7])],plum,'#160d24','#110918')
  for(let j=0;j<12;j++){
   const rim=i=>eye(.57*cos(i*PI/6),.84*sin(i*PI/6),.026)
   face([eye(0,0,.032),rim(j),rim(j+1)],'#0f0819',j<6?'#230d31':'#b850d7','#50207c')
  }
  gem(eye(-.18,.38,.04),.013,frost)
  gem(eye(.28,-.39,.036),.006,'#ffcff9')
  face([eye(.54,.79),eye(1.26,1.03),eye(.76,.18)],plum)
  beam(p(.248,-.014,.046),p(.201,.014,.14),.009*S,plum)
  for(let j=0;j<3;j++)gem(p(.174-.009*j,-.153+.009*j,.118+.012*j),.007,'#ffce82')
  beam(p(-.115,.084,.178),p(.01,-.132,.181),.095*S,rose,false,10)
  gem(p(.067,-.102,.256),.018,frost)
  for(let j=0;j<3;j++){
   const a=p(.026,-.064+.028*j,.246),b=p(-.16,.001+.065*j,.35),c=p(-.102,-.072+.043*j,.314)
   face([a,b,c],'#289c92','#b9ffe4','#4ac2a6')
   beam(a,b,.009*S,'#9affdf')
  }
  const feeler=[[.149,.202,.105],[.17,.288,.126],[.16,.375,.149],[.126,.469,.179]]
  for(let i=1;i<4;i++)beam(p(...feeler[i-1]),p(...feeler[i]),(.021-.003*i)*S,'#70efd7')
  crest((u,h,d)=>head(.126+d,.469+h,s*.179+u),.065,false,'#ffd342')
 }
 const lip=(z,h)=>head(.207-.26*Math.abs(z),h,z)
 for(const s of [-1,1]){
  face([lip(0,-.2),lip(s*.049,-.182),lip(s*.077,-.144),lip(0,-.169)],plum)
  face([lip(0,-.184),lip(s*.041,-.173),lip(s*.064,-.153),lip(0,-.166)],frost)
 }
 put('round',...head(.225,-.131,0),.022*S,.014*S,.018*S,'#53bea1')
 // Recessed dark nose bezel & bold glowing 5-point star headlight
 const hb=(u,h,d)=>B(1.116+d,.908+h,u)
 quad(hb(-.105,-.095,.002),hb(.105,-.095,.002),hb(.095,.095,.002),hb(-.095,.095,.002),plum,'#1d1028','#3a1b44',plum)
 crest((u,h,d)=>B(1.128+d,.908+h,u),.102,false,lit)
 // Raked dash, a round boost gauge with tick marks, and the red launch button.
 put('post',...B(.367,1.167,0),.078*S,.045*S,.078*S,plum,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),DIRT_A).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,.94))))
 for(let i=0;i<9;i++){
  const t=.55+i*.63
  put('stone',...B(.344+.032*cos(t),1.184+.044*cos(t),.055*sin(t)),.008*S,.008*S,.008*S,i<4?aqua:i<7?gold:rose,0,0,0,true)
 }
 beam(B(.34,1.182,0),B(.356,1.214,.04),.006*S,rose,true)
 put('round',...B(.343,1.132,.178),.022*S,.022*S,.022*S,'#ff2d34',0,0,0,true)
 // Original enlarged #15 sits proud of the checker enamel.
 yz(15.669,.14,72.02,3.96,3.62,'#331b36','#160e1d')
 for(const [v,h] of [[.63,.236],[2.95,.18]]){
  const p=(i,k)=>[15.678,v+h*k+.17*sin(.42*i-1.2)+i*.015,72.046+.195*i]
  for(let i=0;i<20;i++)for(let k=0;k<2;k++)quad(p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1),(i+k)%2?'#481f3d':'#210f26')
 }
 // Armored top cornice beam & bottom plinth skirt along the Dirt Angel backdrop
 box(15.65,3.84,74.0,.24,.18,4.16,'#3a2742')
 yz(15.772,3.76,72.0,4.0,.06,'#6f4d78','#b9859e')
 yz(15.774,3.78,75.18,.78,.085,'#ff7c20',lit)                  // glowing top-right amber cornice accent light
 box(15.64,.18,74.0,.22,.16,4.12,'#261830')
 for(const s of [-1,1]){
  const z=74+1.949*s
  box(15.628,1.931,z,.16,3.7,.094,'#714459')
  for(const h of [.22,1.34,2.82,3.48]){
   put('post',15.736,h,z,.045,.05,.045,'#e99154',0,0,PI/2)
  }
  for(const h of [.49,2.44,3.04]){
   const bar=(w,x,c,t)=>quad([x,h,z-w],[x,h,z+w],[x,h+.45,z+w+s*.12],[x,h+.45,z-w+s*.12],c,c,t,t)
   bar(.124,15.731,plum,'#77454b');bar(.068,15.734,'#ff761d',gold);bar(.046,15.736,gold,lit)
  }
  for(let i=0;i<3;i++){
   const y=1.76+i*.245,r=.37+i*.11
   const q=(d,h,x=15.56)=>[x,y+h,z+s*d]
   const edge=[[0,0],[r*.76,.136],[r,.42],[0,.206]]
   const front=edge.map(([d,h])=>q(d,h,15.646)),back=edge.map(([d,h])=>q(d,h,15.47))
   face(front,'#935373','#dca68c',frost,'#fff8e5');face(back,'#aa7a86',frost,frost,'#d39d90')
   strip(front,back,'#6a3b58','#a56c60','#eaa880','#ffdb9e')
  }
 }
 // Mid-distance R1 west bay wall (strictly inside R1 x=15.08..15.42, z=76.08..80.4) & distant terracotta canyon rock arch
 yz(15.10,.10,76.08,4.35,4.15,'#261835','#4b274b')
 yz(15.14,1.34,76.08,4.35,.16,'#ff6e24',gold)                  // warm amber garage dado stripe
 yz(15.14,1.52,76.08,4.35,.07,rose,blush)                      // pink speed-line stripe
 for(let b=0;b<3;b++){
  const z0=76.35+b*1.28
  yz(15.13,1.72,z0,1.06,1.42,'#1b1228','#351d42')              // recessed illuminated bay shelf alcove
  for(let s=0;s<3;s++){
   const sy=1.84+s*.42
   yz(15.15,sy,z0+.06,.94,.055,teal,'#45b2c2')
   yz(15.15,sy+.06,z0+.10,.86,.035,gold,lit)
   box(15.22,sy+.14,z0+.36,.16,.12,.22,s%2?rose:aqua)          // distant boxed toy silhouettes on mid-distance shelves
   box(15.22,sy+.14,z0+.74,.16,.12,.22,s%2?gold:'#a85cf0')
  }
 }
 // Iconic circular sandstone canyon rock arch silhouette rising above the far-right wall
 for(let i=0;i<16;i++){
  const a1=i*PI/8,a2=(i+1)*PI/8,rIn=.68,rOut=1.08,cy=4.32,cz=77.8
  const p=(a,r,x)=>[x,cy+r*sin(a),cz+r*cos(a)]
  if(cy+rIn*sin((a1+a2)/2)>3.2){
   quad(p(a1,rIn,15.15),p(a2,rIn,15.15),p(a2,rOut,15.15),p(a1,rOut,15.15),'#c75038','#e66c45','#ff9d5c','#dc5d3c')
   quad(p(a1,rIn,15.15),p(a2,rIn,15.15),p(a2,rIn,15.32),p(a1,rIn,15.32),'#75283a','#91323d','#521d36','#682339')
  }
 }
 // Visors sit proud of a faceted shell. Each lid gets different brows, fins or spikes + grounded pedestal shadow.
 function helmet(x,y,z,i,r=1){
  const colors=['#fa622a','#ffe8d5','#7cdeba','#cb388f','#ff65a4','#f8ebe3']
  const lens=['#1e8dda','#71319d','#ffa126','#fa71be','#51f9c6','#50d2ff'][i],paint=colors[i]
  const p=(a,b,c)=>[x+a*r,y+b*r,z+c*r]
  const shape=(k,a,b,c,w,h,d,color,...rot)=>put(k,...p(a,b,c),r*w,r*h,r*d,color,...rot)
  // Painted circular contact shadow right beneath each brass helmet pedestal
  const sh=ring(x,y+.003,z,.21*r,10)
  for(let k=0;k<10;k++)face([[x,y+.004,z],sh[k],sh[k+1]],'#1c0e26','#4a1b3c','#4a1b3c')
  shape('post',0,.034,0,.160,.068,.160,'#e89549')
  shape('post',0,.072,0,.112,.024,.112,gold)
  shape('post',0,.123,0,.042,.136,.042,'#332449')
  shape('round',0,.319,0,.248,.233,.242,paint)
  shape('round',0,.275,.061,.252,.152,.227,plum)
  shape('box',0,.185,.205,.18,.048,.09,dark)                   // sculpted lower chin-guard bar
  shape('round',.075,.485,.135,.085,.03,.05,'#ffffff',0,0,-.5,true)   // gloss glint off the key lamp
  for(const s of [-1,1]){
   shape('post',s*.226,.28,.014,.062,.048,.062,STEEL,0,0,PI/2)
   shape('post',s*.252,.28,.014,.032,.012,.032,plum,0,0,PI/2)
  }
  const wrap=[[-.239,.09],[-.166,.247],[-.076,.29],[0,.297],[.076,.29],[.166,.247],[.239,.09]]
  const arch=(v)=>wrap.map(([a,c],j)=>p(a,.371+v*(j===3?.57:1)-a*a*.75,c))
  strip(arch(.015),arch(-.014),frost,frost,lens,lens)
  strip(arch(-.014),arch(-.11),lens,lens,'#231934','#322543')
  strip(arch(-.11),arch(-.128),lens,frost,lens,lens)
  if(i===0)for(let j=-1;j<=1;j++)shape('box',.087*j,.478,.139,.049,.028,.135,frost,.58)
  if(i===1||i===2)for(const j of i===1?[-1,1]:[-2,-1,0,1,2]){
   const a=j*.079
   shape('tri',a,.464-.018*j*j,-.011,.34,i===1?.207:.124,.038,i===1?'#fffbef':'#b3ffe3',0,PI/2,-.35)
  }
  if(i===3){
   for(let j=-2;j<=2;j++)shape('spire',.222*sin(j*.63),.314+.242*cos(j*.63),.008,.045,.2,.045,'#fba6ec',0,0,-j*.63)
   shape('box',0,.179,.227,.274,.077,.045,frost)
   for(let j=-2;j<=2;j++)shape('box',j*.052,.18,.252,.029,.033,.01,plum)
  }
  if(i===4)for(const s of [-1,1]){
   beam(p(s*.095,.489,.042),p(s*.152,.715,.038),r*.012,aqua)
   crest((a,h,d)=>p(s*.152+a,.715+h,.038+d),.062,false,gold)
  }
  if(i===5)shape('box',0,.49,.126,.075,.025,.18,rose,.6)
 }
 // Sharpened mini hover-bike: twin glowing VEYR pads (zero wheels!), chrome forks, bars, windscreen & wings.
 function racer(x,y,z,a,k,i,shadow=false){
  const f=rig(x,y,z,a,k,{pitch:i===3?.2:-.05}),{K,W}=f
  const collar=(u,y1,y2,r,c,cap=false)=>{
   const p=(j,y)=>W(u+r*cos(j*PI/4),y,r*sin(j*PI/4))
   for(let j=0;j<8;j++)quad(p(j,y1),p(j+1,y1),p(j+1,y2),p(j,y2),c,c,ink(c).clone().multiplyScalar(1.45),c)
   if(cap)face(Array.from({length:8},(_,j)=>p(j,y1)),c)
  }
  const paint=[rose,'#9253de',aqua,'#ffad34'][i%4]
  const glowCol=i%2===0?aqua:rose
  if(shadow){
   const sh=ring(x,y-.022,z,.32*k,10)
   for(let j=0;j<10;j++)face([[x,y-.021,z],sh[j],sh[j+1]],'#141526','#1c4654','#1c4654')
  }
  for(const s of [-1,1]){
   const r=s===1?.140:.158
   collar(s*.245,.025,.098,r,plum)
   collar(s*.245,0,.028,r*.98,glowCol,true)
   K('stone',s*.245,.100,0,r,.056,r,STEEL)
   beam(W(.27,.130,s*.055),W(.096,.268,s*.070),k*.022,STEEL)
   beam(W(.08,.26,s*.08),W(.06,.27,s*.16),k*.014,dark)          // mini handlebars
   K('tri',-.22,.210,s*.072,.218,i===2?.19:.124,.024,i%2?gold:frost,false,0,0,.68)
  }
  K('stone',-.059,.195,0,.285,.122,.158,paint)
  K('stone',.020,.272,0,.122,.096,.116,plum)
  K('box',.150,.228,0,.066,.046,.142,lit,true)
  K('box',-.24,.235,0,.04,.032,.09,rose,true)                  // tiny glowing tail light
  if(i===1||i===2)for(const s of [-1,1])K('stone',-.016,.195,s*.108,.225,.058,.056,i===2?'#1481a1':gold)
 }
 // Spare glowing VEYR hover-pad prop for illuminated display cases & foreground bench
 function sparePad(x,y,z,r,glow,tiltX=0){
  const f=rig(x,y,z,0,r,{roll:tiltX}),{K}=f
  K('post',0,0,0,.38,.11,.38,'#1d1c26')
  K('post',0,.045,0,.40,.03,.40,STEEL)
  K('round',0,.075,0,.22,.095,.22,GUN)
  K('post',0,.115,0,.13,.022,.13,glow,true)
  K('post',0,-.065,0,.31,.026,.31,glow,true)
  K('band',0,-.055,0,.36,.36,.36,glow,true,PI/2)
 }
 // Suspended helmet rail, overhead garage floodlights, arched teal ribs, pegboards & lower illuminated hover-pad cubbies.
 box(18.99,1.826,70.302,4.54,2.36,.098,'#633249')
 box(18.99,2.284,70.672,4.6,.113,.788,'#9d385f')
 xy(16.76,2.215,70.92,4.46,.035,gold,lit)                      // warm under-shelf LED strip lighting pegboards
 for(const x of [16.81,18.433,19.56,21.162]){
  box(x,1.512,70.405,.099,1.692,.16,teal)
  beam([x,1.886,70.43],[x,2.234,70.971],.065,teal)
  put('post',x,2.296,71.074,.04,.026,.04,gold,PI/2)
  beam([x,2.334,70.331],[x,4.82,70.331],.044,teal)
  // Arched teal steel garage truss rib with glowing amber slot light sweeping up toward overhead raceway
  beam([x,2.34,70.36],[x,3.06,70.94],.058,teal)
  beam([x,3.06,70.94],[x,3.38,71.36],.048,teal)
  xy(x-.028,2.54,70.64,.056,.34,'#ff8022',lit)
  // Industrial overhead garage floodlight hood & warm glowing lamp
  put('flute',x,3.12,70.92,.16,.13,.16,'#244958',.32)
  put('post',x,3.06,70.95,.12,.028,.12,lit,0.32,0,0,true)
  // Additive warm golden downward garage light-cone shaft illuminating the helmet row
  beamLit([[x-.11,3.06,70.95],[x+.11,3.06,70.95],[x+.46,1.82,71.16],[x-.46,1.82,71.16]],'#ffcf72','#ffcf72','#160c04','#160c04')
  beamLit([[x-.09,3.06,70.95],[x+.09,3.06,70.95],[x+.36,2.28,70.72],[x-.36,2.28,70.72]],'#ffe29a','#ffe29a','#1a0f04','#1a0f04')
 }
 for(let i=0;i<5;i++){
  const x=20.63-.808*i
  xy(x-.354,.727,70.358,.7,1.481,'#2a1835','#ba5874')
  xy(x-.342,2.263,71.073,.684,.042,'#ff8c2d',lit)
  const cy=2.82, halo=['#ffd36a','#ff8fc4','#ffe9a8','#ffc14d','#8ffff0'][i]
  for(let k=0;k<14;k++){
   const p=(j,r)=>[x+r*cos(j*PI/7),cy+r*1.12*sin(j*PI/7),70.358+r*.004]
   face([[x,cy,70.362],p(k,.37),p(k+1,.37)],'#140a20','#2a1234','#2a1234')
   quad(p(k,.37),p(k+1,.37),p(k+1,.43),p(k,.43),'#fff3c4','#fff3c4',halo,halo)
  }
  helmet(x,2.34,70.74,i,1.4)
 }
 for(let i=0;i<4;i++){
  const x=[20.797,19.981,18.003,17.203][i],rim=[rose,gold,'#39dfdf',blush][i]
  box(x,1.609,70.475,.647,1.006,.061,'#913556')
  xy(x-.292,1.147,70.507,.584,.898,'#602552','#ea6b8c')
  box(x,2.122,70.495,.231,.036,.088,plum)
  for(let j=0;j<3;j++){
   const y=1.321+j*.278
   if(i===1){crest((a,h,d)=>[x+a,y+h,70.584+d],.096,true);continue}
   if(i===3){
    put('post',x,y,70.59,.105,.146,.105,plum)
    put('post',x,y,70.59,.114,.028,.114,j%2?aqua:rose,0,0,0,true)
    continue
   }
   box(x,y,70.565,.514,.172,.085,j%2?gold:rim)
   for(const s of [-1,1]){
    const u=x+.119*s
    xy(u-.093,y-.067,70.612,.186,.134,plum,j%2?'#47b6da':'#be7dfa')
    xy(u-.065,y+.017,70.614,.048,.030,frost)
   }
  }
  box(x,.724,70.722,.793,.128,.754,teal)
  xy(x-.281,.7,71.105,.562,.046,gold,lit)
  racer(x,.815,70.793,2.48,.903,i,true)
  // Lower bay cabinets (strictly flush with shelf z<=71.06, zero walkway encroachment!):
  // Illuminated glass-front spare hover-pad cubbies on bays 0, 1, 3; teal tool-drawer chest on bay 2 behind pit tech.
  box(x,.13,70.71,.79,.09,.70,'#1c4e5e')                       // grounded cabinet base plinth
  if(i===2){
   box(x,.41,70.64,.74,.50,.56,'#236578')
   for(let d=0;d<3;d++){
    xy(x-.31,.19+d*.155,70.93,.62,.125,'#194957','#2b7c92')
    box(x,.255+d*.155,70.95,.22,.024,.03,gold)
   }
  }else{
   const padGlow=i===1?aqua:rose
   box(x,.41,70.38,.78,.54,.06,'#3a1f3f')
   for(const s of [-1,1])box(x+s*.365,.41,70.71,.055,.54,.68,teal)
   xy(x-.33,.18,70.42,.66,.46,'#241332','#6e2b58')             // warm backlit cubby interior
   xy(x-.31,.61,70.44,.62,.038,gold,lit)                       // inner cubby top LED strip
   floor(x-.32,.185,70.43,.64,.56,'#1f142e',padGlow)           // painted pad glow reflection on cubby deck
   sparePad(x,.345,70.73,.56,padGlow,-.26)                     // spare glowing VEYR hover-pad angled toward camera
   // Clear showcase glass front pane with diagonal specular sheen (+1 shared translucent mesh)
   glass([[x-.335,.18,71.045],[x+.335,.18,71.045],[x+.335,.64,71.045],[x-.335,.64,71.045]],'#8eeaff','#64d8f2','#d8fbff','#9ef2ff')
   glass([[x-.26,.22,71.05],[x-.14,.22,71.05],[x+.08,.60,71.05],[x-.04,.60,71.05]],'#ffffff')
  }
 }
 // Small lemon pit technician hanging from the right end of the goggle station + grounded stool column & castors.
 box(17.968,.794,71.13,1.159,.1,.393,teal)
 put('post',18.268,.48,71.12,.038,.72,.038,STEEL)              // stool chrome center column
 for(let c=0;c<4;c++){
  const ca=c*PI/2+.4
  beam([18.268,.16,71.12],[18.268+.17*cos(ca),.11,71.12+.17*sin(ca)],.018,STEEL)
  put('round',18.268+.17*cos(ca),.105,71.12+.17*sin(ca),.025,.025,.025,dark)
 }
 put('post',18.268,.899,71.119,.183,.093,.183,plum)
 put('round',18.266,1.108,71.139,.154,.222,.168,'#1aa8ae')
 put('round',18.266,1.396,71.156,.25,.227,.194,'#ffbc22')
 beam([18.3,1.543,71.12],[18.382,1.763,71.123],.015,'#ffdc61')
 put('round',18.382,1.763,71.123,.048,.048,.048,'#ffda50')
 for(let j=-1;j<=1;j++){
  const x=18.236+j*.142,y=1.412-.028*j*j,z=71.338-.037*j*j
  put('round',x,y,z,.079,.091,.061,plum)
  put('stone',x,y,z+.048,.056,.068,.037,'#47d8ff',0,0,0,true)
  put('stone',x+.018,y+.021,z+.08,.012,.015,.016,frost,0,0,0,true)
 }
 for(const s of [-1,1]){
  beam([18.25,1.177,71.149+s*.133],[18.064,1.059,71.149+s*.129],.031,gold)
  beam([18.064,1.059,71.149+s*.129],[17.921,1.216,71.149+s*.08],.025,STEEL)
 }
 helmet(17.697,.844,71.076,5,1.2)
 // Cropped foreground right bench (R1/I): mini winged hover-bikes, chrome wing fairing kit, turquoise ribbed hose & spare glowing hover-pad.
 for(let j=0;j<4;j++){
  const z=76.92+.45*j
  box(18.96,.788,z,.34,.068,.40,j%2?'#7d39a3':gold)
  if(j%2===0)racer(18.96,.855,z,PI,.48,j,true)
  else if(j===1){
   for(let i=0;i<6;i++)put('post',18.93,.856,z-.12+.046*i,.064,.040,.064,i%2?'#1d949c':aqua,PI/2)
   put('post',19.04,.855,z-.06,.042,.11,.042,rose,PI/2)        // spare pink anodized fork cylinder
   crest((u,h,d)=>[18.947+u,.932+d,z+h],.048,true)
  }else{
   sparePad(18.95,.875,z,.36,aqua,0)                           // spare glowing turquoise hover-pad on purple tray
  }
 }
 // Layered coral buttes and two inset honey moons behind the high return lane.
 xy(15.31,2.325,70.104,6.46,3.745,'#ffb468','#a63368')
 for(const [x,y,r] of [[16.75,3.84,.443],[17.538,4.077,.164]]){
  put('post',x,y,70.146,r,.048,r,'#ffe6a7',PI/2,0,0,true)
  for(let j=0;j<3;j++)put('post',x+r*.55*cos(2*j),y+r*.58*sin(2*j),70.179,r*(.09+.047*j),.025,r*(.09+.047*j),'#ffbe80',PI/2,0,0,true)
 }
 for(let j=0;j<11;j++){
  const x=15.55+.584*j,h=[1.83,1.5,.65,.92,1.45,1.81,1.31,.82,1.27,1.92,1.8][j]
  let last
  for(const [v,w,offset] of [[0,.67,0],[.42,.367,0],[.49,.33,.03],[.63,.25,.07],[.92,.195,.04],[1,.13,.093]]){
   const row=[-1,-.41,.31,1].map((k,i)=>[Math.max(15.08,x+k*w+offset),2.54+v*h+.043*k,70.207+(j%2)*.069+(i>0&&i<3?.129:0)])
   if(last)for(let k=0;k<3;k++)quad(last[k],last[k+1],row[k+1],row[k],...(v===.49?['#a64042','#b34039','#e64a33','#ff8553']:[
    ['#dc473a','#d93737','#fe9652','#fab565'],['#a12e49','#ce4142','#ef6b37','#fa8040'],['#622447','#632447','#a2423d','#bf483a']
   ][k]))
   last=row
  }
 }
 // Closed slot circuit. The near return climbs above the field of view; the back
 // straight banks toward the aisle above the rider's antennae.
 const path=(t,u=0,h=0)=>{
  const a=cos(t),b=sin(t),rise=Math.max(0,(a+b+.72)/2.134)
  return [18.85+(2.896+u)*a,3.76+.128*b+3.135*rise*rise+u*(.29-.34*b)+h,73.33+(2.491+u)*b]
 }
 const section=[[-.263,.083],[-.26,0],[-.155,-.014],[.142,-.014],[.25,0],[.263,.09],[.286,.072],[.284,-.106],[.23,-.174],[.123,-.174],[-.129,-.174],[-.221,-.174],[-.274,-.093],[-.263,.083]]
 const bands=['#ffbdd6','#fc569d','#b5156d','#ff4386','#ffb694','#ffdcde','#e93278','#cc844f','#312c47','#185062','#2c263e','#ba8056','#dd296d']
 const n=48
 for(let i=0;i<n;i++){
  const t=i*2*PI/n,q=(i+1)*2*PI/n
  for(let j=0;j<section.length-1;j++){
   const p=section[j],r=section[j+1],c=j===9&&i%3===1?lit:bands[j]
   quad(path(t,...p),path(q,...p),path(q,...r),path(t,...r),c,c,ink(c).clone().multiplyScalar(.52),ink(c).clone().multiplyScalar(.72))
  }
  if(i%5===0){
   const [x,y,z]=path(t,.309,-.112)
   beam([x,y,z],[x,8.26,z],.024,'#567185')
   for(const s of [-1,1]){
    beam(path(t,s*.32,-.12),path(t,0,-.214),.041,teal)
    beam(path(t,s*.31,-.139),path(t,0,-.552),.06,teal)
    put('stone',...path(t,s*.33,-.135),.049,.049,.049,gold,0,0,0,true)
   }
  }
 }
 for(const [t,j,h] of [[4.055,2,.196],[3.488,3,.074]]){
  const [x,y,z]=path(t,0,h)
  racer(x,y,z,Math.atan2(-2.49*cos(t),2.896*sin(t)),.82,j)
 }
 for(const first of [2.59,4.39,5.28]){
  for(let i=0;i<5;i++){
   const t=first+i*.104,s=t+.104
   beam(path(t,-.225,.55),path(s,-.225,.55),.009,plum)
   if(i===0||i===4){const a=i===0?t:s;beam(path(a,-.225),path(a,-.225,.63),.016,teal)}
   const flag=(u,v)=>path(t+.052+.048*u*(1-.51*v),-.225+v*.026,.548-v*.154)
   for(let k=-1;k<1;k++){
    quad(flag(k,0),flag(k+1,0),flag(k+1,1),flag(k,1),(k+i)%2?frost:plum)
    face([flag(k,1),flag(k+1,1),flag(0,2)],(k+i)%2?plum:frost)
   }
  }
 }
 // Overhead raceway starting-light gantry with individual lamp visors
 box(16.023,3.138,75.368,.155,.276,.89,plum)
 beam([16.023,3.154,75.368],[16.023,3.59,75.368],.048,teal)
 for(let i=-1;i<=1;i++){
  const lz=75.368+.261*i
  put('post',16.143,3.138,lz,.108,.164,.108,'#a56139',0,0,PI/2)
  box(16.21,3.245,lz,.12,.024,.18,plum,0,0,-.22)               // sun-visor hood over each start lamp
  put('post',16.23,3.138,lz,.082,.030,.082,i===-1?'#ffa323':lit,0,0,PI/2,true)
 }
 const warm=(pts,...shades)=>pushFace(wPts,wCols,wIdx,pts,...shades)
 // warm pool on the cool floor around the stage
 for(let k=0;k<32;k++){
  const q=(j,r)=>[17.3+r*cos(j*PI/16),.093,74+r*sin(j*PI/16)]
  warm([q(k,1.8),q(k+1,1.8),q(k+1,3.4),q(k,3.4)],'#c26a1e','#c26a1e','#000000','#000000')
 }
 // two gold key shafts falling across the bike from the raceway
 for(const [x,z] of [[16.2,72.4],[16.0,75.3]])for(let k=0;k<10;k++){
  const p=(j,y,r)=>[(y>1?x:17.3+(x-17.3)*.25)+r*cos(j*PI/5),y,(y>1?z:74+(z-74)*.25)+r*sin(j*PI/5)]
  warm([p(k,4.3,.14),p(k+1,4.3,.14),p(k+1,.4,.9),p(k,.4,.9)],'#4a3210','#4a3210','#000000','#000000')
 }
 const makeMesh=(P,C,I,mat,name)=>{
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
  geo.setIndex(I)
  const m=new T.Mesh(geo,mat);m.name=name;g.add(m)
 }
 makeMesh(points,colors,indices,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),'R1 · Dirt Angel pit and raceway')
 if(gIdx.length)makeMesh(gPts,gCols,gIdx,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.22,depthWrite:false}),'R1 · Dirt Angel display glass')
 makeMesh(wPts,wCols,wIdx,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}),'R1 · Dirt Angel warm key light')
 if(lIdx.length)makeMesh(lPts,lCols,lIdx,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending}),'R1 · Dirt Angel overhead light shafts')
}

// ===== R2 · the launch pits ===========================================================================================================
// Static painted light: the scenery, the floor, and the little stamped parts on the buggy share one draw.
function launchPits(g){
 const {box,put,beam}=ctx
 const positions=[],colors=[],indices=[],inks=new Map()
 const ink=c=>{
  if(c.isColor)return c
  if(!inks.has(c))inks.set(c,new T.Color(c))
  return inks.get(c)
 }
 const face=(pts,...shades)=>{
  const base=positions.length/3
  pts.forEach(([x,y,z],i)=>{
   positions.push(x,y,-z)
   const c=ink(shades[i]??shades[0])
   colors.push(c.r,c.g,c.b)
   if(i>=2)indices.push(base,base+i-1,base+i)
  })
 }
 const quad=(a,b,c,d,...shades)=>face([a,b,c,d],...shades)
 const xy=(x,y,z,w,h,b,t=b)=>quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],b,b,t,t)
 const ground=(x,z,w,d,y,b,t=b)=>quad([x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],b,b,t,t)
 const honey='#ffad3e',lamp='#fff3be',blue='#25748a',shade='#241936'
 // An inset cyclorama with broken spires, a sandstone bridge and a banked elevated circuit.
 // Everything stays inside the existing north shell, below the 8.3 metre roof.
 xy(23.02,4.28,81.66,16.94,3.95,'#ffe6bd','#3a9fff')
 // Soft sunlit canyon sky clouds & warm distant horizon strata bands.
 for(const [cx,cy,cw,ch] of [[24.2,6.95,2.4,.32],[28.8,7.35,3.2,.36],[34.4,7.05,2.9,.34],[37.9,6.65,1.8,.28]]){
  xy(cx,cy,81.63,cw,ch,'#ffdcb2','#fff5e2')
  xy(cx+.25,cy+ch*.72,81.62,cw*.62,ch*.48,'#fff0d4','#ffffff')
 }
 // Deep stepped horizontal sandstone canyon wall strata ribs behind the foreground spires.
 for(let r=0;r<4;r++){
  const y0=4.34+r*.42, h=.34-r*.03, z0=81.58-r*.025
  const bot=['#6b2640','#8a2f46','#b83f3a','#d85535'][r]
  const top=['#a63844','#d94e38','#f37b42','#ffb866'][r]
  for(let s=0;s<8;s++){
   const sx=23.1+s*2.1, sw=2.12, dip=.14*sin(s*1.7+r)
   quad([sx,y0,z0],[sx+sw,y0,z0],[sx+sw,y0+h+dip,z0-.04],[sx,y0+h-dip,z0-.04],bot,bot,top,top)
   quad([sx,y0+h-dip,z0-.04],[sx+sw,y0+h+dip,z0-.04],[sx+sw,y0+h+dip+.06,z0+.02],[sx,y0+h-dip+.06,z0+.02],'#ffd08a','#ffad5c','#ff9a4a','#ffe0a6')
  }
 }
 function stack(x,z,r,h){
  let last
  for(const [k,s,dx] of [[0,1,0],[.26,.86,-.06],[.32,.78,-.08],[.4,.93,-.04],[.64,.52,.12],[.72,.58,.13],[.91,.32,.15],[1,.16,.23]]){
   const row=[-1,-.36,.5,1].map((p,i)=>[x+r*(dx+p*s),4.44+h*k+p*.08,z-[0,.18,.14,0][i]*s])
   if(last)for(let i=0;i<3;i++){
    const batten=k===.4||k===.72
    quad(last[i],last[i+1],row[i+1],row[i],...(
     batten?['#7d2c48','#6a2442','#da5238','#ff8c4c']:
     [['#e55330','#ed6535','#ffb35d','#ffd694'],['#a73547','#8c2742','#ef5536','#fc7b43'],['#4d1e3d','#7e2b49','#ad3646','#9a324d']][i]))
   }
   last=row
  }
 }
 for(const [x,r,h] of [[23.9,.85,2.69],[25.1,.47,1.47],[27.4,1.1,2.36],[29,.54,1.57],[30.3,.7,2.75],[32.1,.48,1.3],[34.6,1.23,2.91],[36.8,.6,2.46],[38.6,1.25,3.18]])stack(x,81.46,r,h)
 // Stylized low-poly canyon pine perched on the sunlit right mesa ridge.
 for(const [ty,tr,th,c0,c1] of [[5.08,.36,.44,'#185c58','#38a87a'],[5.40,.28,.40,'#1f7064','#4bc48a'],[5.68,.19,.34,'#2b8a72','#7ce098']]){
  face([[37.82-tr,ty,81.24],[37.82+tr,ty,81.24],[37.82,ty+th,81.18]],c0,c1,c1)
 }
 quad([37.76,4.82,81.25],[37.88,4.82,81.25],[37.86,5.12,81.24],[37.78,5.12,81.24],'#5c2d34','#8c4a38','#7a3c34','#4a222c')
 for(const [x,w] of [[24,3.4],[30.3,4.45],[36.76,2.3]]){
  let prev
  for(let i=0;i<=7;i++){
   const t=i/7, y=4.65+1.68*sin(PI*t)+.34*t, u=x+w*t
   const row=[[u,y,81.15],[u,y+.34+.12*cos(i*2),81.09],[u,y+.45+.12*cos(i*2),81.21],[u,y-.12,81.38]]
   if(prev){
    quad(prev[0],row[0],row[1],prev[1],'#8d3047','#ab3242',i%2?'#fa683c':'#d84a33','#ff8750')
    quad(prev[1],row[1],row[2],prev[2],'#ffad66','#ff8a4f','#ff6040','#ffb05e')
    quad(prev[0],row[0],row[3],prev[3],'#7e2543','#8e2d44','#451c3c','#421939')
   }
   prev=row
  }
 }
 for(const [x,r,s] of [[26.9,3.78,-1],[33.9,4.54,1]]){
  let last
  for(let i=0;i<=26;i++){
   const t=i*PI/13, u=x+r*cos(t), z=79.75+1.04*sin(t), y=6.03+s*.9*cos(t)+.56*sin(t)
   const row=[[u,y,z],[u,y+.18,z],[u,y+.252,z],[u-.41*cos(t),y-.09,z-.4*sin(t)]]
   if(last){
    quad(last[0],row[0],row[1],last[1],'#192546','#433052','#158fa2','#47c5c5')
    quad(last[1],row[1],row[2],last[2],i%2?'#fff2c4':'#ff8a30')
    quad(last[0],row[0],row[3],last[3],i%3?'#642c44':'#e27435','#562440','#1c2141','#202346')
   }
   if(i%6===0){
    beam([u,y,z],[u,4.71,80.62],.067,'#285565')
    if(i%12===0)beam([u,y-.28,z],[u-.55*s,4.71,80.62],.036,'#1c4154')
   }
   last=row
  }
 }
 // Faceted arch soffits. The warm centre vertices are the pools below the work lights.
 const bays=[23.18,26.68,30.16,32.87,37.84,39.82]
 const workLight=(x,y,z,r)=>{
  put('flute',x,y,z,r,.16,r,'#443049')
  put('post',x,y+.07,z,r*.52,.05,r*.52,'#262436')
  put('post',x,y-.075,z,r*1.04,.04,r*1.04,honey,0,0,0,true)
  put('post',x,y-.102,z,r*.83,.024,r*.83,lamp,0,0,0,true)
 }
 for(let i=0;i<bays.length-1;i++){
  const a=bays[i], b=bays[i+1], x=(a+b)/2, w=b-a
  const back=81.23, lip=80.12, hot=['#bd5093','#f54938','#cc579b','#9450bb','#da515e'][i]
  const rim=[[a,.081],[b,.081],[b,3.2],[b,4.66],[a,4.66],[a,3.2],[a,.081]]
  for(let j=0;j<rim.length-1;j++){
   const [u,y]=rim[j], [v,h]=rim[j+1]
   face([[x,3.63,back-.01],[u,y,back-.01],[v,h,back-.01]],hot,y>3?'#361c45':'#191329',h>3?'#361c45':'#191329')
  }
  const shoulder=i===3?4.16:3.83
  const arc=[[a+.12,3.13],[a+.45,shoulder],[x-.52,4.31],[x,4.46],[x+.52,4.31],[b-.45,shoulder],[b-.12,3.13]]
  for(let j=0;j<arc.length-1;j++){
   const [u,y]=arc[j],[v,h]=arc[j+1]
   quad([u,y,lip],[v,h,lip],[v,4.7,lip],[u,4.7,lip],'#15344d',j%2?'#204860':'#122c47',j%2?blue:'#35859a','#276279')
   // Stepped inner beveled arch rib molding catching cool cyan edge light and deep navy reveal.
   quad([u,y-.06,lip-.04],[v,h-.06,lip-.04],[v,h,lip],[u,y,lip],'#3da3b8','#27788e','#15344d','#122842')
   quad([u,y,lip],[v,h,lip],[v,h,back],[u,y,back],'#10172e','#211931','#4b2446','#221631')
  }
  for(const s of [-1,1]){
   const u=x+s*(w/2-.12)
   quad([u,.08,lip],[u,3.13,lip],[u,3.13,back],[u,.08,back],'#161831','#214058','#251932','#151328')
  }
  // Stepped architectural back-wall framing tailored per bay (Turbo Shift, Turbo Puff, Pop Ops, Radbug).
  if(i===0){
   // Turbo Shift bay: stepped plum vertical architectural wall ribs framing the dark neon sign & badge.
   for(const sx of [-1.22,-.82,.82,1.22])xy(x+sx-.06,.12,back-.04,.12,3.75,'#231336','#4c2664')
   xy(a+.28,3.92,back-.03,w-.56,.10,'#3b1f54','#6a3488')
  }else if(i===1){
   // Turbo Puff bay: stepped chamfered crimson garage recess + warm golden sunburst rays.
   for(const s of [-1,1]){
    quad([x+s*1.58,3.62,back-.06],[x+s*1.26,4.08,back-.06],[x+s*1.58,4.08,back-.06],[x+s*1.58,3.62,back-.06],'#5e0e22','#7a1228','#480a1b','#5e0e22')
    xy(x+s*1.52-.04,.12,back-.06,.08,3.56,'#5e0e22','#a81c2c')
   }
   for(let k=0;k<7;k++){
    const ang=-.95+k*.315
    face([[x,1.55,back-.04],[x+sin(ang)*1.45,1.55+cos(ang)*1.75,back-.04],[x+sin(ang+.12)*1.45,1.55+cos(ang+.12)*1.75,back-.04]],'#ffae3d','#d83824','#b31a26')
   }
  }else if(i===3){
   // Radbug bay: stepped architectural shadow ribs & recessed dark gunmetal marquee beam strictly BELOW the RADBUG logo.
   for(const ry of [.75,1.45,2.15])xy(a+.20,ry,back-.04,w-.40,.08,'#1b142c','#432856')
   box(x,2.92,80.78,w-.36,.16,.44,'#18273e')
   xy(a+.20,2.97,80.555,w-.40,.05,'#2e7b91','#4ec0cf')
  }
  workLight(x,4.38,80.25,.208)
 }
 for(const x of bays){
  box(x,2.39,80.64,.25,4.62,1.08,'#13516a')
  xy(x-.12,.1,80.088,.24,4.58,'#14283f','#38889a')
  // Fluted pilaster highlight rib & stepped chamfered pedestal base.
  xy(x-.04,.62,80.074,.08,3.72,'#193b55','#4ea6b8')
  box(x,.34,80.12,.305,.51,.27,'#142943')
  box(x,.16,80.08,.36,.20,.32,'#102136')
  box(x,.59,80.10,.33,.06,.29,'#26687f')
  // Column sconce housing with glowing amber glass & dark horizontal louver bars.
  box(x,2.88,80.01,.208,.42,.17,'#542c39')
  xy(x-.063,2.74,79.916,.126,.28,honey,lamp)
  for(const ly of [2.79,2.88,2.97])box(x,ly,79.908,.15,.018,.025,'#3d1e2b')
  box(x,4.61,80.03,.22,.18,.38,blue)
  box(x,4.78,80.01,.28,.12,.30,'#3796aa')
  workLight(x,4.45,79.89,.164)
 }
 box(31.46,4.71,80.61,16.92,.09,1.21,'#28869a')
 // Stepped parapet fascia rib & dark recessed shadow reveal across the full pit-lane header.
 xy(23.02,4.75,79.99,16.92,.14,'#163c54','#45a7ba')
 xy(23.02,4.66,79.995,16.92,.06,'#0e2036','#16334a')
 // The under-marquee spots rake the crawler's backboard, leaving the original logotype untouched.
 for(const x of [34.74,36.26]){
  const hot=x<35?'#bc3870':'#8844bc'
  const p=[x,2.64,80.842]
  for(const s of [-1,1]){
   face([p,[x+s*.754,2.79,80.842],[x+s*.754,.127,80.842]],hot,'#28192f','#211734')
   face([p,[x+s*.754,.127,80.842],[x,.127,80.842]],hot,'#211734','#322038')
   face([p,[x,2.79,80.842],[x+s*.754,2.79,80.842]],hot,'#f785bb','#28192f')
  }
  workLight(x,2.83,80.705,.141)
 }
 // Draped checker pennants along the bay cornice plus dramatic upper-left & upper-right canyon festival runs.
 const pennantRun=(p0,p1,sag,n,scale=1)=>{
  const P=t=>[p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t-sag*sin(t*PI),p0[2]+(p1[2]-p0[2])*t+.14*sin(t*PI)]
  for(let i=0;i<n;i++){
   const [x,y,z]=P((i+.5)/n),[u,v,w]=P((i+1)/n)
   beam(P(i/n),[u,v,w],.014,'#d88e60')
   const flag=(j,k)=>[x+.142*scale*j*(1-k*.3)+.025*k,y-k*.162*scale+j*(v-y)*.47,z-.038*k-.022*(j===0)]
   for(let j=-1;j<1;j++)for(let k=0;k<3;k++)
    quad(flag(j,k),flag(j+1,k),flag(j+1,k+1),flag(j,k+1),(i+j+k)%2?'#211828':'#fff0cf')
  }
 }
 for(const [a,b,h,n] of [[23.18,26.68,5.26,6],[30.16,32.87,4.51,5],[32.87,39.82,5.21,9]]){
  if(h>4.7)for(const tx of [a,b])beam([tx,h,79.82],[tx,4.7,80.13],.026,'#965034')
  pennantRun([a,h,79.82],[b,h,79.82],.33,n,1)
 }
 // Dramatic high-angle pit-lane checkered pennant diagonals sweeping down from left & right canyon sky.
 pennantRun([23.08,6.22,79.35],[27.15,4.96,79.82],.26,9,1.05)
 pennantRun([36.35,4.96,79.82],[39.88,6.05,79.38],.22,7,1.0)
 // Turquoise duct suspended from two track outriggers. Broken gold lights on its underside.
 const rotor=(a,r,y)=>[28.63+1.22*r*cos(a),y-.78,77.45+1.22*r*sin(a)]
 for(const s of [-1,1]){
  beam([28.63+1.05*s,3.95,77.45],[28.63+2.64*s,5.6,79.3],.11,'#19404f')
  beam([28.63+1.6*s,4.08,77.45],[28.63+2.10*s,5.38,78.55],.055,'#2f92a6')
 }
 const cross=[[1.53,4.97],[1.61,4.73],[1.5,4.56],[1.26,4.5],[1.23,4.49],[1.06,4.49],[.98,4.56],[.98,4.86]]
 for(let i=0;i<32;i++){
  const a=i*PI/16,b=a+PI/16
  const bands=['#38cccf',i%8===0?'#ee7832':'#137b8d','#13344a','#d26c28',i%8<5?'#ffdf77':'#341e33','#b3532d','#533455']
  for(let j=0;j<cross.length-1;j++){
   const p=cross[j],q=cross[j+1],c=bands[j],d=ink(c).clone().multiplyScalar(j===4?1.15:.56+.25*cos(a))
   quad(rotor(a,...p),rotor(b,...p),rotor(b,...q),rotor(a,...q),c,c,d,d)
  }
  if(i%2===0)quad(rotor(a,1.0,4.485),rotor(a+.2,1.0,4.485),rotor(a+.2,1.24,4.485),rotor(a,1.24,4.485),'#ffd25a','#ffd25a','#fff3c0','#fff3c0')
  if(i%4===0)quad(rotor(a,.21,4.59),rotor(a+.43,.21,4.61),rotor(a+.82,.995,4.81),rotor(a+.4,.995,4.62),'#773f39','#2f2030','#262137','#a96645')
  // Four sculpted outward-swept turquoise aero fairing fins gripping the rotor rim.
  if(i%8===2){
   quad(rotor(a,1.56,4.88),rotor(a+.32,1.56,4.88),rotor(a+.28,1.94,4.74),rotor(a+.04,1.94,4.74),'#4de0df','#229cb0','#186d80','#2fb8c4')
   quad(rotor(a,1.52,4.62),rotor(a+.32,1.52,4.62),rotor(a+.28,1.94,4.74),rotor(a+.04,1.94,4.74),'#123146','#1c4860','#26768c','#183d54')
  }
 }
 put('flute',28.63,3.86,77.45,.42,.3,.42,'#d17437',PI)
 put('post',28.63,3.70,77.45,.22,.05,.22,shade)
 put('band',28.63,3.68,77.45,.25,.25,.18,'#ffbe54',PI/2,0,0,true)
 // Fired tile with directional canopy shade, deep painted contact shadows and warm spill from the garage doors.
 const floorColor=(x,z)=>{
  const light=Math.max(0,Math.min(1,.57+.65*sin(x*1.24+z*1.85)+.28*cos(z*3.3)))
  const sun=ink('#6a2d42').clone().lerp(ink('#fc8352'),light)
  // Warm pit-bay light spill pools in front of Turbo Puff and beneath the under-marquee spots.
  const puffGlow=Math.max(0,1-Math.hypot((x-28.37)/2.1,(z-76.75)/1.15))
  sun.lerp(ink('#ffaa60'),puffGlow*.38)
  const shiftGlow=Math.max(0,1-Math.hypot((x-25.1)/1.55,(z-76.95)/1.05))
  sun.lerp(ink('#63b6bf'),shiftGlow*.22)
  for(const [u,v] of [[24.6,76.3],[29.6,76.0],[34.2,75.3]])sun.lerp(ink('#ffc474'),Math.max(0,1-Math.hypot((x-u)/1.9,(z-v)/1.7))*.55)
  // Tight grounded contact shadows hugging each hero plinth, pit cabinet, remote tray & rock terrace.
  for(const [u,v,r,dz,str] of [
   [25.1,78.3,1.58,1.38,.92],[28.37,78.3,1.76,1.25,.95],[31.5,76.35,1.02,1.35,.92],
   [31.5,78.4,1.35,1.55,.90],[34.4,76.0,.82,.72,.78],[35.1,77.9,2.0,1.6,.95]
  ]){
   const d=Math.hypot((x-u)/r,(z-v)/dz)
   sun.lerp(ink('#261533'),Math.max(0,Math.min(str,1.62-d)))
  }
  return sun
 }
 ground(23.2,70.2,16.6,11.6,.082,'#5a273c','#361934')
 for(let j=0;j<10;j++)for(let i=0;i<14;i++){
  const x=23.2+i*16.6/14,z=70.2+j*1.16,w=16.6/14-.016,d=1.144
  const corners=[[x,.085,z],[x+w,.085,z],[x+w,.085,z+d],[x,.085,z+d]]
  face(corners,...corners.map(([u,,v])=>floorColor(u,v)))
  ground(x,z,w,.014,.087,floorColor(x,z).multiplyScalar(1.55))
 }
 // Crisp dark contact shadow skirts directly under each display footprint.
 for(const [x,z,w,d] of [[26.86,77.52,3.02,1.58],[30.98,75.60,1.04,4.14],[33.9,76.6,2.9,2.7]]){
  ground(x,z,w,d,.088,'#1d1028','#2a1738')
 }
 for(const x of [25.73,31.12,35.85]){
  ground(x,75.44,.76,.29,.09,'#352033','#f5a672')
  ground(x+.025,75.46,.71,.25,.092,'#2c192f')
  for(let i=1;i<9;i++)ground(x+.08*i,75.47,.03,.23,.094,'#673744','#c17968')
 }
 // Bold weathered cream-and-ochre curved racing track stripes sweeping across the left foreground.
 for(const [r,w] of [[4.66,.165],[5.06,.155]])for(let i=0;i<16;i++){
  const p=(j,d)=>[23.22+(r+d)*sin(.098*j),.091,70.20+(r+d)*cos(.098*j)]
  const worn=i%5===2
  quad(p(i,0),p(i+1,0),p(i+1,w),p(i,w),worn?'#cc7f62':'#f4bf92','#ffdda8',worn?'#d88c68':'#ffebc0','#f2b686')
 }
 // Painted pit-lane bay threshold guide dashes along the front of the launch bays.
 for(const bx of [23.85,26.62,27.02,29.88,33.75,37.15]){
  ground(bx,76.82,.38,.065,.091,'#f2ae6e','#ffd99a')
 }
 pitStation(face,xy)
 turboPuff(g,face)
 {
  // gold shafts from the arch lamps onto the three rides
  const P=[],C=[],I=[]
  for(const [x,z,r] of [[25.1,78.3,1.15],[28.5,78.3,1.45],[35.0,77.9,1.5]])for(let k=0;k<12;k++){
   const p=(j,y,q)=>[x+q*cos(j*PI/6),y,z+q*.7*sin(j*PI/6)]
   const o=P.length/3
   for(const [pt,c] of [[p(k,4.2,.16),'#8a5a20'],[p(k+1,4.2,.16),'#8a5a20'],[p(k+1,.35,r),'#000000'],[p(k,.35,r),'#000000']]){const t=ink(c);P.push(pt[0],pt[1],-pt[2]);C.push(t.r,t.g,t.b)}
   I.push(o,o+1,o+2,o,o+2,o+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I)
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.3,depthWrite:false,blending:T.AdditiveBlending}))
  m.name='Crawler Canyon · ride key light';g.add(m)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.name='Crawler Canyon · launch pits'
 g.add(mesh)
}

// A cabinet inside the existing R2/I table. The ten west-facing cast cards and their shelf stay clear.
function pitStation(face,xy){
 const {put,box,beam}=ctx
 const teal='#1a7488',navy='#14253f',orange='#ff8025',oak='#b86d3b',oakHi='#df9a5a'
 box(31.5,.756,77.68,.797,1.086,3.897,navy)
 box(31.5,1.292,77.68,.896,.083,3.996,orange)
 // Warm honey-oak workbench inlay top & recessed steel trim lip (clears west cast cards at x=31.07).
 box(31.55,1.339,77.68,.68,.014,3.82,oak)
 box(31.55,1.348,77.68,.64,.008,3.76,oakHi)
 box(31.5,.259,77.68,.884,.093,3.996,orange)
 for(const z of [75.744,79.61])for(const x of [31.115,31.885]){
  put('post',x,.768,z,.064,1.112,.064,orange)
  put('post',x,.192,z,.074,.193,.074,'#554456')
  put('round',x,1.285,z,.078,.076,.078,orange)
  // Anodized steel corner bolt caps & bumper collars on the tubular orange cabinet frame.
  put('post',x,1.21,z,.072,.028,.072,navy)
  put('post',x,.34,z,.072,.028,.072,navy)
 }
 for(let i=0;i<3;i++){
  const y=.333+i*.299
  xy(31.18,y,75.716,.64,.278,'#13445e','#358c97')
  xy(31.2,y+.253,75.712,.6,.019,'#69bcbd')
  box(31.5,y+.152,75.706,.325,.088,.039,'#17203a')
  xy(31.35,y+.153,75.683,.3,.055,'#b06f64','#ffe6b3')
  // Corner drawer rivets on south-facing tool chest fronts.
  for(const sx of [-.26,.26])put('seed',31.5+sx,y+.22,75.708,.012,.012,.012,STEEL)
  for(const z of [76.22,77.055,79.08]){
   box(31.097,y+.134,z,.043,.263,.777,teal)
   box(31.074,y+.17,z,.045,.074,.416,'#35253c')
   box(31.06,y+.196,z,.02,.045,.396,'#ffcf93')
  }
 }
 // A graduated row of spanners on the long side of the tool chest + top magnetic socket rail.
 box(31.075,1.175,78.11,.035,.045,.94,navy)
 for(let i=0;i<7;i++){
  const sz=77.72+i*.13
  put('post',31.052,1.175,sz,.022,.038,.022,i%2?STEEL:orange,0,0,PI/2)
 }
 for(let i=0;i<5;i++){
  const z=77.72+i*.197,y=.477+i*.047
  box(31.091,.817,z,.05,.74,.08,'#41263d')
  put('post',31.054,1.094,z,.062,.031,.062,STEEL,0,0,PI/2)
  put('post',31.054,1.094,z,.035,.049,.035,'#2b1e33',0,0,PI/2)
  box(31.07,(1.058+y)/2,z,.03,1.058-y,.049,STEEL)
  for(const s of [-1,1])beam([31.07,y+.04,z],[31.07,y-.051,z+s*.056],.022,STEEL)
 }
 // Power cells bolted to the deck behind the portraits with an articulated task lamp.
 for(const [i,c] of ['#ee3e78','#ff6827','#ffd933','#19ccac','#37bbff','#cc53ef'].entries()){
  const z=77.85+i*.218,h=.218+i*.024
  put('post',31.338,1.38+h/2,z,.081,h,.081,c,0,0,0,true)
  put('post',31.338,1.392+h,z,.079,.048,.079,STEEL)
  put('post',31.338,1.4,z,.093,.062,.093,navy)
 }
 // Workbench boost-oil canister & colorful anodized bolt parts tray (south of the power cells, well clear of cast cards).
 put('post',31.38,1.425,77.52,.058,.15,.058,'#e89c28')
 put('post',31.38,1.425,77.52,.061,.045,.061,'#d4202a')
 put('spire',31.38,1.535,77.52,.042,.08,.042,STEEL)
 beam([31.38,1.54,77.52],[31.36,1.60,77.45],.009,STEEL)
 box(31.39,1.364,77.18,.15,.026,.22,'#26293a')
 for(const [dx,dz,c] of [[-.035,-.05,'#d9ff2e'],[.035,-.04,'#2fd8f2'],[-.02,.04,'#ff3fa4'],[.03,.05,'#ff8a1c']]){
  put('post',31.39+dx,1.384,77.18+dz,.018,.024,.018,c)
 }
 const joint=[31.292,1.865,79.47],head=[31.29,2.027,79.117]
 beam([31.292,1.37,79.38],joint,.036,orange)
 beam(joint,head,.038,orange)
 put('round',...joint,.078,.078,.078,navy)
 put('flute',...head,.151,.15,.151,teal)
 put('post',head[0],head[1]-.08,head[2],.129,.019,.129,'#fff59e',0,0,0,true)

 // ---- Stepped wooden/metal collectible display rack along the east half of the pit workbench (x=31.52..31.89, z=76.62..79.28) ----
 // Keeps all 10 west-facing cast cards (x=31.07), the 6 power cells (x=31.34) and the 3-eyed attendant (z=76.11) 100% clear!
 box(31.68,1.462,77.96,.34,.026,2.64,oak)
 box(31.68,1.477,77.96,.32,.008,2.60,oakHi)
 box(31.515,1.462,77.96,.016,.032,2.66,teal)                                   // teal steel front shelf edge rail
 box(31.78,1.662,78.00,.22,.024,2.46,oak)
 box(31.78,1.676,78.00,.20,.008,2.42,oakHi)
 box(31.675,1.662,78.00,.014,.030,2.48,orange)                                 // orange steel upper shelf trim rail
 for(const rz of [76.70,77.56,78.42,79.22]){
  put('post',31.55,1.40,rz,.018,.12,.018,navy)
  put('post',31.86,1.52,rz,.020,.36,.020,navy)
  put('post',31.86,1.72,rz,.024,.03,.024,orange)
 }
 beam([31.86,1.71,76.70],[31.86,1.71,79.22],.014,teal)                         // slim upper rear guard rail
 // Small angled pit-lane telemetry mini-screen mounted on the north rack stanchion.
 const mon=rig(31.78,1.79,79.16,-.55,1)
 mon.K('box',0,0,0,.22,.16,.03,navy)
 mon.K('box',0,0,-.018,.18,.11,.01,'#142a48')
 mon.K('box',-.03,.01,-.024,.09,.018,.008,'#2fd8f2',true)
 mon.K('box',.02,-.025,-.024,.11,.016,.008,'#d9ff2e',true)
 mon.K('seed',.06,.025,-.024,.014,.014,.014,'#ff8025',true)

 // ---- Tiny readable shelf story 1: Three individually designed mini collectible buggies on Tier 1 (y = 1.482) ----
 // 1a) Mini Turbo Puff micro-racer (tangerine body, 4 black wheels with gold hubs, silver turbo + cream puff cone)
 {
  const m=rig(31.61,1.482,76.86,-.62,1), {K:MK}=m
  MK('box',0,.004,0,.24,.006,.16,'#1e192a')                                    // tiny checkered display mat
  for(let i=0;i<5;i++)MK('box',-.09+i*.045,.008,.06,.022,.004,.022,i%2?'#fff0cf':'#1e192a')
  MK('box',.01,.052,0,.17,.052,.092,'#ff8a1c')
  MK('round',.055,.068,0,.048,.032,.042,'#ffaa38')
  MK('box',-.02,.085,0,.045,.038,.062,INK)                                     // tiny seat + roll hoop
  MK('box',-.04,.106,0,.014,.044,.068,'#ff8a1c')
  for(const wx of [-.055,.058])for(const sz of [-1,1]){
   MK('post',wx,.032,sz*.055,.030,.024,.030,'#1e1a26',false,PI/2)
   MK('post',wx,.032,sz*.068,.015,.008,.015,'#ffd778',false,PI/2)
  }
  for(const sz of [-1,1])MK('seed',.095,.058,sz*.026,.014,.014,.014,'#fff4be',true)
  MK('post',-.07,.082,0,.028,.055,.028,STEEL,false,PI/2)                       // micro snail turbo + cream puff tail
  MK('post',-.10,.082,0,.020,.022,.020,'#d4202a',false,0,0,PI/2)
  for(let i=0;i<3;i++)MK('round',-.122-i*.022,.082,0,.016,.022-i*.005,.022-i*.005,'#fff0d0')
 }
 // 1b) Mini Radbug micro-crawler (royal-blue body, tall lime roll cage, 4 oversized knobby wheels with orange hubs & red shocks)
 {
  const m=rig(31.61,1.482,77.40,-.58,1), {K:MK,M:MM}=m
  MK('box',0,.004,0,.24,.006,.16,'#282338')
  MK('box',0,.078,0,.15,.034,.082,'#2349e8')
  MK('box',.055,.084,0,.042,.022,.088,'#b8ff2a')                               // tiny lime brush guard
  MK('box',-.02,.102,0,.055,.032,.058,INK)
  for(const sx of [-1,1]){
   MM([.04,.095,sx*.032],[.02,.142,sx*.030],.006,GUN)
   MM([-.05,.095,sx*.032],[-.05,.142,sx*.030],.006,GUN)
   MM([.02,.142,sx*.030],[-.05,.142,sx*.030],.006,GUN)
  }
  MK('box',-.015,.146,0,.082,.010,.066,'#b8ff2a')                              // tiny lime roof rack + amber lamps
  for(const lz of [-.02,0,.02])MK('seed',.03,.152,lz,.009,.009,.009,'#ffcc43',true)
  for(const wx of [-.062,.062])for(const sz of [-1,1]){
   MK('post',wx,.038,sz*.060,.038,.032,.038,'#1b1a20',false,PI/2)
   MK('post',wx,.038,sz*.077,.020,.008,.020,'#ff8a1c',false,PI/2)
   MM([wx*.7,.082,sz*.030],[wx,.048,sz*.046],.008,'#e8212a')                   // tiny red coilover link
  }
 }
 // 1c) Mini Turbo Shift micro-trike (lime/pink delta hull, 3 glowing cyan hover-pads, green infinity crest)
 {
  const m=rig(31.61,1.482,77.95,-.52,1), {K:MK}=m
  MK('post',0,.005,0,.11,.008,.11,'#1a1522')
  MK('band',0,.010,0,.095,.095,.095,'#d9ff2e',true,PI/2)
  for(const [px,pz] of [[.062,0],[-.048,.060],[-.048,-.060]]){
   MK('round',px,.024,pz,.036,.012,.036,'#22212b')
   MK('post',px,.026,pz,.040,.006,.040,'#ff3fa4')
   MK('post',px,.014,pz,.026,.006,.026,'#2fd8f2',true)
  }
  MK('box',0,.048,0,.14,.024,.082,'#d9ff2e')
  MK('round',.05,.058,0,.044,.018,.040,'#2fd8f2')
  MK('box',-.035,.072,0,.048,.038,.056,'#2fd8f2')
  for(const sz of [-1,1]){
   MK('box',-.08,.054,sz*.034,.055,.010,.022,'#ff3fa4',true,0,sz*-.28,0)
   MK('round',-.065,.118,sz*.024,.024,.020,.010,'#2fbe5a')                     // tiny green infinity lobes
  }
 }

 // ---- Tiny readable shelf story 2: Colorful spare hover-pads parts tray on Tier 1 north (z = 78.48..79.02) ----
 {
  box(31.61,1.490,78.75,.24,.024,.56,'#242234')
  box(31.61,1.498,78.75,.21,.014,.52,'#161522')
  const miniPad=(x,y,z,rim,glow,rx=0,ry=0,rz=0)=>{
   const mp=rig(x,y,z,ry,1,{pitch:rz,roll:rx}), {K:PK}=mp
   PK('round',0,0,0,.056,.018,.056,'#22212b')
   PK('post',0,.004,0,.060,.008,.060,rim)
   PK('dome',0,.010,0,.032,.016,.032,GUN)
   PK('post',0,.020,0,.022,.006,.022,glow,true)
   PK('post',0,-.016,0,.042,.006,.042,glow,true)
  }
  // Stacked pair + flat reserve + angled hero showcase pad on a tiny easel cradle!
  miniPad(31.59,1.518,78.57,'#ff3fa4','#2fd8f2')
  miniPad(31.59,1.552,78.57,'#d9ff2e','#2fd8f2')
  miniPad(31.62,1.518,78.74,'#ff8a1c','#ffd933')
  miniPad(31.61,1.556,78.91,'#2fd8f2','#ff3fa4',.58,-.45,.18)
  beam([31.64,1.498,78.94],[31.62,1.565,78.92],.008,STEEL)
 }

 // ---- Tiny readable shelf story 3: Stacked pit-cone sets on front-east corner & workbench edge ----
 const pitCone=(x,y,z,col='#ff7020',s=1)=>{
  box(x,y+.008*s,z,.095*s,.016*s,.095*s,'#1f1c2b')
  put('spire',x,y+.078*s,z,.038*s,.135*s,.038*s,col)
  put('post',x,y+.082*s,z,.024*s,.024*s,.024*s,'#fff6dc',0,0,0,true)
 }
 // Nested 3-cone stack tucked neatly on the front-east workbench corner beside the 3-eyed attendant.
 for(let i=0;i<3;i++)pitCone(31.82,1.352+i*.036,75.88,'#ff7020',.95)
 // Twin upright safety pit-cones flanking the front edge of the micro-racer shelf.
 pitCone(31.43,1.352,76.54,'#ff7020',.88)
 pitCone(31.43,1.352,76.72,'#b8ff2a',.82)

 // ---- Tiny readable shelf story 4: Two bespoke alien pit-crew figurines on Tier 2 (y = 1.682) ----
 // 4a) "Gears" — mint-teal cyclops pit-crew mechanic in an orange vest waving a tiny checkered racing flag!
 {
  const f1=rig(31.76,1.682,76.96,-.65,1), {K:FK,M:FM}=f1
  FK('post',0,.008,0,.052,.016,.052,navy)
  for(const sz of [-1,1])FK('post',0,.038,sz*.020,.016,.048,.016,'#263854')
  FK('round',0,.090,0,.042,.044,.038,orange)                                   // tangerine pit-crew vest
  FK('box',0,.090,-.032,.018,.048,.012,teal)                                   // vest chest stripe
  FK('round',0,.156,0,.050,.046,.046,'#5ce0b8')                                // mint-teal alien head
  FK('round',0,.160,-.040,.030,.030,.016,'#fff2b3',true)                       // big glowing cyclops eye
  FK('round',0,.160,-.050,.016,.018,.010,'#121630')
  FK('stone',-.005,.166,-.056,.006,.006,.005,'#ffffff',true)
  FK('box',0,.186,0,.056,.016,.054,'#1b1928')                                  // pit cap + goggle strap
  for(const sz of [-1,1]){
   FM([0,.192,sz*.022],[0,.232,sz*.036],.006,'#33ad95')
   FK('seed',0,.234,sz*.036,.014,.014,.014,'#d9ff2e',true)
  }
  FM([0,.105,-.038],[.032,.158,-.058],.012,'#5ce0b8')                          // raised arm waving tiny checkered flag
  FM([.032,.152,-.058],[.036,.265,-.062],.005,STEEL)
  for(let r=0;r<2;r++)for(let c=0;c<3;c++){
   FK('box',.054+c*.018,.246-r*.018,-.062,.017,.017,.006,(r+c)%2?'#1b1928':'#fff6dc')
  }
 }
 // 4b) "Beeps" — lavender-violet alien mechanic in a cyan jumpsuit holding a glowing cyan torque cell!
 {
  const f2=rig(31.76,1.682,78.26,-.52,1), {K:FK,M:FM}=f2
  FK('post',0,.008,0,.052,.016,.052,navy)
  for(const sz of [-1,1])FK('post',0,.036,sz*.018,.015,.046,.015,'#196880')
  FK('round',0,.086,0,.040,.042,.036,'#2fd8f2')                                // cyan mechanic jumpsuit
  FK('post',0,.066,0,.043,.014,.040,'#b8ff2a')                                 // bright lime toolbelt
  FK('round',0,.148,0,.048,.044,.044,'#c97ef2')                                // lavender-violet alien head
  for(const sx of [-1,1]){
   FK('round',sx*.022,.152,-.038,.016,.020,.012,'#141022')                     // twin glinting dark alien eyes
   FK('stone',sx*.020,.157,-.046,.006,.006,.005,'#ffffff',true)
   FM([sx*.022,.182,0],[sx*.038,.224,-.01],.006,'#9b54c4')
   FK('seed',sx*.038,.226,-.01,.013,.013,.013,'#ff66b8',true)
  }
  FM([-.032,.094,-.025],[-.048,.118,-.056],.011,'#c97ef2')
  FK('post',-.048,.126,-.062,.018,.042,.018,'#2fd8f2',true)                    // tiny glowing torque cell in hand
  FK('post',-.048,.148,-.062,.020,.010,.020,STEEL)
 }

 // ---- Tiny readable shelf story 5: Six crisp miniature retail toy cartons on Tier 2 & workbench north ----
 const toyCarton=(x,y,z,w,h,d,body,band,win,yaw)=>{
  const c=rig(x,y,z,yaw,1), {K:CK}=c
  CK('box',0,h/2,0,w,h,d,body)
  CK('box',0,h*.82,-d/2-.003,w*.92,h*.22,.008,band)                            // crisp brand header banner
  CK('box',0,h*.38,-d/2-.003,w*.78,h*.48,.008,win,true)                        // window-box display pane
  CK('box',-w*.12,h*.42,-d/2-.008,w*.12,h*.38,.004,'#ffffff',true,0,0,.35)     // diagonal cellophane sheen
  CK('box',0,h+.016,0,w*.32,.032,.010,band)                                    // crisp top hang-tab
 }
 // Merchandising cluster A on Tier 2 center (between Gears & Beeps): Turbo Shift, Turbo Puff, Radbug, Pop Ops cartons!
 toyCarton(31.76,1.682,77.32,.14,.19,.10,'#12101a','#d9ff2e','#5cf0ff',-.48)   // Turbo Shift mini carton
 toyCarton(31.78,1.682,77.56,.15,.20,.10,'#c4151c','#ffd23a','#ffe9b8',-.55)   // Turbo Puff mini carton
 toyCarton(31.76,1.682,77.82,.16,.18,.11,'#171720','#2349e8','#b8ff2a',-.52)   // Radbug mini carton
 toyCarton(31.77,1.862,77.82,.13,.15,.09,'#1d2f5e','#8ee32e','#ff9a2a',-.42)   // Stacked Pop Ops mini carton
 // Merchandising cluster B on Tier 2 north & workbench north-east: Hover-Pad Refill & Pit-Crew 2-Pack cartons!
 toyCarton(31.76,1.682,78.64,.14,.17,.10,'#1a7488','#ff3fa4','#7cf6ff',-.58)   // Hover-Pad Refill carton
 toyCarton(31.76,1.682,78.88,.14,.19,.10,'#3b1f54','#ffad3e','#79ec90',-.50)   // Pit-Crew 2-Pack carton
 toyCarton(31.56,1.352,79.34,.18,.21,.13,'#c4151c','#ff8a1c','#ffe9b8',-.35)   // Bonus workbench Turbo Puff gift box

 // A little three-eyed pit attendant, peeking over the near edge (now holding a tiny silver pit wrench!).
 const {K,M,W}=rig(31.572,1.371,76.114,-.51)
 for(let i=-4;i<=4;i++){
  const a=i*.415, x=sin(a),y=cos(a)
  const petal=(r,s,d)=>W(r*x+s*y,.317+r*y-s*x,d)
  const outer=petal(.405,0,.071), inner=petal(.156,0,.053)
  for(const s of [-1,1])face([inner,petal(.271,s*.081,.063),petal(.367,s*.055,.058),outer],
   '#ffbe54',s>0?'#ed559a':'#993b94',s>0?'#ff9ac7':'#eb77be','#ffc4c9')
 }
 K('round',0,.116,0,.179,.155,.128,orange)
 K('post',0,.205,-.02,.13,.026,.11,teal)                                       // pit-crew collar ring
 K('seed',0,.198,-.125,.024,.024,.014,'#ffd933',true)                          // glowing collar badge pin
 K('round',0,.346,0,.25,.206,.177,'#67e298')
 for(const s of [-1,1]){
  M([s*.101,.49,.008],[s*.14,.669,0],.015,'#33ad95')
  K('round',s*.14,.672,0,.054,.054,.054,'#ffcc4a',true)
  K('round',s*.183,.051,-.16,.088,.06,.082,'#79ec90')
  K('round',s*.152,.276,-.131,.04,.017,.013,'#ff946c',true)
 }
 // Tiny gleaming silver spanner held upright in the attendant's right hand!
 M([-.19,.04,-.17],[-.23,.24,-.19],.012,STEEL)
 K('post',-.235,.255,-.195,.028,.014,.028,STEEL,false,PI/2)
 K('post',-.235,.255,-.195,.014,.020,.014,INK,false,PI/2)
 for(const i of [-1,0,1]){
  const x=i*.126,y=.428-.04*Math.abs(i),z=-.157+.025*Math.abs(i)
  K('round',x,y,z,.078,.084,.047,'#fff2b3',true)
  K('round',x,y,z-.03,.052,.062,.03,'#121630')
  K('stone',x-.013,y+.021,z-.06,.015,.015,.009,'#ffffff',true)
 }
 K('round',0,.273,-.156,.101,.046,.017,INK)
 K('round',0,.252,-.171,.052,.016,.007,'#f46785',true)
}

// ===== R2 · Turbo Puff, Pitlane Puff (Vehicles #2) ==================================================================================
function turboPuff(g,face){
 const OR='#ff8a1c', RED='#d4202a', CREAM='#fff0d0'
 const f=rig(28.8,0,78.3,0,1)
 const top=slab(f,-.54,0,3.66,1.68,.28,'#2d1f2a','#ffd9a0','#ff7a3a')
 // Warm honey-wood pit-lane deck planks & dark steel corner bumper blocks (matches 03.png slatted pit deck).
 for(let i=0;i<6;i++){
  const pz=-.71+i*.284
  const p0=f.W(-2.29,top+.006,pz), p1=f.W(1.21,top+.006,pz), p2=f.W(1.21,top+.006,pz+.244), p3=f.W(-2.29,top+.006,pz+.244)
  face([p0,p1,p2,p3],i%2?'#d6833e':'#e4964c',i%2?'#f2ad62':'#ffbe74',i%2?'#f2ad62':'#ffbe74',i%2?'#c67334':'#d88642')
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  f.K('box',-.54+sx*1.84,.15,sz*.84,.12,.30,.12,'#1b1622')
  f.K('seed',-.54+sx*1.84,.30,sz*.84,.028,.028,.028,STEEL)
 }
 const B=rig(28.8,top,78.3,-.125,1.3), {K,M,W}=B
 const wheels=[-.557,.519]
 // Tangerine flanks taper under the nose. A three-plane chamfer catches the sunset above the bolt.
 const sections=[[-.872,.286,.748],[-.604,.384,.826],[-.286,.37,.761],[.162,.367,.76],[.49,.398,.857],[.745,.326,.803],[.917,.265,.654]]
 for(let j=1;j<sections.length;j++){
  const flank=([x,r,y],s)=>[[x,.279,r*.71*s],[x,.411,r*s],[x,y-.082,r*s],[x,y,r*.78*s],[x,y,0]].map(p=>W(...p))
  const tones=[['#773033','#ac3222','#df4617','#c03413'],['#b83713','#dc4815','#ff9725','#fb751a'],['#ff981d','#ffa425','#ffe092','#ffc95c'],['#ff9b1b','#ffbf39','#ff9b1b','#ff9d24']]
  for(const s of [-1,1]){
   const p=flank(sections[j-1],s),q=flank(sections[j],s)
   for(let k=0;k<4;k++)face([p[k],q[k],q[k+1],p[k+1]],...tones[k])
   if(j===1)face([...p,W(sections[0][0],.279,0)],'#8c2426','#b32c16','#d34d1a','#ffae34','#ff8021','#772031')
   if(j===sections.length-1)face([...q,W(sections[j][0],.279,0)],'#953437','#d84b16','#ff7f14','#ffaf44','#ff8b21','#b52f1a')
  }
 }
 // Sculpted hood air scoop ridge & chamfered nose cowl.
 K('round',.76,.56,0,.174,.226,.337,OR)
 K('box',.54,.875,0,.34,.055,.20,'#ffad32',false,0,0,-.14)
 K('box',.68,.855,0,.04,.045,.15,'#261928',false,0,0,-.14)
 K('box',-.019,.322,0,1.524,.118,.56,'#893129')
 for(const wx of wheels)M([wx,.336,-.42],[wx,.336,.42],.056,GUN)
 // Ribbed bucket, padded safety hoop and a tilted steering yoke.
 K('box',-.084,.768,0,.395,.094,.395,INK)
 K('box',-.285,.9,0,.103,.347,.432,GUN,false,0,0,.181)
 for(let i=-2;i<=2;i++)K('round',-.235,.908,i*.074,.057,.167,.043,'#473646',false,0,0,.181)
 M([-.376,1.206,-.202],[-.376,1.206,.202],.038,OR)
 M([.339,.75,0],[.24,.967,0],.035,GUN)
 M([.24,.967,-.14],[.24,.967,.14],.026,'#da4435')
 for(const sx of [-1,1]){
  M([-.33,.745,sx*.247],[-.376,1.206,sx*.202],.038,OR)
  M([.177,.936,sx*.145],[.32,1.01,sx*.145],.046,INK)
  M([.32,1.01,sx*.145],[.326,1.016,0],.029,GUN)
  const zap=[[-.322,.396],[.023,.574],[-.137,.577],[.203,.725],[.34,.738],[.019,.62],[.169,.614]]
  const bolt=(...ids)=>face(ids.map(i=>W(...zap[i],sx*.396)),'#ffe199','#fff9db','#ffedc3')
  bolt(0,1,6);bolt(1,2,5);bolt(1,5,6);bolt(2,3,5);bolt(3,4,5)
  // Cast fenders and knobby tyres with inset six-point turbine hubs.
  for(const wx of wheels){
   K('round',wx,.651,sx*.381,.353,.155,.194,OR)
   K('post',wx,.336,sx*.425,.314,.219,.314,'#211927',false,PI/2)
   K('post',wx,.336,sx*.542,.214,.036,.214,'#613548',false,PI/2)
   const polar=(t,r,d)=>W(wx+r*cos(t),.336+r*sin(t),sx*d)
   for(let i=0;i<12;i++){
    const a=i*PI/6,b=a+PI/6
    K('box',wx+.313*cos(a),.336+.313*sin(a),sx*.427,.046,.125,.231,i%2?'#403144':'#312537',false,0,0,a)
    face([polar(a,.209,.566),polar(b,.209,.566),polar(b,.168,.567),polar(a,.168,.567)],'#fbd18b','#fff6cb','#ad7359','#df9664')
    face([polar(a,i%2?.084:.171,.578),polar(b,i%2?.171:.084,.578),polar(a,0,.594)],i%2?'#ffd778':'#ff9a20',i%2?'#f66b16':'#fff49a','#f83b17')
   }
   K('stone',wx,.336,sx*.597,.062,.062,.028,RED)
  }
  // Expressive alien pit-buggy face: stacked twin glowing amber headlamp pods per side + protective cowls.
  for(const [hy,hr] of [[.625,.084],[.515,.072]]){
   K('post',.912,hy,sx*.178,hr,.062,hr,GUN,false,0,0,PI/2)
   K('post',.948,hy,sx*.178,hr*.78,.024,hr*.78,'#ffdf77',true,0,0,PI/2)
   K('seed',.960,hy+.01,sx*.178,hr*.34,hr*.34,hr*.22,'#fff9e0',true)
  }
  // Sculpted twin curved chrome exhaust header pipes snaking from the flank into the snail turbo.
  M([-.22,.46,sx*.36],[-.46,.54,sx*.42],.030,STEEL)
  M([-.46,.54,sx*.42],[-.66,.74,sx*.37],.032,'#c97b42')
  M([-.66,.74,sx*.37],[-.72,.88,sx*.28],.030,STEEL)
  M([-.34,.42,sx*.35],[-.56,.52,sx*.43],.024,'#9da5b8')
  M([-.56,.52,sx*.43],[-.74,.74,sx*.36],.026,'#c97b42')
  K('post',-.46,.54,sx*.42,.042,.038,.042,'#e76622',false,0,0,.55)
  K('post',-.66,.74,sx*.37,.044,.036,.044,'#e76622',false,0,0,.85)
 }
 // Cheeky sculpted front bumper smile, central radiator mesh & chrome bumperette rivets.
 K('box',.855,.436,0,.132,.081,.664,'#923429')
 K('box',.92,.438,0,.045,.068,.46,'#251b2a')
 for(let i=-2;i<=2;i++)K('box',.942,.438,i*.078,.014,.052,.024,'#ffad32')
 for(const sx of [-1,1])K('seed',.92,.438,sx*.28,.026,.026,.026,STEEL)
 // the turbo: a silver snail housing, red fan face on both sides, a red collar, wastegate cap, then the swirled cream exhaust cone
 K('post',-.7,.928,0,.271,.56,.271,STEEL,false,PI/2)
 K('post',-.7,1.22,0,.085,.08,.085,RED)                                        // anodized red turbo wastegate cap
 K('post',-.7,1.27,0,.052,.03,.052,'#ffad32')
 for(const sx of [-1,1]){
  K('post',-.7,.928,sx*.305,.276,.068,.276,'#e76622',false,PI/2)
  K('post',-.7,.928,sx*.344,.223,.032,.223,'#691633',false,PI/2)
  const fan=(a,r,d)=>W(-.7+r*cos(a),.928+r*sin(a),sx*d)
  for(let i=0;i<10;i++){
   const a=i*PI/5
   face([fan(a,.035,.398),fan(a+.143,.218,.364),fan(a+.388,.218,.365)],'#ffc770','#e12e18','#ff7450')
  }
  K('round',-.7,.928,sx*.393,.067,.067,.052,STEEL)
  for(let i=0;i<6;i++){
   const a=i*PI/3
   K('seed',-.7+cos(a)*.26,.928+sin(a)*.26,sx*.336,.016,.016,.016,STEEL)        // riveted turbo shroud bolts
  }
 }
 K('post',-.99,.93,0,.177,.193,.177,RED,false,0,0,PI/2)
 for(let i=0;i<6;i++){
  const r=.229-i*.034
  K('round',-1.127-i*.121,.93+.018*sin(i*2),.02*cos(i*2),.135-i*.013,r,r,i%2?CREAM:'#ffdfad',false,i*.7,0,-.28)
  K('band',-1.10-i*.121,.93+.016*sin(i*2),.018*cos(i*2),r*.92,r*.92,.14,'#d99559',false,0,PI/2,-.22)
 }
 K('stone',-1.79,.932,0,.048,.042,.042,CREAM)
 // header: a red burst board behind the toy with flames, facing the aisle
 const bd=rig(28.37,0,80.5,0,1)
 bd.K('box',0,2.01,0,3.14,3.774,.1,'#88122c');bd.K('box',0,2.01,-.06,3.0,3.62,.03,'#c4151c')
 bd.PL(g,'turbopuff',512,384,puffBurst,0,2.67,-.12,2.95,2.22,-PI/2)
 canyonMark(g,bd,puffMark,2.67,-.146,2.91,1)
 for(const s of [-1,1]){
  bd.K('box',s*1.511,2.891,-.089,.021,1.818,.018,'#ff6141',true)
  f.K('box',-.54+s*1.65,.18,-.85,.059,.146,.018,'#ffad32',true)
  // Symmetrical sculpted 3D flame wedges framing both lower corners of the crimson Turbo Puff backdrop.
  for(let i=0;i<5;i++){
   bd.K('tri',s*(-1.32+i*.15),.54+i*.08,-.092,.32,.76-i*.09,.035,i%2?'#ffc23a':'#ff8a1c',false,0,0,s*PI/2.4)
  }
 }
 bd.K('box',0,3.832,-.076,2.929,.025,.035,'#ff8057',true)
 for(const sx of [-1,1])bd.K('post',sx*1.55,.9,-.2,.07,1.8,.07,'#2d1f2a')
 ctx.sign('Turbo Puff  ·  Pitlane',28.3,.184,77.40,2.4,.18,'#2d1f2a',0,'#ffd9a0')
}

// ===== R2 · Radbug articulated rock crawler (Vehicles #6) ===============================================================================
// Ride-in interpretation of the approved #6 buggy on the existing rock terrace.
function radbug(g){
 const BL='#2349e8', LIME='#b8ff2a', OR='#ff8a1c', RED='#e8212a'
 const CX=35.0, CZ=77.9, YAW=-2.62, TOP=.48, BIG=1.32, WIDE=1.12, OUT=.11   // buggy scale, terrace spread, step offset
 // Grounded stepped canyon-rock terrace aligned to the crawler footprint (exact top at y = TOP = 0.48),
 // with a recessed 0.52 m child climb-on stair notch carved strictly inside the SW (-lz) flank (zero aisle protrusion!).
 const G=rig(CX,0,CZ,YAW,1)
 // M05 Crawler Canyon: exposed stepped basalt terrace & companion crags in a dedicated UV-equipped BufferGeometry (1.2 m/repeat).
 {
  const bPts=[],bCols=[],bUvs=[],bIdx=[],R=1.2
  const bQuad=(verts,uvs,col)=>{
   const c=new T.Color(col),base=bPts.length/3
   for(let i=0;i<4;i++){
    bPts.push(verts[i][0],verts[i][1],-verts[i][2])
    bCols.push(c.r,c.g,c.b)
    bUvs.push(uvs[i][0],uvs[i][1])
   }
   bIdx.push(base,base+1,base+2,base,base+2,base+3)
  }
  const basaltBox=(cx,cy,cz,w,h,d,col)=>{
   const x0=cx-w*.5,x1=cx+w*.5,y0=cy-h*.5,y1=cy+h*.5,z0=cz-d*.5,z1=cz+d*.5
   // Top (+Y): U = localX / 1.2, V = localZ / 1.2
   bQuad([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[x0/R,z0/R],[x1/R,z0/R],[x1/R,z1/R],[x0/R,z1/R]],col)
   // Bottom (-Y): U = localX / 1.2, V = localZ / 1.2
   bQuad([[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0]],[[x0/R,z1/R],[x1/R,z1/R],[x1/R,z0/R],[x0/R,z0/R]],col)
   // Long faces (-lz / +lz): U = localX / 1.2, V = localY / 1.2
   bQuad([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[x0/R,y0/R],[x1/R,y0/R],[x1/R,y1/R],[x0/R,y1/R]],col)
   bQuad([[x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1]],[[x1/R,y0/R],[x0/R,y0/R],[x0/R,y1/R],[x1/R,y1/R]],col)
   // End faces & step cheeks (+lx / -lx): U = localZ / 1.2, V = localY / 1.2
   bQuad([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[[z0/R,y0/R],[z1/R,y0/R],[z1/R,y1/R],[z0/R,y1/R]],col)
   bQuad([[x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1]],[[z1/R,y0/R],[z0/R,y0/R],[z0/R,y1/R],[z1/R,y1/R]],col)
  }
  // Bottom tier (y = 0..0.28), notched at lx in [-0.26, +0.26], lz in [-0.91, -0.66] for the 0.18 m lower climb-on step
  basaltBox(0,.14,.125,2.30,.28,1.57,'#dedae0')
  for(const sx of [-1,1])basaltBox(sx*.705,.14,-.785,.89,.28,.25,'#dedae0')
  // Middle tier (y = 0.27..0.41), notched at lx in [-0.26, +0.26], lz in [-0.86, -0.46] for the 2-riser climb-on landing
  basaltBox(0,.34,.20,2.18,.14,1.32,'#eeebf0')
  for(const sx of [-1,1])basaltBox(sx*.675,.34,-.66,.83,.14,.40,'#eeebf0')
  // Top tier (y = 0.38..0.48, exact top = 0.48), notched cleanly between front & rear tyres so all 4 pods sit dead-flush
  basaltBox(0,.43,.175,2.08,.10,1.27,'#ffffff')
  for(const sx of [-1,1])basaltBox(sx*.65,.43,-.635,.78,.10,.35,'#ffffff')
  // Rugged faceted basalt boulders & stepped canyon rock crags (strictly clear of the SW -lz climb-on stair notch & aisles!).
  const ico=new T.IcosahedronGeometry(1,0),icoPos=ico.getAttribute('position')
  const va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3(),fn=new T.Vector3()
  const basaltStone=(cx,cy,cz,rx,ry,rz,col)=>{
   const c=new T.Color(col)
   for(let i=0;i<icoPos.count;i+=3){
    va.set(cx+icoPos.getX(i)*rx,cy+icoPos.getY(i)*ry,-cz+icoPos.getZ(i)*rz)
    vb.set(cx+icoPos.getX(i+1)*rx,cy+icoPos.getY(i+1)*ry,-cz+icoPos.getZ(i+1)*rz)
    vc.set(cx+icoPos.getX(i+2)*rx,cy+icoPos.getY(i+2)*ry,-cz+icoPos.getZ(i+2)*rz)
    e1.subVectors(vb,va);e2.subVectors(vc,va);fn.crossVectors(e1,e2)
    const ax=Math.abs(fn.x),ay=Math.abs(fn.y),az=Math.abs(fn.z),base=bPts.length/3
    for(const v of [va,vb,vc]){
     bPts.push(v.x,v.y,v.z);bCols.push(c.r,c.g,c.b)
     if(ay>=ax&&ay>=az)bUvs.push(v.x/R,-v.z/R)
     else if(az>=ax)bUvs.push(v.x/R,v.y/R)
     else bUvs.push(-v.z/R,v.y/R)
    }
    bIdx.push(base,base+1,base+2)
   }
  }
  const boulders=[
   [-1.02,.18,.68,.42,.22,.36,'#eae6ec'],[1.00,.18,-.64,.40,.22,.34,'#f5f2f7'],
   [-1.00,.16,-.68,.38,.20,.34,'#e0dce3'],[1.02,.16,.66,.40,.20,.36,'#e5e1e8'],
   [0,.15,.92,.56,.18,.22,'#e9e5eb'],                                          // SW mid-side boulder replaced by recessed climb-on step
   [-.62,.20,.90,.34,.24,.24,'#f8f5fa'],[.62,.20,.88,.36,.22,.24,'#eeeaf0'],
   [1.16,.14,.14,.26,.18,.34,'#f2eef4'],[-1.16,.14,.12,.26,.18,.32,'#dcd8e0'],
   [.72,.24,-.84,.24,.18,.18,'#f7f4f9'],[-.72,.22,-.84,.24,.17,.18,'#e5e1e8'],
   [1.06,.34,.42,.22,.14,.22,'#fbf9fc'],[-1.06,.34,.44,.22,.14,.20,'#efeaf1']
  ]
  for(const [x,y,z,rx,ry,rz,c] of boulders)basaltStone(x,y,z,rx,ry,rz,c)
  // Faceted central basalt rock-crest spine on the top deck (low y <= TOP + 0.11, keeping 0.69 m belly daylight!)
  for(const [rx,rz,sw,sh,sd] of [[-.32,0,.38,.10,.30],[.02,.06,.44,.11,.34],[.36,-.02,.36,.09,.28]]){
   basaltStone(rx,TOP+sh*.52,rz,sw*.55,sh*.65,sd*.55,'#e4e0e8')
  }
  ico.dispose()
  const bGeo=new T.BufferGeometry()
  bGeo.setAttribute('position',new T.Float32BufferAttribute(bPts,3))
  bGeo.setAttribute('color',new T.Float32BufferAttribute(bCols,3))
  bGeo.setAttribute('uv',new T.Float32BufferAttribute(bUvs,2))
  bGeo.setIndex(bIdx)
  bGeo.computeVertexNormals()
  const bMesh=new T.Mesh(bGeo,new T.MeshStandardMaterial({
   map:matTex(m05BasaltBaseUrl,{srgb:true}),
   normalMap:matTex(m05BasaltNormUrl,{srgb:false}),
   normalScale:new T.Vector2(.75,.75),
   roughness:.83,
   metalness:0,
   vertexColors:true
  }))
  bMesh.position.copy(V(CX,0,CZ))
  bMesh.rotation.y=YAW
  bMesh.scale.set(WIDE,1,WIDE)
  bMesh.name='Radbug · M05 canyon basalt terrace'
  g.add(bMesh)
 }
 const ST=rig(CX+OUT*sin(YAW),0,CZ-OUT*cos(YAW),YAW,1)
 // Recessed 2-riser child climb-on step & grab-rail landing (SW -lz flank, strictly inside lz >= -0.91 terrace edge):
 // Step 1: h = 0.18 m (w = 0.52 m, d = 0.25 m); Step 2: h = 0.34 m (+0.16 m riser, d = 0.24 m) -> +0.14 m onto 0.48 m terrace deck
 ST.K('box',0,.09,-.785,.52,.18,.25,'#252332')                                 // step 1 dark basalt-steel riser block
 ST.K('box',0,.183,-.785,.50,.012,.23,'#171620')                               // step 1 non-slip rubber tread
 ST.K('box',0,.186,-.90,.52,.018,.026,LIME)                                    // step 1 bright lime bullnose front edge
 ST.K('box',0,.164,-.906,.48,.014,.012,LIME,true)                              // step 1 lit under-nosing guide strip
 for(const i of [0,2])ST.K('box',0,.190,-.855+i*.065,.44,.008,.022,LIME)       // step 1 outer lime non-slip grip stripes
 ST.K('box',0,.17,-.57,.52,.34,.22,'#252332')                                  // step 2 riser block
 ST.K('box',0,.343,-.57,.50,.012,.22,'#171620')                                // step 2 non-slip rubber tread
 ST.K('box',0,.346,-.67,.52,.018,.026,LIME)                                    // step 2 bright lime bullnose front edge
 ST.K('box',0,.324,-.676,.48,.014,.012,LIME,true)                              // step 2 lit under-nosing guide strip
 for(const i of [0,2])ST.K('box',0,.350,-.625+i*.055,.44,.008,.022,LIME)       // step 2 outer lime non-slip grip stripes
 ST.K('box',0,.485,-.42,.48,.012,.14,'#171620');ST.K('box',0,.488,-.46,.50,.016,.024,LIME) // top deck landing threshold pad
 // Optional M05 scuffed safety-orange climb-on tread-edge trim strips (0.52 m horizontal repeat, V clamped 0..1, zero logos).
 {
  const trPts=[],trUvs=[],trIdx=[],TR=.52
  const trQuad=(verts,uvs)=>{
   const base=trPts.length/3
   for(let i=0;i<4;i++){trPts.push(verts[i][0],verts[i][1],-verts[i][2]);trUvs.push(uvs[i][0],uvs[i][1])}
   trIdx.push(base,base+1,base+2,base,base+2,base+3)
  }
  const trBox=(cx,cy,cz,w,h,d,frontMode=true)=>{
   const x0=cx-w*.5,x1=cx+w*.5,y0=cy-h*.5,y1=cy+h*.5,z0=cz-d*.5,z1=cz+d*.5
   const u0=(x0+.26)/TR,u1=(x1+.26)/TR
   if(frontMode){
    trQuad([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[u0,0],[u1,0],[u1,1],[u0,1]])
    trQuad([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[u0,.94],[u1,.94],[u1,1],[u0,1]])
    trQuad([[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0]],[[u0,0],[u1,0],[u1,.06],[u0,.06]])
   }else{
    trQuad([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[u0,0],[u1,0],[u1,1],[u0,1]])
    trQuad([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[u0,0],[u1,0],[u1,.08],[u0,.08]])
    trQuad([[x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1]],[[u1,.92],[u0,.92],[u0,1],[u1,1]])
   }
   trQuad([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[[u1-.01,0],[u1,0],[u1,1],[u1-.01,1]])
   trQuad([[x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1]],[[u0,0],[u0+.01,0],[u0+.01,1],[u0,1]])
  }
  trBox(0,.130,-.912,.518,.042,.004,true)                                      // step 1 riser orange edge trim
  trBox(0,.290,-.682,.518,.042,.004,true)                                      // step 2 riser orange edge trim
  trBox(0,.445,-.462,.498,.042,.004,true)                                      // top deck landing threshold orange edge trim
  trBox(0,.190,-.790,.44,.008,.022,false)                                      // step 1 center orange non-slip grip stripe
  trBox(0,.350,-.570,.44,.008,.022,false)                                      // step 2 center orange non-slip grip stripe
  const trGeo=new T.BufferGeometry()
  trGeo.setAttribute('position',new T.Float32BufferAttribute(trPts,3))
  trGeo.setAttribute('uv',new T.Float32BufferAttribute(trUvs,2))
  trGeo.setIndex(trIdx)
  trGeo.computeVertexNormals()
  trGeo.translate(0,0,OUT)
  const trMesh=new T.Mesh(trGeo,new T.MeshStandardMaterial({
   map:matTex(m05TrimBaseUrl,{srgb:true,wrapS:T.RepeatWrapping,wrapT:T.ClampToEdgeWrapping}),
   normalMap:matTex(m05TrimNormUrl,{srgb:false,wrapS:T.RepeatWrapping,wrapT:T.ClampToEdgeWrapping}),
   normalScale:new T.Vector2(.65,.65),
   roughness:.62,
   metalness:.12
  }))
  trMesh.position.copy(V(CX,0,CZ))
  trMesh.rotation.y=YAW
  trMesh.name='Radbug · M05 climb-on tread trim'
  g.add(trMesh)
 }
 // Low child-height twin grab-rail handhold loops flanking the step cheeks (y = 0.76..0.90 m, strictly inside lz >= -0.88)
 for(const sx of [-1,1]){
  ST.K('post',sx*.25,.20,-.84,.045,.04,.045,GUN)
  ST.K('post',sx*.25,.49,-.48,.045,.04,.045,GUN)
  ST.TU([[sx*.25,.18,-.84],[sx*.25,.72,-.84],[sx*.25,.77,-.78],[sx*.25,.89,-.54],[sx*.25,.88,-.48],[sx*.25,.48,-.48]],.022,LIME,false,true)
  ST.M([sx*.25,.44,-.84],[sx*.25,.58,-.48],.014,GUN)                           // mid-height stiffening rail
  ST.M([sx*.25,.79,-.74],[sx*.25,.87,-.58],.028,OR)                            // tactile high-vis orange child grip sleeve
 }
 // Crawler rig anchored squarely on top of the rock terrace (y_local = 0 => y_world = 0.48).
 const B=rig(CX,TOP,CZ,YAW,BIG), {K,M}=B
 // Rugged faceted wheel-chock rock cradle & heavy steel skid track locking all 4 tyres onto the basalt terrace
 // Heavy steel longitudinal skid channel rails under left (+lz) & right (-lz) tyre tracks (right outer rail breaks cleanly around step notch)
 for(const sz of [-1,1]){
  // continuous inboard runner rail
  K('box',0,.028,sz*.385,2.06,.056,.052,GUN);K('box',0,.058,sz*.385,2.04,.012,.032,STEEL)
  // outboard runner rail (full-length on north +lz side; split into fore/aft wheel cradles around the SW climb-on notch on -lz side)
  if(sz>0){
   K('box',0,.028,.735,2.06,.056,.052,GUN);K('box',0,.058,.735,2.04,.012,.032,STEEL)
  }else{
   for(const sx of [-1,1]){
    K('box',sx*.65,.028,-.735,.76,.056,.052,GUN);K('box',sx*.65,.058,-.735,.74,.012,.032,STEEL)
    K('box',sx*.275,.040,-.735,.035,.065,.065,OR)                             // bolted orange end-cap flanking step notch
   }
  }
  // serrated steel skid cross-cleats under each tyre track & faceted steel/orange end skid bumpers
  for(const cx of [-.86,-.66,-.46,.46,.66,.86])K('box',cx,.012,sz*.56,.055,.024,.34,'#3a3c4a')
  for(const ex of [-1,1]){
   K('box',ex*1.03,.042,sz*.56,.055,.084,.42,GUN)
   K('box',ex*1.05,.046,sz*.56,.022,.056,.34,OR)
   for(const dz of [-.17,.17])K('seed',ex*1.02,.072,sz*.56+dz,.024,.024,.024,STEEL)
  }
 }
 // Heavy bolted cross-ties & faceted central basalt/steel rock-crest spine (low y <= 0.11, keeping 0.69 m belly daylight!)
 for(const cx of [-.66,.66]){
  K('box',cx,.022,0,.11,.044,1.46,GUN);K('box',cx,.046,0,.07,.012,1.38,'#4f5466')
 }
 K('box',0,.022,.165,.12,.044,1.17,GUN)                                       // center cross-tie stops cleanly behind step landing
 // Central basalt rock-crest spine stones are batched into 'Radbug · M05 canyon basalt terrace' above.
 // 8 angled faceted wedge wheel-chock pockets (fore & aft of every tyre, hugging R = 0.38 tread cleanly without clipping)
 const chock=(lx,lz,dir)=>{
  const cx=lx+dir*.28, ry=dir>0?0:PI
  K('saw',cx,.012,lz,.20,.19,.36,GUN,false,0,ry,0)                            // rugged faceted steel wedge chock
  K('saw',cx+dir*.012,.024,lz,.16,.15,.375,'#3f4354',false,0,ry,0)            // faceted cheek reinforcement rib
  K('box',cx+dir*.096,.106,lz,.024,.15,.30,OR)                                // high-vis hazard-orange outer vertical chock face
  K('box',cx+dir*.108,.106,lz,.012,.05,.24,LIME)                              // bright lime alignment stripe
  for(const dz of [-.185,.185])K('box',cx+dir*.04,.065,lz+dz,.11,.10,.028,STEEL) // bolted lateral tyre clamp gussets
 }
 // One faceted shell batch for the turned wheel sections and bevelled body panels.
 const pos=[],rgb=[],idx=[],colors=new Map()
 function face(points,tint){
  const base=pos.length/3
  if(!colors.has(tint))colors.set(tint,new T.Color(tint))
  const c=colors.get(tint)
  points.forEach(([x,y,z],i)=>{
   pos.push(x,y,-z)
   rgb.push(c.r,c.g,c.b)
   if(i>=2)idx.push(base,base+i-1,base+i)
  })
 }
 function bridge(a,b,tint){
  a.forEach((p,i)=>{
   const j=(i+1)%a.length
   face([p,a[j],b[j],b[i]],tint)
  })
 }
 // Convex outlines in the local panel plane. A narrow highlight follows the lip.
 function panel(outline,project,depth,paint,edge,side){
  const center=outline.reduce(([a,b],[x,y])=>[a+x/outline.length,b+y/outline.length],[0,0])
  const ring=(scale,z)=>outline.map(([x,y])=>project(x+(center[0]-x)*scale,y+(center[1]-y)*scale,z))
  const back=ring(0,-depth),lip=ring(0,-Math.min(.017,depth*.4)),front=ring(.09,0)
  face(back,side)
  bridge(back,lip,side)
  bridge(lip,front,edge)
  face(front,paint)
 }
 const cobalt=[BL,'#568fff','#122782'],neon=[LIME,'#e8ff70','#679702'],carbon=[GUN,'#57586a',INK]
 const sides=[-1,1]
 for(const s of sides)for(const end of sides){
  const x=end*.66,z=s*.56
  chock(x,z,1);chock(x,z,-1)
  // Shoulder, sidewall, rolled orange bead and deep inset spoke well.
  const circle=(r,d)=>Array.from({length:18},(_,i)=>{
   const a=i*PI/9
   return [x+r*cos(a),.395+r*sin(a),z+s*d]
  })
  let last=circle(.244,-.157)
  face(last,INK)
  for(const [r,d,col] of [[.315,-.15,INK],[.35,-.11,'#282733'],[.35,.11,'#191821'],[.322,.15,'#33313b'],[.26,.17,'#26252f'],[.223,.165,'#191721'],[.217,.174,'#ffad36'],[.192,.174,OR],[.18,.124,'#b13a08']]){
   const next=circle(r,d)
   bridge(last,next,col)
   last=next
  }
  face(last,'#211927')
  for(let i=0;i<6;i++){
   const a=i*PI/3
   K('box',x+.12*cos(a),.395+.12*sin(a),z+s*.144,.16,.049,.035,OR,false,0,0,a)
  }
  K('post',x,.395,z+s*.15,.072,.045,.072,OR,false,PI/2)
  K('post',x,.395,z+s*.18,.047,.028,.047,INK,false,PI/2)
  // Stagger the center row by half a lug for the broken knobby silhouette.
  for(let i=0;i<15;i++)for(const row of [-1,0,1]){
   const a=(i+(row===0?.5:0))*2*PI/15
   K('box',x+.352*cos(a),.395+.352*sin(a),z+row*.099,.052,.096,.088,row?'#34313d':'#282630',false,0,0,a)
  }
  // Splayed double wishbones and continuous helical springs.
  for(const h of [.32,.46]){
   M([end*.52,h+.04,s*.10],[x,h,s*.41],.032,'#414253')
   M([end*.29,h+.12,s*.17],[x,h,s*.41],.026,GUN)
  }
  M([x,.31,s*.384],[x,.47,s*.384],.048,INK)
  const damper=t=>[end*(.70-.09*t),.443+.39*t,s*(.372-.132*t)]
  M(damper(0),damper(1),.043,STEEL)
  for(const t of [0,.87])M(damper(t),damper(t+.13),.069,GUN)
  let previous
  for(let i=0;i<=32;i++){
   const a=i*PI/4,[u,h,v]=damper(.14+.72*i/32)
   const next=Array.from({length:5},(_,k)=>{
    const b=k*2*PI/5,r=.068+.017*cos(b)
    return [u+r*cos(a),h+.017*sin(b),v+r*sin(a)]
   })
   if(previous)bridge(previous,next,RED)
   previous=next
  }
 }
 // The low skid and cockpit follow the boxed #6 vehicle. Keep the step side
 // open above the sill and the roof high enough for the upright ride-in seat.
 K('box',0,.445,0,1.30,.17,.42,INK)
 K('box',0,.55,0,.91,.08,.59,'#383546')
 for(const end of sides){
  K('box',end*.62,.64,0,.27,.35,.33,GUN)
  M([end*.61,.831,-.29],[end*.61,.831,.29],.05,INK)
 }
 const nose=(u,v,d)=>[.94+d,v,u]
 panel([[-.19,.77],[.19,.77],[.13,.56],[-.13,.56]],nose,.24,...carbon)
 for(let i=0;i<3;i++)K('box',.946,.63+i*.047,0,.017,.021,.19+i*.029,INK)
 panel([[-.27,.48],[-.195,.592],[.195,.592],[.27,.48],[.145,.294],[-.145,.294]],(u,v,d)=>[.999+d,v,u],.102,...neon)
 panel([[-.19,.51],[-.16,.55],[.16,.55],[.19,.51],[.15,.475],[-.15,.475]],(u,v,d)=>[1.004+d,v,u],.02,INK,'#64800b',GUN)
 for(const s of sides)K('box',1.005,.383,s*.076,.012,.091,.038,INK,false,s*.21)
 // Wedge hood and paired air intakes.
 const hood=(x,z,d)=>[x,1.123-.33*x+d,z]
 panel([[.32,-.24],[.62,-.31],[.944,-.155],[.944,.155],[.62,.31],[.32,.24]],hood,.125,...cobalt)
 panel([[.405,-.14],[.732,-.108],[.732,.108],[.405,.14]],(x,z,d)=>hood(x,z,d+.031),.042,...cobalt)
 for(const x of [.49,.61])K('box',x,1.159-.33*x,0,.056,.014,.186,INK,false,0,0,-.32)
 for(const s of sides){
  const flank=(x,y,d)=>[x,y,s*(.338+d)]
  const vent=(x,y,d)=>[x,y,s*(.343+d)]
  const top=s>0?.89:.66
  panel([[-.56,top+.065],[-.51,top+.125],[.16,top],[.252,.54],[.21,.489],[-.266,.489]],flank,.066,...cobalt)
  for(const x of [-.25,-.105,.04]){
   const a=s>0?.20:.08
   panel([[x,.549],[x+.08,.549],[x+.08-a*.53,.549+a],[x-a*.53,.549+a]],vent,.026,INK,'#152c88',GUN)
  }
  panel([[-.915,.822],[-.85,.964],[-.57,.992],[-.439,.895],[-.52,.817]], (x,y,d)=>[x,y,s*(.445+d)],.22,...neon)
  panel([[.398,.86],[.436,.99],[.59,1.003],[.826,.873],[.72,.84]],(x,y,d)=>[x,y,s*(.398+d)],.229,...cobalt)
  K('box',.76,.907,s*.289,.072,.084,.159,GUN,false,0,0,-.5)
  for(const offset of [-.032,.032])K('round',.794,.914,s*(.289+offset),.033,.033,.032,'#fff2ae',true)
  K('box',-.821,.82,s*.15,.06,.09,.19,RED,true)
  // Raked A pillars and triangular rear braces, dark joints over bright tubing.
  const a=[.39,.945,s*.277],b=[.096,1.563,s*.244],c=[-.39,1.563,s*.244],d=[-.74,.927,s*.286]
  for(const [p,q] of [[a,b],[b,c],[c,d],[c,[-.38,.883,s*.29]],[d,[-.36,.52,s*.26]],[a,[.275,.52,s*.26]]])M(p,q,.037,'#515361')
  for(const p of [a,b,c,d])K('round',...p,.055,.055,.055,INK)
  K('box',-.268,.855,s*.182,.135,.409,.073,GUN,false,0,0,.145)
  M([.18,.587,s*.19],[.13,.918,s*.19],.018,STEEL)
  K('round',.13,.948,s*.19,.04,.059,.04,OR)
 }
 K('box',-.122,.642,0,.37,.104,.398,INK)
 panel([[-.179,.702],[-.17,1.082],[-.108,1.21],[.108,1.21],[.17,1.082],[.179,.702]],(u,v,d)=>[-.213-.16*(v-.702)+d,v,u],.104,...carbon)
 K('box',.338,.858,0,.154,.196,.475,INK)
 K('box',.258,.901,0,.023,.068,.19,'#2fd8f2',true)
 M([.323,.849,0],[.157,1.028,0],.025,STEEL)
 K('band',.147,1.035,0,.125,.125,.49,INK,false,0,PI/2,.49)
 M([.147,1.035,-.12],[.147,1.035,.12],.015,GUN)
 K('round',.147,1.035,0,.04,.04,.04,LIME)
 for(const x of [.096,-.39])M([x,1.563,-.244],[x,1.563,.244],.035,GUN)
 panel([[-.427,-.14],[.14,-.14],[.14,.14],[-.427,.14]],(x,z,d)=>[x,1.625+d,z],.062,...neon)
 for(const x of [.09,-.376])for(const s of sides)K('post',x,1.629,s*.095,.019,.015,.019,GUN)
 for(const s of sides){
  K('post',.17,1.50,s*.13,.085,.08,.085,'#17151f',false,0,0,PI/2)
  K('post',.215,1.50,s*.13,.066,.02,.066,'#ffb52e',true,0,0,PI/2)
 }
 const shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 shell.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 shell.setIndex(idx)
 shell.computeVertexNormals()
 const crawler=new T.Mesh(shell,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.54}))
 crawler.position.copy(V(CX,TOP,CZ))
 crawler.rotation.y=YAW
 crawler.scale.setScalar(BIG)
 crawler.name='Radbug · #6 Remote stunt buggy'
 g.add(crawler)
 const GL=rig(CX,0,CZ,YAW,WIDE)
 for(const sz of [-1,1])GL.K('box',0,.03,sz*.80+.125,2.34,.025,.03,'#3ad0ff',true)
 for(const sx of [-1,1])GL.K('box',sx*1.16,.03,.125,.03,.025,1.60,'#3ad0ff',true)
 // The remote: its own tray in front, seated flush at y = 0 and tilted toward the guest
 const R=rig(33.45,0,76.15,-.45,1.35), RK=R.K
 RK('box',0,.058,0,.82,.116,.62,'#17151f')
 RK('box',0,.118,0,.8,.024,.60,BL)
 RK('box',0,.135,0,.765,.015,.565,'#111026')
 RK('round',0,.14,0,.36,.07,.26,'#17151f');RK('round',0,.18,0,.2,.04,.18,'#2349e8')
 RK('box',-.02,.206,0,.05,.012,.14,'#2fd8f2',true)                           // glowing remote telemetry LED bar
 for(const sx of [-1,1]){
  RK('round',-.13,.174,sx*.17,.198,.067,.089,INK,false,0,sx*.28)
  RK('post',.1,.19,sx*.15,.096,.068,.096,BL)
  RK('post',.1,.23,sx*.15,.075,.03,.075,OR);RK('post',.1,.265,sx*.15,.045,.03,.045,'#17151f')
  RK('box',-.22,.18,sx*.2,.06,.04,.2,LIME,false,sx*.5)
  RK('post',-.08,.215,sx*.07,.014,.03,.014,STEEL)                            // micro toggle switches
 }
 RK('box',.2,.22,0,.04,.04,.18,LIME)
 // header board: the rainbow RADBUG on a black bar, at the back wall of the stage
 const bd=rig(35.5,0,80.9,0,1)
 bd.K('box',0,2.9,0,3.8,.2,.1,'#171720')
 canyonMark(g,bd,radbugMark,3.55,-.09,3.46)
 bd.K('box',0,3.55,0,3.6,1.1,.08,'#171720')
 bd.K('box',0,2.1,0,3.6,4.2,.06,'#3a2760')
 for(const sx of [-1,1])for(let i=0;i<5;i++)bd.K('post',sx*1.75,1.5-i*.4+.4,-.1,.2,.14,.2,'#1b1a20',false,PI/2)
 // grounded front name plate
 const sg=rig(35.0,0,75.95,0,1)
 sg.K('box',0,.196,.04,2.84,.24,.06,'#171720')
 ctx.sign('Radbug  ·  Remote stunt buggy',35.0,.20,75.93,2.75,.2,'#171720',0,'#b8ff2a')
}

// ===== R2 · Turbo Shift (Vehicles #27-28, rework of Turbo Fern) =========================================================================
// Kid-ergonomic hover trike: compact stubby delta stance (1 front steering pad + 2 wide rear stability pads), low hover clearance,
// wide bouncy padded bumper ring bolted to the deck, low wide bucket seat with curved backrest & child grab bar, and low swept steering yoke.
function turboShift(g){
 const LIME='#d9ff2e', CY='#2fd8f2', PK='#ff3fa4', GR='#2fbe5a', PADGR='#46d76e'
 const f=rig(25.1,0,78.3,0,1)
 const top=drum(f,1.18,.24,'#1a1522','#34283f','#d9ff2e')                    // top = 0.28
 // Glowing cyan inner plinth aura & vertical amber side hazard ribs (clear of SE climb-on step at -38 deg & front sign).
 f.K('band',0,top+.006,0,.84,.84,.22,CY,true,PI/2)
 for(const ang of [-160,-142,-128,-62,-14,15,45,145,175]){
  const rad=ang*PI/180
  f.K('box',cos(rad)*1.195,.14,sin(rad)*1.195,.028,.15,.055,'#ffcf3a',true,0,rad,0)
 }
 // Three-quarter front facing ESE into the aisle so side profile + wide delta stance read clearly
 const B=rig(25.1,top+.2,78.3,-.2,1.38), {K,M,TU}=B
 // Three fat ducted hover pods (nose and two wide rear), a short post to the drum and a big lit ring under it.
 f.K('post',0,top+.21,0,.19,.42,.19,'#2c2942');f.K('post',0,top+.02,0,.42,.04,.42,'#171522')
 f.K('post',0,top+.05,0,.3,.02,.3,CY,true)
 const pod=(lx,lz,r)=>{
  K('post',lx,.17,lz,r,.19,r,'#2b2740')
  K('post',lx,.20,lz,r*1.07,.09,r*1.07,LIME)
  K('post',lx,.13,lz,r*1.04,.05,r*1.04,PK)
  K('post',lx,.268,lz,r*.82,.02,r*.82,'#181527')
  K('band',lx,.282,lz,r*.83,r*.83,.3,PK,true,PI/2)
  K('post',lx,.285,lz,r*.34,.03,r*.34,CY,true)
  for(let k=0;k<3;k++)K('box',lx,.282,lz,r*1.55,.012,.05,'#cfd5e2',false,0,k*PI/3)
  K('post',lx,.065,lz,r*.72,.025,r*.72,CY,true)
 }
 pod(.66,0,.30)
 for(const sx of [-1,1]){
  pod(-.30,sx*.60,.34)
  M([-.26,.30,sx*.14],[-.30,.22,sx*.40],.06,LIME)
  K('saw',.34,.43,sx*.20,.42,.13,.08,LIME,false,sx*.22,0,-.12)
  K('box',.20,.38,sx*.245,.36,.07,.04,PK,false,0,sx*-.14,-.08)
  K('box',.06,.27,sx*.26,.50,.06,.18,'#252134')
 }
 M([.40,.30,0],[.62,.22,0],.06,LIME)
 K('round',.04,.42,0,.58,.21,.30,LIME)
 // Compact stubby delta chassis pan & rounded kid-friendly nose cowl with recessed headlamp bezels
 K('box',-.02,.27,0,.86,.08,.42,'#221e30')
 K('round',.36,.39,0,.34,.14,.28,LIME)
 K('round',.54,.36,0,.20,.10,.22,CY)
 K('box',.44,.47,0,.34,.024,.065,CY,true,0,0,-.22)                            // glowing cyan nose spine ridge
 for(const sx of [-1,1]){
  K('post',.63,.39,sx*.12,.062,.042,.062,'#1b1826',false,0,0,PI/2)            // dark sculpted headlamp bezel
  K('seed',.66,.39,sx*.12,.050,.050,.048,'#fffbd0',true)
  K('box',.04,.32,sx*.22,.64,.06,.03,PK,true)
 }
 // Low, wide, kid-ergonomic bucket seat (y_local = 0.37 => y_world = 0.65 m) with curved backrest & wrap-around grab bar
 K('round',-.18,.37,0,.26,.08,.26,CY)                                         // wide comfortable bucket cushion
 for(const sx of [-1,1])K('round',-.20,.44,sx*.23,.22,.075,.065,LIME)         // hugging side hip bolsters
 K('box',-.42,.57,0,.08,.34,.44,CY,false,0,0,.24)                             // contoured reclined kid backrest
 K('box',-.38,.57,0,.05,.25,.32,LIME,false,0,0,.24)                           // soft inner backrest pad
 K('round',-.47,.73,0,.085,.065,.22,PADGR)                                    // padded headrest bolster
 // Wrap-around safety/parent grab bar behind and around the backrest
 TU([[-.28,.46,-.26],[-.45,.76,-.24],[-.51,.84,0],[-.45,.76,.24],[-.28,.46,.26]],.028,PK,false,true)
 for(const sx of [-1,1])M([-.49,.82,sx*.14],[-.50,.32,sx*.18],.022,GUN)
 // The infinity crest on a tall swept stalk: the trike's signature from across the room.
 const lem=[];for(let i=0;i<=24;i++){const t=i*PI/12;lem.push([-.56+.19*cos(t),1.17+sin(2*t)*.13,cos(t)*.19])}
 TU(lem,.048,'#3be06a',true,true)
 M([-.48,.70,0],[-.56,1.15,0],.032,GUN)
 // Lower swept-back handlebar / steering yoke at child reach (y_local = 0.68 => y_world = 0.96 m!)
 M([.36,.39,0],[.24,.67,0],.036,GUN)
 K('round',.27,.68,0,.085,.048,.13,'#1a1726');K('box',.24,.71,0,.03,.02,.10,LIME,true)
 for(const sz of [-.035,.035])K('seed',.26,.71,sz,.014,.014,.014,sz>0?CY:PK,true) // playful dash boost LEDs
 TU([[.08,.70,-.32],[.18,.70,-.21],[.24,.67,0],[.18,.70,.21],[.08,.70,.32]],.026,GUN,false,true)
 for(const sx of [-1,1]){
  K('round',.07,.70,sx*.33,.075,.046,.046,PK,false,0,sx*.5,0)                 // chunky soft child grips
  K('seed',.02,.70,sx*.37,.04,.04,.04,LIME)
 }

 for(const sx of [-1,1]){
  K('tri',-.72,.50,sx*.24,.62,.24,.04,PK,false,sx*.35,0,PI/2.05)
  K('tri',-.66,.62,sx*.18,.46,.18,.035,CY,false,sx*.28,0,PI/2.1)
  K('box',-.98,.38,sx*.22,.52,.03,.05,PK,true)
 }
 // header: black board with the logo, the speed badge above it
 const bd=rig(25.1,0,80.4,0,1)
 bd.K('box',0,2.2,0,2.9,1.2,.08,'#08070c')
 for(const sx of [-1,1])bd.K('post',sx*1.35,1.1,0,.06,2.2,.06,GUN)
 canyonMark(g,bd,shiftMark,2.20,-.068,2.56)
 // the speed badge (#27): faceted chunky lime octagonal bezel framing the three glowing chevrons
 const bg=rig(25.1,0,80.3,0,1)
 const BY=3.45
 bg.K('post',0,BY,0,.62,.06,.62,'#08070c',false,PI/2);bg.K('post',0,BY,-.02,.68,.04,.68,LIME,false,PI/2)
 for(let i=0;i<8;i++){
  const a=i*PI/4+PI/8
  bg.K('box',cos(a)*.65,BY+sin(a)*.65,-.03,.12,.56,.09,i%2?'#c6f020':LIME,false,0,0,a)
 }
 bg.K('post',0,BY,-.045,.54,.03,.54,'#08070c',false,PI/2)
 for(let i=0;i<3;i++)for(const sy of [-1,1])bg.K('box',-.24+i*.21,BY+sy*.11,-.065,.26,.06,.03,i%2?PK:CY,true,0,0,-sy*.5)
 for(const sx of [-.5,.5])bg.M([sx,2.8,0],[sx*.6,BY-.3,0],.03,GUN)
 // grounded front name plate
 const sg=rig(25.1,0,77.05,0,1)
 sg.K('box',0,.18,.04,1.94,.21,.05,'#08070c')
 for(const sx of [-1,1])sg.M([sx*.82,.13,.06],[sx*.82,.13,.22],.025,GUN)
 ctx.sign('Turbo Shift  ·  Hover trike',25.1,.184,77.02,1.88,.18,'#08070c',0,'#d9ff2e')
 // Compact child climb-on step & grab-rail landing tucked into the SE drum flank (-38 deg):
 // Strictly inside X <= 26.32 (drum east edge) & Z >= 77.27 (0.25 m north of front sign), zero aisle protrusion!
 // Step height = 0.16 m (w = 0.48 m, d = 0.24 m), splitting the 0.28 m drum into a 0.16 m + 0.12 m climb straight to the kid footwell.
 const ST=rig(25.1,0,78.3,PI,1)          // on the drum's west flank, out of the front silhouette
 ST.K('box',1.24,.08,0,.24,.16,.48,'#251e34')                                 // low 0.16 m step plinth tucked flush into drum rim
 ST.K('box',1.24,.164,0,.22,.010,.46,'#171522')                               // non-slip dark rubber tread pad
 ST.K('box',1.35,.166,0,.026,.018,.48,LIME)                                   // bright lime bullnose front edge
 ST.K('box',1.358,.145,0,.012,.014,.44,CY,true)                               // lit cyan under-nosing guide light
 for(let i=0;i<3;i++)ST.K('box',1.18+i*.06,.170,0,.022,.008,.40,i===1?PK:CY)  // high-contrast non-slip tread grip stripes
 // Matching non-slip top deck landing mat guiding feet onto the trike starboard footwell
 ST.K('box',1.03,.285,0,.30,.010,.46,'#171522')
 ST.K('box',1.17,.288,0,.026,.014,.46,LIME)
 for(let i=0;i<3;i++)ST.K('box',.95+i*.07,.292,0,.020,.007,.38,i===1?LIME:CY)
 // Twin compact child-height grab-rail handhold loops (y = 0.66..0.78 m, clear of trike bumper by 0.28 m)
 for(const sz of [-1,1]){
  ST.K('post',1.32,.18,sz*.22,.038,.04,.038,GUN)
  ST.K('post',.98,.30,sz*.22,.038,.04,.038,GUN)
  ST.TU([[1.32,.16,sz*.22],[1.32,.62,sz*.22],[1.27,.67,sz*.22],[1.03,.77,sz*.22],[.98,.75,sz*.22],[.98,.28,sz*.22]],.020,PK,false,true)
  ST.M([1.32,.40,sz*.22],[.98,.50,sz*.22],.013,GUN)
  ST.M([1.23,.69,sz*.22],[1.07,.75,sz*.22],.026,LIME)                         // high-vis lime child grip sleeve
 }
}

// ===== R3 · Hover gear demo (Vehicles #18 Arc Forge, #21 Zoomkin, #23 Cloud Racers) ============================================================

// The #23 lockup is the approved transparent print. All other surfaces below are modelled.
import cloudRacersMark from '../../../../art-source/shelf-atlas/display-lab/prints/logos/cloud-racers.webp?inline'

function hoverGear(g){
 const CX=33, CZ=63.4, GL='#50e8ff', HULL='#202d4a', CHINE='#172036'
 const ink='#18152d',petrol='#0c4660',teal='#13859e',blue='#2657b6',violet='#9451ec',
       orange='#ff7218',red='#ef263f',cream='#fff2d5',ice='#c5fffd',gold='#ffb02b',lime='#caff23'
 const f=rig(CX,0,CZ), top=.36, B=rig(CX,top,CZ), {K,M}=B
 const pos=[],rgb=[],idx=[],palette=new Map(),sides=[-1,1],tau=2*PI
 const paint=c=>{
  if(c.isColor)return c
  if(!palette.has(c))palette.set(c,new T.Color(c))
  return palette.get(c)
 }
 const mix=(a,b,k)=>paint(a).clone().lerp(paint(b),k)
 const dim=(a,k)=>paint(a).clone().multiplyScalar(k)
 function face(pts,...colors){
  const o=pos.length/3
  pts.forEach(([x,y,z],i)=>{
   const c=paint(colors[i]??colors[0])
   pos.push(x,y,-z);rgb.push(c.r,c.g,c.b)
   if(i>1)idx.push(o,o+i-1,o+i)
  })
 }
 const quad=(a,b,c,d,...cols)=>face([a,b,c,d],...cols)
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n,i))
 // Additive glow strips (one merged mesh): colour fades to black, so rings, cones and floor pools read as light without any sorting.
 const gp=[],gc=[],gi=[]
 const glowQuad=(a,b,c,d,ca,cb)=>{
  const o=gp.length/3,A=paint(ca),B=paint(cb)
  for(const [q,k] of [[a,A],[b,A],[c,B],[d,B]]){gp.push(q[0],q[1],-q[2]);gc.push(k.r,k.g,k.b)}
  gi.push(o,o+1,o+2,o,o+2,o+3)
 }
 const halo=(P,r0,r1,col,n=22,y=0)=>{
  const at=(r,t)=>P(r*cos(t),y,r*sin(t))
  for(let i=0;i<n;i++){const t=tau*i/n,u=tau*(i+1)/n;glowQuad(at(r0,t),at(r0,u),at(r1,u),at(r1,t),col,'#000000')}
 }
 const cone=(x,y0,z,r0,y1,r1,col,n=10)=>{
  for(let i=0;i<n;i++){
   const t=tau*i/n,u=tau*(i+1)/n
   glowQuad([x+r0*cos(t),y0,z+r0*sin(t)],[x+r0*cos(u),y0,z+r0*sin(u)],[x+r1*cos(u),y1,z+r1*sin(u)],[x+r1*cos(t),y1,z+r1*sin(t)],col,'#000000')
  }
 }
 function belt(a,b,col,hi=col,shine=0){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length,m=1-shine*(1+cos(tau*(i+.5)/a.length))*.5
   const c=shine?dim(col,m):col,d=shine?dim(hi,m):hi
   quad(a[i],a[j],b[j],b[i],c,c,d,d)
  }
 }
 // Low-sided sections with painted edge lighting. Round details use two rings and two poles.
 const lens=(p,x,y,z,w,h,d,c,n=7,glint=cream)=>{
  const a=seq(n,t=>p(x+.86*w*cos(t),y-.42*h,z+.86*d*sin(t)))
  const b=seq(n,t=>p(x+.85*w*cos(t+.23),y+.44*h,z+.85*d*sin(t+.23)))
  const base=mix(dim(c,.29),petrol,.14),light=mix(c,glint,.27)
  belt(a,b,c,light,.48)
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   face([p(x,y-h,z),a[i],a[j]],base,dim(c,.72),c)
   face([p(x,y+h,z),b[i],b[j]],light,c,light)
  }
 }
 const world=(x,y,z)=>[x,y,z]
 function bar(a,b,r,c,r2=r,n=5){
  const u=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  const v=new T.Vector3(...(Math.abs(u.y)>.95?[1,0,0]:[0,1,0])).cross(u).normalize()
  const w=v.clone().cross(u)
  const end=(at,r)=>seq(n,t=>new T.Vector3(...at).addScaledVector(v,r*cos(t)).addScaledVector(w,r*sin(t)).toArray())
  const l=end(a,r),h=end(b,r2)
  belt(l,h,dim(c,.76),c,.48)
  face(l,c);face(h,mix(c,cream,.18))
 }
 const path=(points,r,col)=>points.slice(1).forEach((q,i)=>bar(points[i],q,r,col))
 function starlet(P,n=5,c=gold){
  const pt=i=>P(sin(i*PI/n)*(i%2?.41:1),cos(i*PI/n)*(i%2?.41:1),0)
  for(let i=0;i<2*n;i++)face([P(0,0,.1),pt(i),pt(i+1)],i%2?cream:c,c,i%2?c:dim(c,.62))
 }
 function cuboid(P,x,y,z,w,h,d,cSide,cTop=mix(cSide,cream,.24),cBot=dim(cSide,.52)){
  const hw=w*.5,hh=h*.5,hd=d*.5
  const b=[P(x-hw,y-hh,z-hd),P(x+hw,y-hh,z-hd),P(x+hw,y-hh,z+hd),P(x-hw,y-hh,z+hd)]
  const t=[P(x-hw,y+hh,z-hd),P(x+hw,y+hh,z-hd),P(x+hw,y+hh,z+hd),P(x-hw,y+hh,z+hd)]
  belt(b,t,cBot,cSide,.28);face(t,cTop);face(b.slice().reverse(),cBot)
 }
 function rim(P,profiles,n=14){
  let last
  for(const [r,h,c,hi] of profiles){
   const row=seq(n,t=>P(r*cos(t),h,r*sin(t)))
   if(last)belt(last,row,c,hi)
   last=row
  }
 }
 // Two recessed gold catches on each side of the indigo stage. Keep the SW step open.
 const ring=(r,y,n=32)=>seq(n,t=>f.W(r*cos(t),y,r*sin(t)))
 rim(f.W,[[2.44,.086],[2.38,.094,'#9242e8','#ff5ce6'],[2.32,.116,'#3a2268',ink],[2.29,.122,ink],[2.31,.163,'#433963','#9d80bb'],[2.31,.286,'#201d46','#514a86'],
    [2.35,.312,'#192348',blue],[2.33,.346,'#52b8ff',ice],[2.28,.364,GL,ice],[2.04,.364,GL,ice],[1.98,.352,blue,'#2d4a96'],[1.42,.352,'#362f64',CHINE]],32)
 face(ring(1.42,.352),CHINE)
 // Inner stepped glowing showroom deck tier, radial wing-rib grooves & neon magenta/cyan deck rim reflections.
 rim(f.W,[[1.96,.353],[1.91,.366,'#8d46e8','#ff66ea'],[1.84,.366,'#2b2554',CHINE],[1.52,.366,CHINE,'#1e2748']],32)
 for(let i=0;i<12;i++){
  const t=i*PI/6, t2=t+.045
  quad(f.W(1.46*cos(t),.368,1.46*sin(t)),f.W(1.86*cos(t),.368,1.86*sin(t)),f.W(1.86*cos(t2),.368,1.86*sin(t2)),f.W(1.46*cos(t2),.368,1.46*sin(t2)),'#181c36','#384d78','#48d0f2','#181c36')
 }
 // Painted neon reflection pools on the plinth deck under Arc Forge (lime/aqua) and Zoomkin (cyan/magenta).
 rim((u,h,v)=>f.W(-1.31+u,h,-.55+v),[[.62,.356],[.42,.358,'#25344f','#50d490'],[.18,.359,'#86ff62','#caff23']],14)
 rim((u,h,v)=>f.W(1.346+u,h,-.55+v),[[.66,.356],[.46,.358,'#3a2564','#4ad4ff'],[.18,.359,GL,ice]],14)
 for(let i=0;i<16;i++){
  const t=(i+.5)*PI/8
  const r=(u,y,d=2.319)=>f.W(d*cos(t+u),y,d*sin(t+u))
  quad(r(-.122,.175),r(.126,.175),r(.152,.262),r(-.096,.262),'#653cc4','#8c52f2','#f28cff','#9e62f4')
  quad(r(-.098,.205,2.326),r(.102,.205,2.326),r(.114,.234,2.326),r(-.084,.234,2.326),'#b86eff','#ff94f6','#ffffff','#d99cff')
  if(i%2&&i!==9){
   f.K('box',2.313*cos(t),.226,2.313*sin(t),.09,.264,.125,gold,false,0,t)
   f.K('box',2.291*cos(t),.365,2.291*sin(t),.145,.051,.17,'#ffc349',false,0,t)
   f.K('box',2.345*cos(t),.226,2.345*sin(t),.032,.14,.052,'#261e3e',false,0,t)
   f.K('seed',2.362*cos(t),.226,2.362*sin(t),.022,.038,.022,GL,true)
   f.K('seed',2.291*cos(t),.395,2.291*sin(t),.030,.022,.030,cream)
  }
 }
 // Stage-lamp bollards along the back half of the deck (front stays clear for Chrome Fang, the SW step stays open): faceted gem on a brass collar.
 for(let k=0;k<5;k++){
  const t=k*PI/4+.0,rr=2.16,bx=rr*cos(t),bz=rr*sin(t),gem=[GL,'#ff5ce6',gold,lime,'#9451ec'][k]
  bar(f.W(bx,.364,bz),f.W(bx,.60,bz),.065,CHINE,.05,6)
  bar(f.W(bx,.58,bz),f.W(bx,.64,bz),.085,gold,.07,6)
  lens(f.W,bx,.74,bz,.095,.1,.095,gem,6,cream)
  halo((u,h,v)=>f.W(bx+u,.372,bz+v),.12,.62,gem,12)
 }
 // Wide soft pools of light on the floor ring the stage, so it reads as the big lit centre of the room.
 halo((u,h,v)=>f.W(u,.1,v),2.46,3.5,'#0e3a44',40)
 halo((u,h,v)=>f.W(u,.1,v),3.5,4.3,'#2a1c0c',40)
 // Chunky faceted metallic shield surround cleanly BEHIND Chrome Fang (z >= 61.38, leaving z = 61.35 logo 100% unobstructed!).
 {
  const cf=(u,v,d)=>[CX+u,.79+v,61.385+d]
  const sh=(sc,d)=>[[-.62,.37],[-.52,.45],[.52,.45],[.62,.37],[.58,-.30],[.42,-.44],[-.42,-.44],[-.58,-.30]].map(([a,b])=>cf(a*sc,b*sc,d))
  const f0=sh(1,0), f1=sh(1.04,.028), f2=sh(1.01,.11)
  belt(f0,f1,'#8c98b8',cream,.25);belt(f1,f2,'#292646',ink,.35)
  face(f0,'#171526','#272b48','#171526');face(f2.slice().reverse(),ink)
  for(const s of sides){
   bar(cf(s*.58,.24,.02),cf(s*.58,-.18,.02),.024,gold,.024,6)
   lens(cf,s*.58,.28,.02,.032,.032,.024,cream,6)
   lens(cf,s*.58,-.22,.02,.032,.032,.024,orange,6)
  }
  quad(cf(-.36,-.415,-.004),cf(.36,-.415,-.004),cf(.30,-.365,-.004),cf(-.30,-.365,-.004),orange,'#ff4a2a',gold,orange)
 }
 const TZ=.44,CY=3.24
 K('post',0,.06,TZ,.34,.12,.34,CHINE)
 K('post',0,.14,TZ,.25,.05,.25,gold)
 K('post',0,1.65,TZ,.132,3.30,.132,ink)
 for(let i=0;i<6;i++){
  const ry=.27+i*.535
  K('post',0,ry,TZ,.158,.056,.158,GL,true)
  K('post',0,ry+.042,TZ,.148,.022,.148,'#2c3862')
  K('post',0,ry-.042,TZ,.148,.022,.148,'#2c3862')
 }
 for(const s of sides){
  bar(B.W(s*.142,.18,TZ-.04),B.W(s*.142,3.15,TZ-.04),.018,'#42547c',.018,4)
 }
 const badge=(x,y,z,w,h,lean=0)=>{
  const p=(u,v,d)=>B.W(x+u*cos(lean)-d*sin(lean),y+v,z+u*sin(lean)+d*cos(lean))
  const row=(scale,d)=>[[-1,.79],[-.93,1],[.93,1],[1,.79],[.82,-.81],[.73,-1],[-.73,-1],[-.82,-.81]].map(([a,b])=>p(w*a*scale*.5,h*b*scale*.5,d))
  const front=row(.965,0),edge=row(1,.026),rear=row(1,.132)
  belt(front,edge,'#7182c0','#eae9ff');belt(edge,rear,blue,ink)
  face(front,ink,petrol,CHINE,ink,ink,ink,ink,ink);face(rear,CHINE)
 }
 badge(0,2.6,-.05,2.3,.702)
 const map=new T.TextureLoader().load(cloudRacersMark,()=>globalThis.study?.draw?.())
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const sign=new T.Mesh(new T.PlaneGeometry(1.96,.66),new T.MeshBasicMaterial({map,alphaTest:.25}))
 sign.position.copy(V(...B.W(0,2.6,-.065)));g.add(sign)
 for(const s of sides){
  M([0,2.5,TZ],[s*1.28,2.55,.16],.044,petrol)
  for(let j=0;j<3;j++){
   const y=2.74-j*.127,a=1.76-j*.144
   quad(B.W(s*.92,y,.055),B.W(s*a,y,.055),B.W(s*(a-.11),y-.118,.055),B.W(s*.92,y-.118,.055),blue,'#747de6','#182965','#203979')
   quad(B.W(s*.92,y-.03,.047),B.W(s*(a-.13),y-.03,.047),B.W(s*(a-.2),y-.092,.047),B.W(s*.92,y-.092,.047),gold,cream,orange,orange)
  }
  const yaw=-s*.16
  // Outboard badges sit below the swept fins, with enough gap for the scooter grips.
  const y=2.091
  badge(s*1.13,y,.12,1.16,.339,yaw)
  B.PL(g,s<0?'arcforge':'zoomkin',512,128,s<0?logoArcForge:logoZoomkin,s*1.13,y,.107,.966,.245,-PI/2+yaw)
  M([0,y,TZ],[s*1.1,y,.244],.036,STEEL)
 }
 for(const [x,y,z,r] of [[0,CY,TZ,.303],[.28,CY-.07,TZ+.08,.199],[-.26,CY-.05,TZ-.08,.222],[.05,CY-.1,TZ+.26,.18],[-.08,CY+.1,TZ-.18,.165],[.14,CY+.12,TZ-.04,.145],[-.18,CY+.08,TZ+.12,.14]]){
  lens(B.W,x,y,z,r,r*.724,r,'#fff8f0',8,'#ffffff')
 }
 rim((x,y,z)=>B.W(x,CY+y,TZ+z*.78),[[1.175,.024],[1.248,.024,'#ff8a96'],[1.248,-.028,'#ff143b'],[1.175,-.028,'#ff5768'],[1.175,.024,'#ff143b']],32)
 rim((x,y,z)=>B.W(x,CY+y,TZ+z*.78),[[1.13,.010],[1.168,.010,'#ff66b2','#ffc2d4'],[1.168,-.010,'#ff2658','#ff85a8']],32)
 // White shells share a foil section with the two outriders and the little shelf toys.
 function fuselage(P,deck,bottom){
  let prev
  for(const [x,y,r,w] of [[-1.15,0,.091,.188],[-.91,.012,.193,.371],[-.37,0,.288,.505],[.36,.006,.246,.454],[.95,.048,.158,.29],[1.177,.082,.103,.207]]){
   const row=[[-.61,.97],[.58,.97],[1,.39],[.98,-.24],[.56,-1],[-.56,-1],[-.98,-.24],[-1,.39]].map(([z,h])=>P(x,y+h*r,z*w))
   if(prev)for(let i=0;i<8;i++){
    const a=[deck,dim(deck,.76),deck,bottom,dim(bottom,.59),bottom,deck,deck][i],j=(i+1)%8
    quad(prev[i],row[i],row[j],prev[j],a,dim(a,.8),i===5?teal:a,mix(a,i===4?blue:cream,.23))
   }
   else face(row,deck)
   prev=row
  }
  face(prev,bottom)
 }
 function jet(p,coat,visor,accent=orange){
  fuselage(p,coat,petrol)
  lens(p,-.28,.256,0,.47,.251,.348,visor,7,ice)
  // Nose racing stripe & rear dual exhaust pods on every companion & shelf skiff.
  quad(p(-1.10,.11,-.08),p(-1.10,.11,.08),p(-.68,.24,.10),p(-.68,.24,-.10),accent,accent,cream,cream)
  bar(p(1.06,.08,0),p(1.26,.08,0),.125,gold,.085,7)
  bar(p(1.25,.08,0),p(1.30,.08,0),.072,GL,.060,7)
  for(const s of sides){
   quad(p(-.52,.012,s*.32),p(.08,.01,s*1.07),p(.54,.01,s*1.12),p(.4,0,s*.23),cream,coat,accent,coat)
   quad(p(.44,.12,s*.188),p(.85,.59,s*.24),p(1.12,.59,s*.24),p(.99,.095,s*.19),red,accent,gold,accent)
   lens(p,.28,.02,s*1.11,.06,.04,.06,GL,5,ice)
  }
 }
 for(const s of sides){
  bar(B.W(0,CY,TZ),B.W(s*1.43,CY,TZ),.012,STEEL)
  jet(rig(CX+s*1.48,top+CY,CZ+TZ,s<0?PI+.19:-.19,.313,{roll:s*.34,pitch:-.06}).W,cream,blue,orange)
 }
 // Number seven banks just south of the gas cells. Fan ducts remain open all the way through.
 const plane=rig(33,3.76,62.42,.216,1,{roll:.081,pitch:-.078}),P=plane.W
 fuselage(P,cream,petrol)
 // Two-tone sculpted canopy: sapphire front windscreen + iconic emerald-mint dorsal blister + cream ribs & glints.
 lens(P,-.40,.235,0,.56,.285,.385,'#145ad6',10,'#7cf6ff')
 lens(P,.02,.275,0,.38,.235,.325,'#2ad996',8,'#baffdf')
 bar(P(-.918,.18,0),P(-.791,.302,0),.022,ice)
 quad(P(-.76,.34,-.11),P(-.52,.45,-.13),P(-.46,.46,-.04),P(-.72,.35,-.04),'#ffffff',ice,ice,'#ffffff')
 // Sculpted dorsal spine fairing + metallic nose cone cap + twin copper/orange rear exhaust nozzles.
 quad(P(.28,.33,-.11),P(.28,.33,.11),P(1.06,.24,.09),P(1.06,.24,-.09),cream,cream,orange,orange)
 lens(P,-1.17,.005,0,.14,.10,.17,gold,8,cream)
 bar(P(-1.02,-.135,0),P(-.74,-.195,0),.062,CHINE,.054,6)
 for(const s of sides){
  const p=(x,y,z)=>P(x,y,z*s)
  // Rear thruster nozzle pods.
  bar(p(1.04,.07,.125),p(1.29,.085,.125),.095,'#d47338',.072,8)
  bar(p(1.27,.085,.125),p(1.33,.085,.125),.064,orange,.052,8)
  lens(p,1.33,.085,.125,.022,.048,.048,ink,6,ink)
  // Padded cockpit arch, lightning bolt, amber vent louvers, hand-sized service latches & two service stars.
  path([p(-.105,.217,.362),p(-.114,.44,.208),p(-.12,.52,0)],.024,cream)
  path([p(.19,.24,.32),p(.21,.41,.17),p(.22,.46,0)],.019,cream)
  quad(p(-.934,.095,.36),p(-.343,.234,.444),p(-.16,.21,.456),p(-.547,.097,.5),red,orange,red,red)
  quad(p(-.49,.014,.503),p(-.293,.201,.464),p(.735,.158,.376),p(-.019,.086,.504),red,'#b91736',orange,red)
  for(let j=0;j<3;j++)quad(p(-.40+j*.085,-.03,.502),p(-.345+j*.085,-.03,.502),p(-.345+j*.085,.028,.496),p(-.40+j*.085,.028,.496),gold,'#ffe637',orange,gold)
  for(let j=0;j<2;j++)starlet((u,v,d)=>p(.031+.191*j+u*.093,-.062+.085*v,.492-.017*j-.01*u+.087*d),5)
  for(const lx of [-.66,.34])cuboid(p,lx,-.02,.465,.072,.028,.024,gold,cream,orange)
  quad(p(.414,.023,.478),p(.756,.056,.376),p(.835,-.063,.338),p(.541,-.12,.454),cream,cream,'#edaf8d','#cd8665')
  bar(p(-.982,-.116,.246),p(-.661,-.209,.246),.041,gold)
  for(let j=0;j<4;j++)bar(p(-.382+j*.164,-.279,.282),p(-.444+j*.164,-.257,.404),.023,j%2?GL:orange)
  // Split orange tail with chunky 3D chamfer thickness and painted racing numeral 7.
  const fin=(x,y,d=0)=>p(x,y,.213+.39*y+d)
  const fOut=[fin(.349,.15),fin(.963,.674),fin(1.422,.662),fin(1.124,.147)]
  const fIn=[fin(.349,.15,-.052),fin(.963,.674,-.052),fin(1.422,.662,-.052),fin(1.124,.147,-.052)]
  quad(...fOut,orange,red,orange,orange)
  quad(...fIn.slice().reverse(),orange,orange,red,gold)
  belt(fOut,fIn,cream,gold,.2)
  quad(fin(.511,.186,.01),fin(.98,.607,.01),fin(1.342,.607,.01),fin(1.102,.191,.01),blue,petrol,teal,petrol)
  quad(fin(.965,.535,.018),fin(1.242,.535,.018),fin(1.208,.465,.018),fin(.921,.465,.018),cream)
  quad(fin(1.111,.475,.018),fin(1.204,.475,.018),fin(.967,.242,.018),fin(.831,.242,.018),cream)
  // Notched roots wrap only the outside of each fan case.
  const wing=[[-.297,.02,.566],[-.315,.078,1.224],[.351,.025,1.244],[.83,.064,1.151],[.593,.062,.957],[.527,.084,.294]]
  const foil=(x,y,z)=>P(s*z,y,x-.15*s*z)
  const a=wing.map(q=>foil(...q)),b=wing.map(([x,y,z])=>foil(x,y-.125,z))
  belt(a,b,cream,orange);face(a,cream);face(b,teal,petrol,blue,petrol,petrol,ink)
  const rotor=(x,y,z)=>foil(.07+x,y,1.936+z)
  rim(rotor,[[.558,-.042],[.558,.072,ice,GL],[.598,.110,cream],[.732,.078,orange,red],[.762,.032,red],[.758,-.044,'#cb1c40',red],[.695,-.090,orange,red],[.644,-.098,'#e02030'],[.590,-.088,ice,GL],[.558,-.042,GL,ice]],20)
  for(let j=0;j<3;j++){
   const t=j*tau/3+.72
   const arm=(u,v,h)=>rotor(u*cos(t)-v*sin(t),h,u*sin(t)+v*cos(t))
   quad(arm(.063,-.041,-.039),arm(.537,-.073,-.043),arm(.52,.122,.04),arm(.098,.043,.022),blue,'#f2b2ff',violet,'#754cff')
   quad(arm(.063,-.041,-.039),arm(.537,-.073,-.043),arm(.51,-.018,-.052),arm(.082,.004,-.06),violet,ice,'#c692ff','#753bce')
   // Slender radial gold stator strut under the open duct (preserves crisp negative space!).
   bar(arm(.12,0,-.088),arm(.56,0,-.072),.015,gold,.013,4)
  }
  bar(rotor(0,.073,0),rotor(0,-.103,0),.117,gold,.127,8)
  bar(rotor(0,.073,0),rotor(0,.128,0),.096,cream,.022,8)
  bar(rotor(0,-.102,0),rotor(0,-.146,0),.084,orange,.028,8)
  halo((u,h,v)=>rotor(u,h-.03,v),.56,1.1,s<0?'#ff3cc8':'#2cd8ff',24)
  // Second pair of glowing rings: two smaller lift fans out on each side of the cockpit, so the racer reads as a four-ring flyer.
  {
   const q=(u,h,v)=>P(.12+u,h-.03,s*1.02+v)
   rim(q,[[.20,-.03],[.20,.05,ice,GL],[.25,.085,cream],[.37,.065,orange,red],[.395,0,red],[.35,-.06,'#cb1c40',red],[.20,-.03,GL,ice]],16)
   for(let j=0;j<3;j++){
    const t=j*tau/3+.4
    quad(q(.05*cos(t),.02,.05*sin(t)),q(.2*cos(t-.12),.015,.2*sin(t-.12)),q(.2*cos(t+.12),.015,.2*sin(t+.12)),q(.05*cos(t+.4),.02,.05*sin(t+.4)),violet,'#f2b2ff',blue,violet)
   }
   bar(q(0,.07,0),q(0,-.08,0),.06,gold,.065,8)
   bar(P(.12,-.02,s*.3),q(-.22*0,-.0,-s*.2),.034,STEEL,.03,5)
   bar(P(.12,.02,s*.26),P(.12,.02,s*.66),.026,gold,.022,5)
   halo(q,.33,.72,s<0?'#2cd8ff':'#ff3cc8',18)
  }
  const [x,y,z]=foil(.09,.07,1.117)
  bar([x,y,z],[x,8.18,z],.015,'#97a1b2')
  bar([x,y-.055,z],[x,y+.087,z],.051,gold)
  for(let k=0;k<5;k++)lens(world,x,y+.18+k*.22,z,.026,.042,.026,k%2?STEEL:gold,5)
 }
 bar(P(-1.16,-.067,-.16),P(-1.16,-.067,.16),.055,gold)

 // Flared cradles, with each polished rail picked out in its vehicle's colour.
 function cradle(R,x,light){
  for(const s of sides){
   const a=B.W(x+s*.53,.022,-.55),b=B.W(x+s*.279,.146,-.55),c=R(s*.367,-.109,0)
   path([a,b,c],.053,CHINE)
   path([a,[b[0],b[1],b[2]-.052],[c[0],c[1],c[2]-.052]],.014,light)
   bar(R(s*.367,-.102,-.168),R(s*.367,-.102,.168),.041,STEEL)
  }
  K('box',x,.026,-.55,1.15,.052,.39,ink)
 }
 const A=rig(CX-1.31,top+1.015,CZ-.55,.18,1,{roll:.78,pitch:.165}).W
 cradle(A,-1.31,lime)
 // Arc Forge: silver edge along a carbon swallowtail, kicked up behind the heel.
 const board=[[-1,0,.014],[-.79,0,.274],[-.473,0,.354],[.22,0,.32],[.473,0,.163],[.64,.062,.198],[.94,.189,.165],[1,.211,.077]]
 const outline=(y,t)=>sides.flatMap(s=>(s===1?board:board.slice().reverse()).map(([x,h,w])=>A(x*t,h+y,s*w*t)))
 let prev
 for(const [y,t,c] of [[-.113,.92],[-.038,1,CHINE],[0,1,cream],[.032,.972,STEEL]]){
  const row=outline(y,t)
  if(prev)belt(prev,row,c,mix(c,cream,.28),.35)
  for(let i=0;i<7;i++)quad(row[i],row[i+1],row[14-i],row[15-i],i%2?'#202037':'#24243d',ink,CHINE,ink)
  prev=row
 }
 const pad=(x,y,w,d,rise)=>{
  const p=(u,v,h)=>A(x+u*w,y+rise*w*u+h,v*d)
  const row=seq(8,t=>p(cos(t),sin(t),.058))
  belt(row,seq(8,t=>p(cos(t),sin(t),.036)),orange,'#962725')
  face(row,orange,orange,'#ffab29',orange,'#df4413',orange,orange,'#df4413')
  starlet((u,v,h)=>p(u*.713,v*.711,.064+h*.012),4,'#992918')
 }
 pad(-.084,0,.355,.269,0);pad(.752,.111,.168,.145,.38)
 starlet((u,v,h)=>A(-.598+.36*u,.051+h*.32,.328*v),4,STEEL)
 for(const s of sides){
  face([A(-.988,.064,0),A(-.581,.112,0),A(-.574,.073,s*.077)],lime,'#fcffad',lime)
  // Anodized lime underside rail glow + compact twin tail-thruster fin pods under the kicked heel.
  path([A(-.76,-.07,s*.25),A(-.20,-.08,s*.30),A(.42,-.06,s*.16)],.016,lime)
  bar(A(.64,.02,s*.13),A(.92,.13,s*.11),.042,STEEL,.032,6)
  bar(A(.91,.13,s*.11),A(.96,.15,s*.11),.028,GL,.024,6)
  for(const x of [-.65,.215,.914])lens(A,x,x>.9?.236:.044,s*(x>.9?.113:.272),.024,.012,.024,cream,4)
 }
 // Zoomkin: amber headlamp, throttle sleeve, sculpted nose shroud, dash speed-bar and two blue lift fields.
 const Z=rig(CX+1.346,top+.797,CZ-.55,PI+.343,1,{roll:.387,pitch:.09}).W
 cradle(Z,1.346,GL)
 const deck=(y,k)=>[[-.808,.145],[-.69,.219],[.532,.224],[.85,.105],[.85,-.105],[.532,-.224],[-.69,-.219],[-.808,-.145]].map(([x,z])=>Z(x*k,y+Math.max(-x-.64,0)*.57,z*k))
 belt(deck(-.084,.95),deck(.041,1),ink,'#344559')
 belt(deck(.041,1),deck(.072,1),red,orange);face(deck(.072,1),ink)
 // Sculpted orange-and-indigo deck grip center rib & glowing handlebar telemetry bar.
 cuboid(Z,-.05,.095,0,.86,.024,.18,'#262c44','#3d4c70',ink)
 cuboid(Z,.22,.93,0,.09,.062,.17,CHINE,blue,ink)
 quad(Z(.17,.945,-.065),Z(.17,.945,.065),Z(.17,.915,.065),Z(.17,.915,-.065),GL,ice,GL,ice)
 for(const s of sides){
  const x=s*.476
  rim((u,h,v)=>Z(x+u,h,v),[[.224,-.033],[.241,-.105,CHINE],[.219,-.155,petrol],[.182,-.174,blue,GL],[.15,-.177,ice],[.106,-.145,teal,ink]],14)
  const [a,,b]=Z(x,0,0)
  rim((u,h,v)=>[a+u,h,b+v],[[.42,.356],[.268,.358,CHINE,blue],[.248,.359,GL,ice],[.11,.357,blue,CHINE]],12)
  bar(Z(.207,.902,s*.196),Z(.207,.902,s*.374),.061,blue,.069)
  bar(Z(.207,.902,s*.355),Z(.207,.902,s*.377),.074,GL)
  for(let i=0;i<4;i++)bar(Z(.463+i*.06,.07,s*.185),Z(.406+i*.06,.174,s*.169),.015,orange)
  for(let i=0;i<3;i++)quad(Z(-.38+i*.22,.02,s*.228),Z(-.24+i*.22,.02,s*.228),Z(-.26+i*.22,-.035,s*.222),Z(-.40+i*.22,-.035,s*.222),orange,gold,red,orange)
 }
 bar(Z(.527,.026,0),Z(.207,.902,0),.052,CHINE)
 bar(Z(.487,.055,.043),Z(.182,.9,.043),.021,orange)
 bar(Z(.207,.902,-.338),Z(.207,.902,.338),.041,STEEL)
 bar(Z(.447,.113,0),Z(.813,.161,0),.168,CHINE,.14,8)
 bar(Z(.801,.161,0),Z(.838,.161,0),.136,gold,.123,8)
 bar(Z(.834,.161,0),Z(.85,.161,0),.095,'#fffcc7',.095,8)
 for(const s of sides)bar(Z(.856,.083,.04*s),Z(.856,.237,.04*s),.008,orange)


 // Little pilots sit on the two existing fixtures. Faces are local -z, controls sit in the hands.
 const mint='#3de7cc',coral='#ff775f',plum='#7c2f76',lilac='#ce8dff',lemon='#ffe637'
 function helmet(p,c,visor=ink){
  lens(p,0,.117,.037,.394,.337,.355,c,9)
  lens(p,0,.015,-.172,.332,.245,.203,visor,8,ice)
  // Glossy specular visor glint & bold center crown racing stripe.
  quad(p(-.16,.11,-.32),p(-.02,.15,-.34),p(.02,.08,-.35),p(-.12,.04,-.33),'#ffffff',ice,ice,'#ffffff')
  path([p(0,.39,-.18),p(0,.46,.04),p(0,.35,.27)],.028,c===cream?violet:cream)
  for(const s of sides){
   bar(p(.32*s,.018,0),p(.391*s,.018,0),.122,orange,.105,8)
   bar(p(.393*s,.018,0),p(.411*s,.018,0),.071,petrol)
   for(let i=0;i<2;i++){
    quad(p(.321*s,.071-.078*i,.018),p(.65*s-.055*s*i,.23-.115*i,.117),p(.56*s,.112-.089*i,.103),p(.322*s,-.012-.076*i,.021),gold,cream,c,orange)
   }
   path([p(.134*s,.349,-.159),p(.123*s,.429,.043),p(.122*s,.324,.253)],.023,cream)
  }
 }
 function goggles(p,frame=gold,glass=orange){
  bar(p(-.14,0,0),p(.14,0,0),.022,ink,.022,5)
  for(const s of sides){
   lens(p,s*.095,0,-.02,.072,.058,.045,frame,8,cream)
   lens(p,s*.095,0,-.048,.054,.044,.026,glass,7,lemon)
   lens(p,s*.082,.015,-.068,.018,.014,.010,'#ffffff',4)
  }
 }
 function pilot(x,y,z,yaw,k,kind){
  const isCoach=kind===2, coralKid=kind===1
  const skin=[mint,coral,'#b065ec'][kind],suit=[violet,'#9cd967','#13718e'][kind]
  const p=rig(x,y,z,yaw,k,{pitch:[.169,-.085,.128][kind],roll:[-.018,-.121,.094][kind]}).W
  const o=(...q)=>lens(p,...q)
  o(0,-.491,.022,.293,.362,.235,suit,8)
  o(0,-.32,.016,.213,.106,.193,kind?cream:lemon)
  if(!kind)helmet((u,h,d)=>p(u,h+.025,d+.068),lemon)
  o(0,0,-.047,.33,.32,.316,skin,10)
  if(isCoach){
   for(let j=-1;j<=1;j++){
    const a=j*.182
    bar(p(a,.146,.056),p(a*1.53,.32,.223),.117,skin,.139)
    bar(p(a*1.53,.32,.223),p(a*1.74,.378,.549),.139,lilac,.012)
   }
   bar(p(-.241,.222,-.115),p(.241,.222,-.115),.046,ink)
   // Brass chest pocket zip & gold shoulder wing patches on the outfitter's teal overalls.
   cuboid(p,0,-.46,-.22,.22,.05,.04,gold,cream,orange)
   for(const s of sides)starlet((u,v,h)=>p(s*.21+u*.055,-.38+v*.055,-.13-h*.03),4,gold)
  }
  if(coralKid)for(const s of sides){
   bar(p(0,.242,-.011),p(.142*s,.376,.182),.106,coral,.008)
   bar(p(.021*s,.285,.026),p(.115*s,.365,.142),.023,cream)
   // Padded flight-suit shoulder guards on the coral kid customer.
   o(s*.25,-.36,-.01,.095,.075,.095,gold,6)
  }
  for(const s of sides){
   if(!isCoach){
    for(let i=0;i<2;i++){
     const a=.312*s,b=(.703-.076*i)*s,h=.076-.094*i
     face([p(a,h,-.03),p(b,h+.149-.073*i,.179),p(.483*s,h-.049,.087),p(a,h-.084,0)],skin,cream,skin,skin)
    }
   }else{
    o(s*.128,.233,-.218,.135,.107,.084,ink)
    o(s*.128,.238,-.262,.115,.092,.074,orange)
    o(s*.102,.27,-.309,.051,.031,.025,lemon,5)
    lens(p,s*.22,.235,-.23,.024,.024,.024,gold,5)
   }
   o(.184*s,-.092,-.238,.109,.064,.082,coralKid?'#ff5269':'#ff9f94',6)
   o(.13*s,.018,-.309,.092,.114,.063,cream,8)
   const dx=.13*s+(isCoach?-.012:.019),dy=coralKid?.046:.02
   o(dx,dy,-.338,.078,.1,.049,ink,8)
   o(dx+.014,dy-.035,-.376,.052,.046,.013,coralKid?'#b34220':petrol,6)
   o(dx-.019,dy+.044,-.374,.026,.029,.017,'#ffffff',5)
   o(dx+.033,dy-.024,-.382,.014,.014,.009,cream,4)
   bar(p(s*.06,.136,-.297),p(s*.175,.167,-.245),.021,isCoach?plum:petrol,.01)
   const strap=kind?petrol:'#eaaaff'
   path([p(.165*s,-.292,-.071),p(.126*s,-.388,-.185),p(.079*s,-.634,-.167)],.039,strap)
   bar(p(s*.13,-.427,-.179),p(s*.122,-.487,-.177),.049,gold)
   const hand=isCoach?[s*.247,-.612,-.561]:coralKid?[s*.144,-.467,-.246]:[s*.274,-.393,-.518]
   const elbow=[s*.32,-.615,-.194]
   bar(p(.204*s,-.376,0),p(...elbow),.111,suit,.098)
   bar(p(...elbow),p(...hand),.094,suit,.073)
   bar(p(...elbow),p(...elbow.map((a,i)=>a*.55+hand[i]*.45)),.1,kind?gold:blue,.095)
   if(!kind){
    bar(p(hand[0],-.818,hand[2]-.061),p(hand[0],hand[1]+.104,hand[2]),.036,ink)
    o(hand[0],hand[1]+.118,hand[2],.034,.028,.034,red,6)
   }
   const handCol=isCoach?violet:skin
   o(...hand,.096,.1,.085,handCol)
   if(isCoach)bar(p(hand[0],hand[1]+.06,hand[2]+.06),p(hand[0],hand[1]+.02,hand[2]+.11),.088,gold,.082,7)
   for(let j=-1;j<=1;j++)o(hand[0]+.013*s,hand[1]+j*.042,hand[2]-.061,.069,.028,.033,handCol,5)
  }
  o(0,-.137,-.305,.115,isCoach?.046:.079,.038,'#611633')
  o(0,-.169,-.331,.063,.024,.016,'#ff6764',6)
  o(0,-.111,-.338,.088,.02,.009,cream,6)
  o(0,-.592,-.197,.092,.072,.047,gold,6)
  if(isCoach){
   helmet((u,h,d)=>p(.05+u*.853,-.508+h*.85,-.692+d*.851),cream,violet)
   for(const s of sides){
    const foot=[39.054+s*.037,1.24,z+s*.225]
    const hip=p(.14*s,-.712,0)
    const knee=[38.673,1.354,z+s*.19]
    bar(hip,knee,.151,petrol,.14)
    bar(knee,foot,.138,petrol,.115)
    lens(world,foot[0]-.043,1.245,foot[2],.202,.148,.157,ink)
    bar(p(.241*s,-.674,.047),p(.244*s,-.793,.026),.107,'#b15927')
    bar(p(.252*s,-.655,.03),p(.244*s,-.694,.027),.117,gold)
   }
  }else{
   for(const s of sides){
    bar(p(.105*s,-.741,0),p(.153*s,-.681,-.353),.116,suit,.084)
    bar(p(.153*s,-.681,-.353),p(.146*s,-.935,-.329),.079,petrol)
    o(.141*s,-.933,-.391,.101,.091,.147,cream)
   }
  }
 }
 function trainer(x,y,z,yaw,left){
  const r=rig(x,y,z,yaw,1,{pitch:left?.169:.047,roll:left?.113:0}),p=r.W
  const base=left?'#932a67':'#33318c', trim=left?'#ff6536':lime
  // Brass tilting gimbal hub & twin hydraulic tilt cylinders linking #24 solidly to the fitting bench.
  if(left){
   cuboid(world,27.74,1.11,z,.44,.14,.62,CHINE,gold,ink)
   bar([27.74,1.16,z],p(.06,-.24,0),.095,gold,.082,8)
   for(const s of sides)bar([27.74,1.14,z+s*.22],p(s*.36,-.18,0),.032,STEEL,.024,6)
  }
  for(const s of sides){
   const mount=[left?27.717+s*.144:39.057+s*.149,left?1.063:1.109,z+s*.274]
   bar(mount,p(s*.507,-.174,0),.077,petrol)
   bar(p(.321,-.203,s*.181),p(.321,-.203,s*.398),.127,gold,.104,8)
   bar(p(.321,-.203,s*.396),p(.321,-.203,s*.427),.061,ink)
   const profile=[[ -1.02,.021,.166],[-.76,-.034,.347],[-.018,-.05,.423],[.686,.064,.347],[1,.155,.073]]
   for(let j=1;j<profile.length;j++){
    const section=([a,b,c])=>[p(a,b+.226,s*c),p(a,b+.017,s*c),p(a,b-.157,s*c*.718),p(a,b-.189,0)]
    const a=section(profile[j-1]),b=section(profile[j])
    quad(a[0],b[0],b[1],a[1],j===1?cream:trim,base,base,j===3?trim:cream)
    quad(a[1],b[1],b[2],a[2],base,base,ink,petrol)
    quad(a[2],b[2],b[3],a[3],petrol,ink,ink,ink)
    bar(a[0],b[0],.019,cream)
   }
   quad(p(-.987,.096,.165*s),p(-.951,.39,.333*s),p(-.688,.376,.33*s),p(-.418,.136,.321*s),base,trim,base,base)
   if(!left){
    quad(p(-.45,.055,.342*s),p(-.657,.066,.645*s),p(-.36,.101,.617*s),p(.12,.02,.37*s),trim,blue,trim,base)
    bar(p(-.48,.07,.54*s),p(-.66,.07,.54*s),.036,GL,.028,6)
   }
   starlet((u,v,h)=>p(-.498+.123*u,.046+.123*v,(.41+h*.11)*s),5)
   for(let i=0;i<3;i++)bar(p(-.86+i*.06,.199,.353*s),p(-.81+i*.06,.225,.372*s),.012,gold)
   if(left){
    // Stencilled 24, on both chines, follows the angle of the old hull + victory star ring & cream nose stripe.
    quad(p(.66,.26,s*.16),p(.96,.29,s*.07),p(.96,.22,s*.07),p(.66,.19,s*.16),cream,gold,orange,cream)
    for(const [i,segments] of ['abged','fgbc'].entries()){
     const digit=(u,v)=>p(.176+i*.189+u*.123,.014+v*.196,s*(.418-.102*(.176+i*.189+u*.123)))
     const strokes={a:[0,1,1,1],b:[1,1,1,.5],c:[1,.5,1,0],d:[0,0,1,0],e:[0,0,0,.5],f:[0,1,0,.5],g:[0,.5,1,.5]}
     for(const seg of segments){const [x,y,a,b]=strokes[seg];bar(digit(x,y),digit(a,b),.021,cream,.021,4)}
    }
    // Glowing cockpit dash gauge pips & amber nose headlamp.
    lens(p,.54,.27,s*.10,.028,.024,.024,s>0?GL:lemon,5)
   }
  }
  if(left)lens(p,1.01,.23,0,.045,.055,.065,lemon,6,cream)
  r.K('box',-.369,.21,0,.178,.566,.538,ink,false,0,0,.21)
  r.K('box',-.034,.023,0,.802,.14,.543,petrol)
  r.K('box',.634,.177,0,.376,.168,.51,base,false,0,0,.123)
  for(const s of sides)lens(p,.78,.277,.129*s,.151,.079,.089,cream)
  bar(p(.722,.259,.196),p(.681,.788,.237),.012,STEEL)
  quad(p(.68,.781,.237),p(.981,.832,.29),p(1.137,.707,.31),p(.689,.661,.237),gold,lemon,orange,red)
 }
 // West cradle stays above the existing stock slots. East gantry carries the training tub.
 trainer(27.807,1.597,64.361,1.32,true)
 pilot(27.894,2.417,64.156,.818,1.092,0)
 trainer(38.92,1.366,64.91,-1.35,false)
 pilot(38.781,2.143,65.076,-.198,1.038,1)
 pilot(38.755,2.328,62.992,-1.692,1.151,2)

 // Warm sealed tile floor. Paint long diagonal sunlight and pools of reflected colour
 // into its shared corners, then lay the lane markings and the projected wing silhouette.
 const {box}=ctx
 const tile=(x,z)=>{
  const r=Math.hypot(x-CX,z-CZ),k=Math.max(0,Math.min(1,r-2.01))
  const ray=Math.max(0,sin(x*2.143-z*1.033))**4
  const shade=mix('#b75f59','#ffd882',.50+.16*sin(x*.811+z)+.34*ray)
  const rimBounce=Math.exp(-(((r-2.65)*1.8)**2))*.18
  return mix('#533550',mix(shade,GL,rimBounce),k)
 }
 for(let j=0;j<10;j++)for(let i=0;i<12;i++){
  const x=24+i*1.32,z=56.24+j*1.36
  const a=[[x,.086,z],[x+1.309,.086,z],[x+1.309,.086,z+1.348],[x,.086,z+1.348]]
  face(a,...a.map(([x,,z])=>tile(x,z)))
 }
 const arc=(a,b,x,z,r,w,c)=>{
  const at=(t,v)=>[x+cos(t)*(r+v),.092,z+sin(t)*(r+v)]
  for(let i=0;i<42;i++){
   const t=a+(b-a)*i/42,u=a+(b-a)*(i+1)/42
   quad(at(t,0),at(u,0),at(u,w),at(t,w),c,c,mix(c,cream,.116),c)
  }
 }
 arc(-PI*.896,PI*.543,CX,CZ,3.661,.207,'#186278')
 arc(-PI*.896,PI*.543,CX,CZ,3.893,.051,cream)
 arc(-.371,1.256,24.94,58.09,4.842,.118,petrol)
 arc(-.371,1.256,24.94,58.09,5.024,.031,cream)
 // Embedded gold directional chevrons along the petrol floor ring (left & right flanks) + foreground center chevrons.
 for(const ang of [-PI*.74,-PI*.71,-PI*.29,-PI*.26]){
  const r0=3.70, r1=3.84
  const pt=(r,dt)=>[CX+cos(ang+dt)*r,.098,CZ+sin(ang+dt)*r]
  quad(pt(r0,0),pt((r0+r1)*.5,.028),pt(r1,0),pt((r0+r1)*.5,-.012),gold,lemon,gold,orange)
 }
 for(const x of [31.4,33,34.6])for(const z of [59.438,59.648])for(const s of sides){
  quad([x,.106,z],[x+s*.274,.106,z-.132],[x+s*.274,.106,z-.048],[x,.106,z+.095],gold,orange,gold,lemon)
 }
 // Projected twin-rotor hero skiff floor shadow with clear sunlit open rotor donut holes.
 for(const s of sides){
  const shadow=(u,v)=>[32.788+u*s,.097,60.272+v+.093*u*s]
  quad(shadow(0,-.248),shadow(1.36,-.118),shadow(1.52,.228),shadow(0,.479),'#783d4a','#984b44','#ae5b48','#7e3b52')
  quad(shadow(0,-.52),shadow(.24,-.248),shadow(0,.479),shadow(-.24,-.248),'#783d4a','#8a434a','#7e3b52','#8a434a')
  rim((u,h,v)=>shadow(1.76+u,v*.72),[[.36,0],[.54,0,'#9e4f46','#864148']],14)
 }
 // Flush clipped brushed-steel starting-light inset with corner rivets and bright lens glints (lower-right foreground).
 box(35.487,.106,59.469,.76,.024,.305,STEEL)
 box(35.487,.116,59.469,.698,.026,.257,ink)
 for(const sx of [-1,1])for(const sz of [-1,1])lens(world,35.487+sx*.355,.121,59.469+sz*.125,.016,.012,.016,gold,4)
 for(let i=0;i<3;i++){
  const lx=35.28+i*.204
  rim((u,h,v)=>[lx+u,.128+h,59.465+v],[[.098,0],[.086,.014,CHINE,STEEL]],10)
  lens(world,lx,.134,59.465,.076,.032,.084,[red,lemon,lime][i],8,'#ffffff')
  lens(world,lx-.024,.155,59.442,.020,.012,.020,'#ffffff',4)
 }
 // Laminated sandstone & purple-cliff service bays. Small pilots can inspect the jets from either side.
 const miniThruster=(P,c1,c2)=>{
  bar(P(-.16,0,0),P(.14,0,0),.082,c1,.066,8)
  bar(P(.13,0,0),P(.20,0,0),.062,gold,.052,8)
  bar(P(.19,0,0),P(.23,0,0),.044,c2,.040,8)
  for(const s of sides)quad(P(-.12,0,s*.07),P(.06,0,s*.16),P(.12,0,s*.14),P(.02,0,s*.06),c2,cream,c1,c1)
 }
 for(const s of sides){
  const west=s<0,x=west?27.166:39.388,z=west?65.078:63.341
  const material=west?'#b34836':'#5a366f',edge=west?'#ff8350':'#ad5d9d'
  const wall=(u,h,d)=>[x-s*d,h,z+u]
  const W=west?1.786:2.456
  for(let j=0;j<5;j++){
   const p=j/5*2*W-W,q=p+2*W/5
   quad(wall(p,1.091,.015),wall(q,1.091,.015),wall(q,3.834,.015),wall(p,3.834,.015),ink,material,ink,CHINE)
   const A=wall(p,3.791,.362),B=wall(q,3.824,.356),C=wall(q,4.364+.33*sin(j),.145),D=wall(p,4.364+.33*sin(j-1),.145)
   const E=wall((p+q)*.5,4.033,.411)
   face([A,B,E],material,edge,material)
   face([B,C,E],material,material,edge);quad(C,D,A,E,material,edge,material,material)
  }
  for(const h of [2.921,3.781]){
   box(...wall(0,h,.241),.536,.092,2*W,material)
   bar(wall(-W,h-.02,.498),wall(W,h-.02,.498),.026,'#ffda83',.026,4)
   for(let j=0;j<4;j++){
    const u=(j-1.5)*W*.485
    bar(wall(u-.283,h-.054,.344),wall(u+.283,h-.054,.344),.023,'#fff6ae')
   }
  }
  const coats=[mint,lemon,cream,'#fb4261',violet,orange]
  const liveries=[blue,lime,red,orange]
  for(let j=0;j<4;j++){
   if(!west&&j>=2)continue // East upper north bay hosts the dedicated high pit-mechanic mezzanine!
   const u=(j-1.5)*W*.494,coat=west?[cream,'#c8ff2e','#ff4454',orange][j]:coats[j+2]
   const [a,b,c]=wall(u,3.215,.307)
   jet(rig(a,b,c,PI/2-s*.295,west?.345:.42,{roll:.16*s,pitch:.065*j-.07}).W,coat,j%2?blue:teal,liveries[j])
   bar(wall(u,2.96,.295),wall(u,3.137,.295),.041,petrol)
   cuboid(world,...wall(u,2.97,.30),.22,.03,.22,CHINE,gold,ink)
  }
  if(west){
   // Sculpted curved red sandstone canyon arch ribs & craggy strata pillars framing the left alcove.
   for(const end of [-1,1]){
    const uz=end*(W+.06)
    for(let tier=0;tier<4;tier++){
     const h0=1.08+tier*.68, d0=.44+.14*sin(tier*1.3)
     cuboid(world,...wall(uz,h0+.32,d0*.52),d0,.66,.42,'#b84735','#ff9860','#4d213d')
    }
   }
   // Middle amber-lit alcove helmet shelf (y = 2.14, clear of the leaning kickboards at u > +1.05).
   box(...wall(-.38,2.14,.24),.48,.075,2.68,'#8f382e')
   bar(wall(-1.72,2.12,.47),wall(.94,2.12,.47),.022,'#ffda83',.022,4)
   bar(wall(-1.60,2.08,.33),wall(.82,2.08,.33),.020,'#fff6ae',.020,4)
   const hCols=[lemon,violet,'#ff4a58',mint,orange], hVis=[ink,GL,gold,blue,petrol]
   for(let j=0;j<5;j++){
    const [a,b,c]=wall(-1.42+j*.55,2.30,.28)
    bar([a,2.18,c],[a,2.28,c],.032,CHINE,.026,6)
    helmet(rig(a,b,c,1.18,.44).W,hCols[j],hVis[j])
   }
   // Spare twin-thruster booster pods & wing kit nestled between upper-shelf miniature race skiffs.
   for(let j=0;j<3;j++){
    const u=(j-1)*W*.494
    miniThruster(rig(...wall(u,3.06,.34),PI/2+.22,.92,{pitch:.18}).W,j%2?orange:teal,j%2?GL:lemon)
   }
   // Lower leaning kickboard fan + dark slotted retainer rail.
   bar(wall(.96,1.38,.48),wall(1.74,1.38,.48),.026,CHINE,.026,5)
   for(let j=0;j<4;j++){
    const p=(u,h,d)=>wall(1.413+.06*j+.314*u-.201*j*h,1.078+h*(1.062+.13*j),.23+j*.119+d)
    const a=coats[j+1]
    quad(p(-.29,0,0),p(.25,0,0),p(.29,.79,0),p(-.347,.9,0),a,material,a,a)
    face([p(-.347,.9,0),p(-.194,1.05,0),p(.29,.79,0)],a,cream,a)
    starlet((u,v,h)=>p(.245*u,.69+v*.104,.018+h*.043),4,lemon)
   }
   // Glowing coral-pink alien crystal/succulent bloom on the sunlit front-left sandstone ledge.
   {
    const px=27.42,py=1.08,pz=62.66
    cuboid(world,px,py-.08,pz,.44,.16,.44,'#a84232','#ff945e','#4a1f38')
    for(let k=0;k<7;k++){
     const ang=k*tau/7, tilt=.45+.18*(k%2)
     bar([px,py,pz],[px+cos(ang)*tilt*.38,py+.36-.04*(k%2),pz+sin(ang)*tilt*.38],.068,'#ff5aa8',.014,5)
    }
    lens(world,px,py+.14,pz,.09,.07,.09,'#ffe8f8',6)
   }
   // Sturdy magenta-plum & brass fitting table framing + north benchtop spare thruster/toolkit.
   box(27.62,1.005,64.96,.68,.062,3.82,'#7c2c52')
   box(27.62,1.042,64.96,.58,.014,3.70,'#c97e4a')
   for(const lz of [63.16,64.96,66.76]){
    box(27.86,.50,lz,.11,.98,.11,'#7c2c52')
    box(27.86,.08,lz,.14,.10,.14,gold)
   }
   cuboid(world,27.68,1.11,66.22,.30,.12,.42,teal,GL,petrol)
   miniThruster(rig(27.70,1.24,66.22,.4,.82).W,orange,GL)
   for(let j=0;j<4;j++){
    const [a,b,c]=wall(-1.304+j*.692,.536,.397)
    box(a,.35,c,.53,.088,.665,material)
    helmet(rig(a,b,c,1.008,.477).W,coats[j+2])
   }
   box(27.929,.966,64.96,.051,.056,3.791,orange,0,0,0,true)
  }else{
   // Right timber-and-brass diamond-faced gear counter, tethered drill recess, linked brass wing charm & counter-top micro-props.
   box(39.125,1.056,63,.67,.105,5.949,plum)
   box(39.04,1.112,63,.54,.014,5.88,'#c88450')
   box(39.198,.553,63,.292,.943,5.916,material)
   for(let j=0;j<6;j++){
    const a=60.544+j*.98
    box(39.041,.55,a,.015,.816,.93,j===1?ink:'#bc7151')
    // Warm cream-oak vertical stiles & brass corner trim framing each panel.
    box(39.028,.55,a-.46,.024,.84,.055,'#e8b882')
    box(39.028,.12,a,.024,.065,.94,'#e8b882')
    if(j!==1){
     box(39.027,.537,a,.02,.312,.312,CHINE,PI/4)
     box(39.015,.537,a,.014,.16,.16,blue,PI/4)
    }
    bar([39.011,.981,a-.412],[39.011,.981,a+.406],.019,gold)
    if(j===1){
     bar([38.94,.91,a-.36],[38.94,.91,a+.36],.020,'#ffde78',.020,4)
     bar([38.824,.668,a-.118],[38.824,.668,a+.171],.089,orange)
     bar([38.823,.668,a+.167],[38.823,.668,a+.291],.029,STEEL)
     bar([38.817,.652,a],[38.817,.396,a-.025],.063,teal)
     path([[38.817,.396,a-.025],[38.813,.274,a-.016],[38.816,.264,a+.163],[38.815,.564,a+.057]],.013,gold)
    }
   }
   bar([38.787,1.081,62.416],[38.783,.681,62.416],.013,gold)
   for(let k=0;k<4;k++)lens(world,38.785,1.00-k*.082,62.416,.022,.032,.016,k%2?cream:gold,5)
   for(const sign of sides)for(let j=0;j<3;j++){
    const a=.67-j*.058
    face([[38.751,a,62.416],[38.756,a+.149,62.416+sign*(.328-.054*j)],[38.756,a-.08,62.416+sign*.071]],orange,cream,gold)
   }
   starlet((u,v,h)=>[38.723-h*.14,.615+v*.147,62.416+u*.147])
   // Counter-top micro-stories (clear of outfitter at z=62.99 & kid at z=65.08): tiny model skiff, velvet goggle tray, wing plaque!
   cuboid(world,38.94,1.135,63.84,.24,.03,.32,CHINE,gold,ink)
   bar([38.94,1.15,63.84],[38.94,1.25,63.84],.018,gold,.014,6)
   jet(rig(38.94,1.30,63.84,-1.85,.17,{roll:-.18,pitch:.14}).W,orange,GL,mint)
   cuboid(world,38.92,1.132,62.18,.26,.026,.34,plum,'#a2489a',ink)
   goggles(rig(38.92,1.19,62.18,-1.55,1.05,{pitch:.25}).W,gold,GL)
   // Lower & upper lit helmet/goggles shelves on right wall (z = 60.6..63.4).
   for(const sh of [1.61,2.24]){
    box(39.18,sh,62.00,.46,.072,2.80,'#4f2c68')
    bar([38.96,sh-.02,60.62],[38.96,sh-.02,63.38],.020,'#ffda83',.020,4)
    bar([39.10,sh-.05,60.80],[39.10,sh-.05,63.20],.018,'#fff6ae',.018,4)
   }
   for(let j=0;j<5;j++)helmet(rig(39.147,1.793,60.83+j*.56,-1.315,.50).W,coats[j%6],j%2?GL:ink)
   for(let j=0;j<3;j++)helmet(rig(39.147,2.42,61.08+j*.62,-1.28,.47).W,[cream,lemon,orange][j],[blue,violet,teal][j])
   goggles(rig(39.12,2.39,62.94,-1.45,1.12).W,gold,orange)
   // Near-right vertical kickboard display tucked cleanly beside the lower shelves.
   for(let j=0;j<3;j++){
    const pz=60.56+j*.26
    quad([39.26,1.12,pz-.09],[39.26,1.12,pz+.09],[39.18,1.88,pz+.08],[39.18,1.88,pz-.08],[mint,lemon,violet][j],material,[mint,lemon,violet][j],cream)
   }
   // Glowing tool & flight-medal pegboard wall rack behind the counter characters (z = 63.6..65.4, y = 1.64..2.52).
   cuboid(world,39.32,2.08,64.52,.07,.86,1.84,CHINE,'#353d64',ink)
   bar([39.28,2.52,63.62],[39.28,2.52,65.42],.022,gold,.022,4)
   bar([39.28,1.64,63.62],[39.28,1.64,65.42],.022,GL,.022,4)
   for(let j=0;j<3;j++){
    const tz=63.84+j*.32
    bar([39.26,1.78,tz],[39.26,2.28,tz],.024,STEEL,.024,6)
    cuboid(world,39.25,2.30,tz,.05,.09,.11,j%2?orange:GL,cream,CHINE)
    cuboid(world,39.25,1.78,tz,.04,.07,.07,gold,lemon,orange)
   }
   for(let j=0;j<3;j++){
    const mz=64.78+j*.28, my=2.24-.22*(j%2)
    bar([39.26,2.46,mz],[39.26,my+.08,mz],.012,[red,blue,mint][j],.012,4)
    starlet((u,v,h)=>[39.24-h*.06,my+v*.11,mz+u*.11],5,gold)
   }
   // Stepped purple cliff outcrop & glowing emerald-green beacon lantern at north-east corner (z = 66.15).
   cuboid(world,39.06,2.38,66.15,.64,.72,.68,'#4e2a66','#8d4ba4','#261438')
   bar([38.94,2.74,66.15],[38.94,3.04,66.15],.055,CHINE,.048,6)
   lens(world,38.94,3.12,66.15,.11,.13,.11,'#3eff9c',8,'#d8ffe8')
   // Upper-right gold-railed service mezzanine with a purple/cyan repair skiff & tiny mint alien pit mechanic!
   cuboid(world,39.04,2.94,64.72,.78,.11,2.14,'#53306b','#9654b0','#29173c')
   for(const rz of [63.72,64.38,65.06,65.72])bar([38.68,2.98,rz],[38.68,3.46,rz],.022,gold,.022,5)
   bar([38.68,3.46,63.72],[38.68,3.46,65.72],.026,gold,.026,6)
   bar([38.68,3.24,63.72],[38.68,3.24,65.72],.016,cream,.016,5)
   // Repair skiff on service cradle + tiny mint alien pit mechanic leaning in with a wrench!
   bar([38.96,2.98,64.52],[38.96,3.22,64.52],.045,CHINE,.038,6)
   jet(rig(38.96,3.34,64.52,PI/2-.24,.44,{roll:.12,pitch:.08}).W,violet,GL,orange)
   {
    const mk=rig(39.02,3.02,65.28,-2.15,.72).W
    for(const ms of sides)bar(mk(ms*.08,0,0),mk(ms*.08,.34,0),.058,petrol,.052,6)
    lens(mk,0,.46,0,.15,.18,.12,teal,7)
    lens(mk,0,.74,0,.15,.15,.14,mint,8,cream)
    lens(mk,-.06,.76,-.12,.032,.038,.024,ink,5);lens(mk,.06,.76,-.12,.032,.038,.024,ink,5)
    // Wild yellow-orange hair crest & extended arm holding a silver wrench toward the repair skiff!
    for(let c=0;c<3;c++)bar(mk(0,.84,-.02+c*.05),mk(0,1.02-.04*c,.06+c*.08),.042,c?orange:lemon,.012,5)
    bar(mk(-.14,.52,0),mk(-.22,.46,-.26),.044,mint,.036,6)
    bar(mk(.14,.52,0),mk(.18,.44,-.24),.044,mint,.036,6)
    bar(mk(-.22,.46,-.26),mk(-.24,.58,-.42),.020,STEEL,.020,5)
   }
  }
 }
 // Faceted 3-tier jewel gas-cell ceiling lanterns with ivory keel straps, brass crowns & glowing warm amber light wells.
 for(let j=0;j<4;j++){
  const x=20+5.3*j,c=['#ff3956','#1cded3','#b652f2','#ffbb1f'][j],hi=['#ff8aa0','#86fff4','#e29eff','#ffe678'][j],dp=['#a61c38','#0f8b92','#6925a8','#c97414'][j]
  const bulb=(u,h,v)=>[x+u,h,64+v*1.231]
  rim(bulb,[
   [.24,5.64,gold],[.92,5.56,hi,cream],[1.56,5.24,hi,c],[1.84,4.82,c,hi],[1.52,4.48,c,dp],
   [1.034,3.997,dp,c],[.879,3.936,cream,'#bd6a39'],[.711,3.913,'#a9522c',gold],
   [.58,3.902,orange,lemon],[.188,3.901,'#ffda60','#fffdd4']
  ],12)
  face(seq(12,t=>bulb(.192*cos(t),3.901,.192*sin(t))),'#fffdd4')
  for(let i=0;i<8;i++){
   const a=i*PI/4
   const knee=(r,t,y)=>bulb(r*cos(a+t),y,r*sin(a+t))
   quad(knee(.88,-.051,3.921),knee(.88,.051,3.921),knee(1.855,.033,4.82),knee(1.855,-.033,4.82),gold,cream,cream,'#d38159')
   quad(knee(1.855,-.028,4.82),knee(1.855,.028,4.82),knee(.92,.042,5.56),knee(.92,-.042,5.56),cream,hi,gold,cream)
  }
  bar([x,5.581,64],[x,8.185,64],.053,petrol)
  bar([x,5.52,64],[x,5.74,64],.26,gold,.22,8)
  // Faceted crystal drop under each lamp (amber core above, jewel tint below), plus a warm falling cone of light.
  for(let i=0;i<8;i++){
   const a0=i*PI/4,a1=a0+PI/4
   face([bulb(0,3.52,0),bulb(.2*cos(a0),3.9,.2*sin(a0)),bulb(.2*cos(a1),3.9,.2*sin(a1))],'#ffffff',i%2?hi:cream,i%2?cream:c)
  }
  cone(x,3.88,64,.3,.4,1.5,j%2?'#3a2410':'#34200e',10)
  if(j>1)halo((u,h,v)=>[x+u,.4,64+v],.4,1.5,j%2?'#2c1a0a':'#34200c',16,0)
 }
 // Rear roof truss, angled flank rafters & colorful racing pennants (center x 30.8..35.2 stays 100% open for CRAWLER CANYON!).
 for(const h of [4.71,5.021])box(32.87,h,68.626,13.8,.084,.133,petrol)
 for(const sx of sides){
  bar([CX+sx*4.8,4.98,68.6],[CX+sx*6.6,5.85,63.2],.095,'#256578',.085,6)
  bar([CX+sx*3.6,5.04,68.6],[CX+sx*6.2,6.05,65.0],.075,'#c46842',.068,6)
 }
 for(let j=0;j<26;j++){
  const x=26.24+j*.517
  bar([x,4.714,68.627],[x+.28,5.033,68.627],.017,teal)
  if(j>8&&j<17)continue
  face([[x,4.69,68.64],[x+.405,4.69,68.64],[x+.263,4.176-.317*sin(j),68.517]],[orange,blue,cream,mint][j%4],gold,[red,blue,ink,teal][j%4])
 }
 // Central low maritime skiff demo hull-cradle deck pad (lx in [-0.58, +0.58], lz in [-1.44, -0.44], clear of Chrome Fang & totem)
 {
  const TU=(pts,r,c)=>path(pts.map(q=>B.W(...q)),r,c)
  K('round',0,.028,-.94,.46,.032,.52,HULL)                                    // sculpted maritime hull-floor deck base
  K('box',0,.052,-.94,.56,.014,.64,'#171b28')                                 // non-slip stand-on skiff demo pad
  for(let i=0;i<3;i++)K('box',0,.062,-1.14+i*.20,.38-i*.04,.008,.026,GL,true) // aqua deck grip stripes
  for(const sx of [-1,1]){
   // curved twin keel gunwales sweeping from pointed south prow (-1.44) to stern (-0.44)
   TU([[0,.055,-1.44],[sx*.30,.12,-1.28],[sx*.46,.16,-.94],[sx*.36,.13,-.58],[sx*.16,.07,-.44]],.032,STEEL,false,true)
   TU([[0,.035,-1.42],[sx*.28,.07,-1.26],[sx*.42,.10,-.94],[sx*.33,.08,-.60],[sx*.14,.04,-.46]],.014,GL,true,true)
   // flared port & starboard maritime chine bolster pads
   K('box',sx*.47,.12,-.94,.16,.042,.54,CHINE,false,0,0,sx*.42)
   K('box',sx*.53,.155,-.94,.03,.020,.50,GL,true,0,0,sx*.42)
  }
 }
 // Child climb-on step & grab-rail landing on the SW skiff demo edge (-132 deg):
 // Strictly inside drum bounding envelope (X: 31.05..31.75 inside 30.66..35.34; Z: 61.28..61.96 inside 61.06..65.74 & 0.27 m north of front sign).
 // Step height = 0.18 m (w = 0.68 m, d = 0.30 m), splitting the 0.36 m stage into two equal 0.18 m child steps with zero aisle encroachment!
 {
  const ST=rig(CX,0,CZ,-132*PI/180,1)
  ST.K('box',2.39,.09,0,.30,.18,.68,HULL)                                     // 0.18 m low maritime boarding step
  ST.K('box',2.39,.185,0,.28,.012,.64,'#171b28')                              // dark non-slip grip tread
  ST.K('box',2.53,.188,0,.028,.018,.68,GL)                                    // bright aqua bullnose front edge
  ST.K('box',2.542,.165,0,.012,.016,.62,GL,true)                              // lit aqua under-nosing guide light
  for(let i=0;i<4;i++)ST.K('box',2.30+i*.062,.192,0,.022,.008,.56,i%2?'#b8ff2a':GL) // high-contrast non-slip tread stripes
  // Matching stage-top non-slip landing mat guiding children straight onto the skiff demo deck
  ST.K('box',2.10,.365,0,.36,.010,.64,'#171b28')
  ST.K('box',2.27,.368,0,.028,.016,.66,GL)
  for(let i=0;i<3;i++)ST.K('box',2.00+i*.09,.372,0,.022,.008,.54,i===1?'#b8ff2a':GL)
  // Twin low child-height curved grab-rail handhold loops (y = 0.72..0.90 m, 0.78 m clear of Arc Forge & 0.65 m clear of Chrome Fang)
  for(const sz of [-1,1]){
   ST.K('post',2.48,.20,sz*.31,.042,.04,.042,HULL)
   ST.K('post',2.02,.38,sz*.31,.042,.04,.042,HULL)
   path([[2.48,.18,sz*.31],[2.48,.68,sz*.31],[2.42,.73,sz*.31],[2.08,.89,sz*.31],[2.02,.87,sz*.31],[2.02,.36,sz*.31]].map(q=>ST.W(...q)),.022,GL)
   ST.M([2.48,.44,sz*.31],[2.02,.60,sz*.31],.014,STEEL)
   ST.M([2.34,.77,sz*.31],[2.16,.85,sz*.31],.028,'#b8ff2a')                   // high-vis lime child grip sleeve
  }
 }
 // Grounded front stage sign with backing bar, glowing cyan end-cap ticks & mounting brackets into the drum
 const sg=rig(CX,0,CZ-2.36,0,1)
 sg.K('box',0,.2,.035,3.28,.245,.04,'#1b182e')
 for(const sx of [-1,1]){
  sg.M([sx*1.12,.17,.05],[sx*1.12,.17,.42],.028,'#3a3560')
  sg.K('box',sx*1.615,.2,-.018,.038,.175,.025,GL,true)
 }
 ctx.sign('Hover gear  ·  Arc Forge · Zoomkin · Cloud Racers',CX,.2,CZ-2.385,3.142,.213,'#26233b',0,'#fff2cd')
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(idx)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 mesh.name='R3 · Skiff Works · banking school'
 g.add(mesh)
 {
  const ggeo=new T.BufferGeometry()
  ggeo.setAttribute('position',new T.Float32BufferAttribute(gp,3))
  ggeo.setAttribute('color',new T.Float32BufferAttribute(gc,3))
  ggeo.setIndex(gi)
  const glow=new T.Mesh(ggeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
  glow.name='R3 · Skiff Works · lamp and rotor glow'
  g.add(glow)
 }
 // One merged translucent additive mesh (+1 draw call) for warm apricot diagonal skylight sun-shafts from upper right.
 {
  const sp=[],sc=[],si=[]
  const ray=(p0,p1,p2,p3,topCol,botCol)=>{
   const o=sp.length/3, cT=paint(topCol), cB=paint(botCol)
   for(const [pt,col] of [[p0,cT],[p1,cT],[p2,cB],[p3,cB]]){
    sp.push(pt[0],pt[1],-pt[2]);sc.push(col.r,col.g,col.b)
   }
   si.push(o,o+1,o+2,o,o+2,o+3)
  }
  for(const [x0,z0,w] of [[39.6,62.8,.48],[39.5,64.2,.56],[39.3,65.7,.52],[38.4,66.8,.44]]){
   ray([x0,6.2,z0],[x0,6.2,z0+w],[x0-2.6,3.1,z0+w-.3],[x0-2.6,3.1,z0-.3],'#ffd68a','#5c2d18')
  }
  const sgeo=new T.BufferGeometry()
  sgeo.setAttribute('position',new T.Float32BufferAttribute(sp,3))
  sgeo.setAttribute('color',new T.Float32BufferAttribute(sc,3))
  sgeo.setIndex(si)
  const shafts=new T.Mesh(sgeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
  shafts.name='R3 · Skiff Works · sun shafts'
  g.add(shafts)
 }
}

// ===== A4 · Moon Buddies run: Pop Ops Rock Drop (Studio #137) and Updraft Sky Seeds (Studio #145) ====================================================
function rockDrop(f,g){
 const {K,M,TU,S,PL}=f
 const NAVY='#1d2f5e', OR='#ff8a2b', LIME='#8ee32e'
 // base, feet, the navy arc, the orange track, the boulder with the lime star, the lime cup, the red plunger and the pop cluster
 K('box',0,.13,0,1.55,.24,.44,NAVY);K('box',.55,.13,0,.7,.3,.44,NAVY,false,0,0,.0)
 for(const sx of [-1,1])K('box',sx*.62-.05,.24,.2,.14,.3,.16,LIME,false,0,0,sx*.25)
 PL(g,'popops',512,200,logoPopOps,-.18,.14,.224,.7,.17,PI/2)
 const arc=[];for(let i=0;i<=9;i++){const t=PI*.5+i*.11*PI*.62;arc.push([-.05+cos(t)*.62,.36+sin(t)*.72,0])}
 for(const z of [-.1,.1])TU(arc.map(p=>[p[0],p[1],z]),.07,NAVY,false,true)
 for(let i=1;i<9;i+=2)K('box',arc[i][0],arc[i][1],0,.05,.05,.22,'#14224a')
 for(const z of [-.12,.12])TU([[-.45,1.22,z],[-.25,1.16,z],[.0,.9,z],[.3,.58,z],[.52,.47,z]],.04,OR,false,true)
 K('stone',-.3,.98,0,.3,.3,.3,'#4b4a55')
 K('post',-.3,.98,.32,.11,.04,.11,LIME,false,PI/2)
 for(let i=0;i<5;i++){const t=-PI/2+i*2*PI/5;K('box',-.3+cos(t)*.12,.98+sin(t)*.12,.33,.14,.05,.03,LIME,false,0,0,t)}
 K('dome',.54,.43,0,.2,.12,.2,LIME,false,PI);K('spire',.54,.4,0,.07,.1,.07,INK)
 M([.64,.38,0],[.78,.6,0],.03,'#17151f');
 for(const [x,y,z] of [[.8,.68,0],[.74,.72,.06],[.84,.74,-.04],[.78,.78,.02],[.86,.66,.06],[.72,.66,-.05],[.8,.62,-.07]])K('seed',x,y,z,.055,.055,.055,'#14121c')
 for(let i=0;i<6;i++)K('post',.8,.3+i*.045,0,.1,.03,.1,i%2?'#e8212a':'#b8141c')
 K('post',.8,.3+6*.045,0,.12,.025,.12,'#17151f')
}
function updraft(f,g){
 const {K,M,TU,S}=f
 const NAVY='#1b2a58', OR='#ff8a2b', LIME='#8ee32e', CREAM='#f4ecd8'
 // cream base with the orange dial
 K('round',0,.12,0,.46,.14,.46,CREAM);K('post',0,.22,0,.4,.14,.4,CREAM)
 K('post',.0,.18,.42,.08,.06,.08,OR,false,PI/2);K('box',.0,.18,.47,.02,.07,.01,CREAM)
 S('Sky Seeds',0,.14,.405,.5,.09,CREAM,NAVY,PI/2)
 // clear barrel: pale rails, rim rings, a thin lit lift cone
 const prof=[[.38,.3],[.35,.5],[.32,.7],[.36,.9],[.4,1.05]]
 for(let i=0;i<8;i++){
  const t=i*PI/4
  for(let k=1;k<prof.length;k++)M([cos(t)*prof[k-1][0],prof[k-1][1],sin(t)*prof[k-1][0]],[cos(t)*prof[k][0],prof[k][1],sin(t)*prof[k][0]],.016,'#cfefff')
 }
 for(const [r,y] of prof)K('band',0,y,0,r,r,r,'#b6e4f8',false,PI/2)
 K('spire',0,.62,0,.14,.64,.14,'#b6ff9a',true,PI)
 // floating pieces inside (Studio #145: explore floating pieces): three knots of interlocked rings at different heights
 for(const [x,y,z,col] of [[.14,.86,.05,'#e0409a'],[-.15,.66,.12,'#25b8c8'],[.05,.46,-.14,'#f2b630']]){
  ringOf(f,x,y,z,.13,12,col,0,0,.04);ringOf(f,x,y,z,.13,12,col,PI/2.3,.6,.04)
 }
 // lid: the part Steven asked to keep. Navy dome, vent slots, an orange carry handle, a lime clasp, green lamps, orange UPDRAFT letters
 K('post',0,1.1,0,.56,.06,.56,NAVY);K('dome',0,1.12,0,.54,.2,.54,NAVY)
 for(let i=0;i<14;i++){const t=i*2*PI/14;K('box',cos(t)*.56,1.1,sin(t)*.56,.05,.05,.06,'#0d1736',false,0,-t,0)}
 K('post',0,1.145,0,.46,.02,.46,'#2c4486')
 TU([[-.32,1.3,0],[-.26,1.5,0],[-.12,1.58,0],[.12,1.58,0],[.26,1.5,0],[.32,1.3,0]],.04,OR,false,true)
 K('box',0,1.18,.5,.34,.16,.07,LIME,false,.3)
 for(const sx of [-1,1])K('seed',sx*.45,1.18,.28,.03,.03,.03,'#6dff7a',true)
 S('UPDRAFT',0,1.3,.4,.66,.17,NAVY,OR,PI/2)
}

export default function build(){
 const {group}=ctx
 // Level 0 pieces share one group so the deck cutaways show them with the floor.
 const g0=group('vehicles0')
 dirtAngel(g0)
 launchPits(g0)
 radbug(g0)
 turboShift(g0)
 hoverGear(g0)
 // A4 (level 2): one small display table at the south end of the Moon Buddies island, beside the existing run.
 const g2=group('vehicles2')
 const f=rig(30.8,Y2,40.9,0,1)
 const top=slab(f,0,0,3.0,1.4,.46,'#2b2540','#f4ecd8','#8ee32e')
 // Rock Drop left, Updraft right; both authored front at +lz and shown facing south (the walk-in side of the table).
 // Rock Drop moved beside Radbug in R2 (Products #307, toys3 seat); this half of the table now holds Updraft and its neighbours only.
 // rockDrop(rig(30.1,Y2+top,40.9,0,1.0,{mirror:true}),g2)
 updraft(rig(31.75,Y2+top,40.9,0,1.0,{mirror:true}),g2)
 ctx.sign('Updraft Sky Seeds',30.8,Y2+.2,40.9-.76,2.4,.2,'#2b2540',0,'#f4ecd8')
}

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
// Turbo Puff: red burst, cream "PUFF", orange "TURBO", flames.
const logoTurboPuff=(g,w,h)=>{
 g.fillStyle='#c4151c';g.fillRect(0,0,w,h)
 g.fillStyle='#ffe9b8';g.beginPath();for(let i=0;i<28;i++){const t=i*PI/14,r=i%2?h*.42:h*.7;g.lineTo(w*.62+cos(t)*r*1.1,h*.5+sin(t)*r*.8)};g.fill()
 for(let i=0;i<4;i++){g.fillStyle=['#ff8a1c','#ffc23a','#ff5a1c','#ffd96b'][i];g.beginPath();g.moveTo(0,h*(.25+i*.15));g.lineTo(w*.42,h*(.35+i*.1));g.lineTo(0,h*(.38+i*.15));g.fill()}
 word(g,'TURBO',w*.52,h*.3,h*.36,'#c8300c','#2a0709',16);word(g,'PUFF',w*.6,h*.7,h*.4,'#fff3d0','#2a0709',18)   // polish2: deeper orange and a heavier outline so TURBO reads in grey
}
// Radbug: each letter a different primary on black, as the box shows.
const logoRadbug=(g,w,h)=>{
 g.fillStyle='#171720';g.fillRect(0,0,w,h);g.fillStyle='#3a3a48';g.fillRect(0,0,w,h*.08);g.fillRect(0,h*.92,w,h*.08)
 const cols=['#e8212a','#ffd21a','#2349e8','#ffffff','#24b53a','#ff8a1c'],L='RADBUG'
 for(let i=0;i<6;i++)word(g,L[i],w*(.1+i*.16),h*.52,h*.78,cols[i],'#0b0b12',12,'italic 900')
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
// Turbo Shift (#28): lime "Turbo" over cyan "Shift", pink speed lines, a green infinity ribbon (the Fern leaf evolved).
const logoTurboShift=(g,w,h)=>{
 g.fillStyle='#08070c';g.fillRect(0,0,w,h)
 g.fillStyle='#ff3fa4';for(let i=0;i<7;i++){const y=h*(.2+i*.1);g.fillRect(w*(.02+(i%3)*.04),y,w*(.28+(i%2)*.1),h*.025);g.fillRect(w*.78,y+h*.03,w*(.2-(i%3)*.04),h*.022)}
 g.strokeStyle='#2fbe5a';g.lineWidth=h*.055;g.beginPath();g.moveTo(w*.62,h*.2);g.bezierCurveTo(w*.9,h*-.05,w*.9,h*.3,w*.74,h*.2);g.bezierCurveTo(w*.62,h*.12,w*.58,h*.3,w*.8,h*.28);g.stroke()
 word(g,'Turbo',w*.42,h*.37,h*.4,'#d9ff2e','#08070c',12);word(g,'Shift',w*.58,h*.72,h*.4,'#2fd8f2','#08070c',12)
 star(g,w*.92,h*.2,h*.09,'#ff3fa4')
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
function dirtAngel(g){
 const PINK='#f23d9d', PKHI='#ff86c8', DK='#b81d72', CHECK='#17141d', DARK='#1d1c24', AQUA='#54fce6', TEAL='#1ea89e'
 const f=rig(17.3,0,74.0,0,1)
 const top=.34
 f.K('post',0,.15,0,1.25,.3,1.25,'#2b2236')
 f.K('post',0,.31,0,1.29,.03,1.29,PINK)
 angelPit(g)
 const B=rig(17.3,top,74.0,0,1), {K,M,TU}=B
 const H=.16   // clean hover air gap above plinth (no chunky retail stand underneath)
 const KY=.84   // low-slung toy proportions: the whole machine and rider are squashed vertically, pads and parts stay chunky
 const y=v=>v*KY+H
 // two sleek inline VEYR-style hover pads (front & rear): dark saucer housing, chrome collar, glowing hot-pink + turquoise plasma emitters
 const veyrPad=lx=>{
  const py=y(.16), PS=1.65   // broad ~0.9 m anti-gravity pucks like the model sheet
  K('post',lx,py,0,.404*PS,.11,.404*PS,DARK)                       // thick charcoal bumper
  K('post',lx,py+.08,0,.36*PS,.05,.36*PS,'#a8a0bc')              // stepped silver bowl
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
 veyrPad(.80);veyrPad(-.82)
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
 visor.scale.set(.32,.21,.218);visor.rotation.z=-.21;g.add(visor)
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
 // ---- mint-skinned alien girl rider leaning into handlebars with racing goggles, flowing scarf & clear foot clearance ----
 const SK='#7ed9c4', FIN='#35bdb5', FINDK='#1e807d', SUIT='#eb4c9d', SUITDK='#b01f6b'
 // hips seated on dipped saddle + athletic forward-leaning torso + chest harness & waist belt
 K('round',-.38,y(1.13),0,.175,.135,.165,SUIT)
 K('round',-.24,y(1.30),0,.195,.205,.175,SUIT,false,0,0,-.62)
 K('round',-.06,y(1.48),0,.185,.195,.185,SUIT,false,0,0,-.58)
 K('box',.05,y(1.42),0,.032,.25,.044,SUITDK,false,0,0,-.62)     // front racing suit seam/zipper
 K('box',-.23,y(1.22),0,.18,.048,.22,DARK,false,0,0,-.58)       // sculpted racing waist belt
 K('box',-.14,y(1.25),0,.03,.042,.06,STEEL,false,0,0,-.58)      // chrome belt buckle
 for(const sx of [-1,1]){
  // armored shoulders + upper arms + forearms reaching forward to gauntleted pink gloves on handlebars
  K('round',-.02,y(1.52),sx*.175,.092,.090,.090,SUIT)
  K('round',-.03,y(1.54),sx*.195,.072,.058,.055,PKHI,false,0,0,-.45) // sculpted shoulder pauldron cap
  M([-.02,y(1.52),sx*.17],[.14,y(1.28),sx*.24],.074,SUIT)
  K('round',.14,y(1.28),sx*.24,.064,.064,.064,SUITDK)
  M([.14,y(1.28),sx*.24],[.34,y(1.10),sx*.28],.066,SUIT)
  K('post',.29,y(1.14),sx*.27,.056,.05,.056,DARK,false,0,0,.68) // racing glove gauntlet cuff
  K('post',.30,y(1.13),sx*.275,.058,.014,.058,AQUA,true,0,0,.68) // aqua cuff accent ring
  K('round',.34,y(1.10),sx*.29,.064,.058,.064,PINK)             // sculpted pink racing glove gripping bar
  K('box',.36,y(1.13),sx*.29,.042,.024,.065,PKHI,false,0,0,-.3) // armored glove knuckle ridge
  // legs: thighs angled forward to bent knees, shins down to buckled boots on silver footpegs (well clear of hover pads!)
  M([-.38,y(1.13),sx*.13],[-.06,y(1.00),sx*.22],.092,SUIT)
  K('round',-.05,y(1.00),sx*.235,.072,.072,.064,PKHI)           // knee guard cap
  M([-.06,y(1.00),sx*.22],[-.20,y(.64),sx*.22],.080,SUIT)
  // silver footpeg & pink high-top racing boot at y(.58), >0.30m above & clear of both hover pads
  M([-.18,y(.54),sx*.14],[-.18,y(.54),sx*.27],.020,STEEL)
  K('box',-.17,y(.60),sx*.22,.165,.078,.098,PINK,false,0,0,-.12)
  K('box',-.16,y(.56),sx*.22,.175,.026,.104,SUITDK,false,0,0,-.12)
  K('round',-.09,y(.60),sx*.22,.042,.038,.05,STEEL)             // chrome boot toe cap
  K('post',-.20,y(.68),sx*.22,.060,.115,.060,SUITDK)            // boot cuff
 }
 // mint alien neck, head & tapered alien chin (slightly forward of helmet lip for crisp 3/4 readability)
 M([.02,y(1.58),0],[.13,y(1.69),0],.052,SK)
 K('seed',.185,y(1.78),0,.188,.202,.178,SK)
 K('round',.255,y(1.66),0,.105,.085,.105,SK)
 // two big dark almond glinting alien eyes + tiny nose & mouth accent
 for(const sx of [-1,1]){
  K('seed',.336,y(1.762),sx*.074,.056,.090,.066,'#141022',false,sx*.15,sx*-.22,0)
  K('round',.366,y(1.758),sx*.072,.035,.058,.044,'#603a96',false,sx*.15,sx*-.22,0)
  K('round',.384,y(1.795),sx*.064,.019,.024,.019,'#ffffff',true) // primary bright eye glint
  K('stone',.398,y(1.736),sx*.082,.010,.012,.010,'#d4f6ff',true) // secondary aqua glint
  // scalloped 3-blade teal alien fin ears flaring out both sides of the helmet with crisp aqua highlight spines
  K('tri',.09,y(1.85),sx*.258,.125,.142,.018,FIN,false,sx*.55,sx*-.28,.55)
  K('tri',.07,y(1.77),sx*.262,.114,.130,.018,FIN,false,sx*.72,sx*-.22,.92)
  K('tri',.10,y(1.69),sx*.240,.088,.108,.018,FINDK,false,sx*.85,sx*-.15,1.25)
  M([.13,y(1.79),sx*.18],[.04,y(1.88),sx*.32],.012,AQUA,true)
  M([.13,y(1.76),sx*.18],[.03,y(1.77),sx*.31],.011,FINDK)
  M([.13,y(1.72),sx*.18],[.06,y(1.68),sx*.28],.010,FINDK)
 }
 K('round',.370,y(1.70),0,.014,.012,.014,'#5cc4ae')             // subtle alien nose tip
 K('box',.350,y(1.64),0,.012,.01,.045,'#4aa896')                // subtle mouth
 // pink open-face racing helmet with dark inner liner, temple rivets, flipped-up racing goggles & checker crown stripe
 K('seed',.112,y(1.832),0,.228,.228,.218,'#f25eaa',false,0,0,.14)
 for(const sx of [-1,1]){
  K('round',.155,y(1.70),sx*.160,.115,.096,.056,'#f25eaa')      // cheek shell
  K('round',.242,y(1.76),sx*.185,.020,.020,.020,STEEL)          // temple rivet
  K('round',.195,y(1.82),sx*.215,.024,.024,.012,DARK)           // goggle strap anchor button
  // flipped-up chrome-framed racing goggles resting on the helmet brow with glowing aqua-violet tinted lenses
  K('post',.262,y(1.948),sx*.082,.056,.038,.066,STEEL,false,sx*.22,sx*-.32,1.18)
  K('post',.278,y(1.954),sx*.082,.044,.018,.054,AQUA,true,sx*.22,sx*-.32,1.18)
  // dark elastic goggle strap wrapping smoothly around helmet sides
  TU([[.24,y(1.94),sx*.14],[.14,y(1.91),sx*.218],[.01,y(1.87),sx*.205],[-.09,y(1.85),sx*.09]],.016,DARK,false,true)
 }
 K('box',.286,y(1.96),0,.022,.022,.055,DARK,false,0,0,.35)      // goggle nose bridge
 for(const sx of [-1,1])M([.304,y(1.86),sx*.140],[.252,y(1.69),sx*.158],.024,DARK)
 for(let i=0;i<9;i++){
  const ang=-.56+i*.25, cx=.112+sin(ang)*.232, cy=y(1.832+cos(ang)*.232)
  for(const row of [-1,1])K('box',cx,cy,row*.026,.048,.016,.048,(i+(row>0?1:0))%2?CHECK:PKHI,false,0,0,-ang)
 }
 // twin curved mint-teal antennae tipped with glowing five-point warm-white star bulbs
 for(const sx of [-1,1]){
  TU([[.245,y(1.955),sx*.07],[.27,y(2.09),sx*.11],[.24,y(2.21),sx*.15],[.195,y(2.29),sx*.18]],.017,'#6fd6c2',false,true)
  K('round',.195,y(2.30),sx*.18,.06,.06,.06,'#fff8cc',true)
  K('tri',.195,y(2.30),sx*.18,.12,.12,.02,'#ffd65a',true,0,sx*.3,0)
  K('tri',.195,y(2.30),sx*.18,.12,.12,.02,'#ffd65a',true,PI/2,sx*.3,.6)
 }
 // plinth lettering and the backdrop with the original logo
 ctx.sign('Dirt Angel',17.3,.16,74.0-1.28,1.9,.2,'#2b2236',0,'#ff9ccf')
 const bd=rig(15.55,0,74.0,0,1)
 bd.K('box',0,1.9,0,.12,3.8,4.0,'#2b2236');bd.K('box',.07,2.2,0,.04,1.75,3.4,'#120c12')
 bd.K('post',.2,1.1,-1.8,.08,2.2,.08,STEEL)
}

// All lacquer, chrome, painted light and miniature racing scenery share a single vertex colour draw,
// plus two lightweight translucent overlays (+2 draws: additive overhead garage light beams & clear cubby glass).
function angelPit(g){
 const {box,put}=ctx,points=[],colors=[],indices=[],palette=new Map()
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
 for(const x of [18.06,16.52]){
  const profile=[[.31,.554],[.408,.590],[.444,.622],[.444,.676],[.406,.714],[.308,.766],[.256,.766],[.214,.751]]
  const shades=['#c8fff4',rose,'#23182c','#483246','#baa7b9','#2c2038',aqua]
  for(let j=0;j<profile.length-1;j++){
   const [r,y]=profile[j],[R,Y]=profile[j+1],a=ring(x,y,74,r),b=ring(x,Y,74,R)
   for(let i=0;i<16;i++){
    const c=j===4?chrome[i%8]:(j===2&&i%2===0?'#1f5866':shades[j])
    const t=j===4?frost:j===0?'#ff4fa0':j===5?aqua:j===2?(i%2===0?aqua:'#64425c'):c
    quad(a[i],a[i+1],b[i+1],b[i],c,c,t,t)
   }
  }
  // Plinth deck reflections: dark outer contact shadow, vibrant pink ring, bright turquoise emitter core
  const sh=ring(x,.361,74,.52),q=ring(x,.363,74,.432),m=ring(x,.365,74,.34),k=ring(x,.367,74,.29),cIn=ring(x,.369,74,.19)
  strip(sh,q,'#4c1842','#4c1842','#9c1c5c','#9c1c5c')
  strip(q,m,'#b52061','#b52061','#ff74b6','#ff74b6')
  strip(m,k,'#ffe3f5','#ffe3f5','#b8fff4','#b8fff4')
  strip(k,cIn,'#8affef','#8affef',aqua,aqua)
  for(let i=0;i<16;i++)face([[x,.370,74],cIn[i],cIn[i+1]],'#e8fffc',aqua,aqua)
 }
 // Stepped canyon-berm display plinth: keeps the original south-facing Dirt Angel sign completely clear.
 const radial=(a,r,h)=>[17.3+r*cos(a),h,74+r*sin(a)]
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
  quad(radial(a,1.248,.349),radial(b,1.248,.349),radial(b,1.08,.350),radial(a,1.08,.350),'#ff78bc','#ff4e9c','#c92472','#d62c7d')
  if(i!==1&&i!==2&&!isSouth){
   const p=(u,h,r=1.278)=>radial(t+u,r,h)
   quad(p(-.108,.142,1.274),p(.108,.142,1.274),p(.108,.216,1.274),p(-.108,.216,1.274),'#1c1026')
   quad(p(-.095,.152,1.280),p(.095,.152,1.280),p(.095,.206,1.280),p(-.095,.206,1.280),gold,gold,lit,lit)
  }
 }
 // Recessed dark backing shield, brass corner rivets & prominent chrome-winged star emblem facing the camera
 const badge=(u,h,d)=>[17.3+(1.268+d)*.831-u*.556,.208+h,74+(1.268+d)*.556+u*.831]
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
 for(let i=0;i<10;i++)for(let j=0;j<14;j++){
  const x=15.2+i*.76,z=70.2+j*11.6/14,w=.752,d=11.6/14-.008
  const q=[[x,.085,z],[x+w,.085,z],[x+w,.085,z+d],[x,.085,z+d]]
  face(q,...q.map(([x,,z])=>tile(x,z)))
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
 // Fairing plates, cheek shrouds, vents, chrome wings, flowing scarf & leg armour follow the rider rig.
 const B=(x,y,z)=>[17.3+x,.5+y,74+z]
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
  for(let i=0;i<4;i++)yz(17.445,.97+.036*i,74+s*.15,s*.038,.014,'#6f6581',frost)
  for(let i=0;i<4;i++)xy(17.31,.956+.036*i,74+s*.181,.16,.014,'#8d6988',frost)
  for(let i=0;i<5;i++)beam(side(.23+i*.018,.51+i*.044,.118),side(.23+i*.018,.51+i*.044,.148),.031,i%2?'#d97a37':'#ffbc7c')
  beam(side(.42,1.076,.187),side(.4,1.056,.357),.012,STEEL)
  beam(side(.025,1.448,.196),side(.121,1.315,.236),.07,'#ff60a8')
  beam(side(.105,1.343,.231),side(.119,1.321,.234),.072,'#ffbad2')
  beam(side(.177,1.254,.25),side(.296,1.138,.273),.065,'#f03a85')
  beam(side(.262,1.176,.267),side(.28,1.156,.271),.067,'#a61c55')
  put('round',...side(.142,1.281,.254),.07,.077,.068,'#ff7eb8')
  put('round',...side(-.037,1.003,.249),.078,.092,.064,'#ff7eb8')
  beam(side(-.376,1.13,.13),side(-.068,1.015,.219),.095,'#f73b84')
  beam(side(-.081,.98,.22),side(-.19,.661,.223),.075,'#ce226b')
  for(let i=0;i<2;i++){
   const x=-.17+i*.029,y=.704+i*.078
   beam(side(x,y,.224),side(x+.009,y+.026,.224),.081,'#ff86b4')
   xy(17.3+x-.019,.5+y-.004,74+s*.308,.05,.04,frost)
   xy(17.3+x-.012,.5+y+.003,74+s*.309,.036,.026,plum)
  }
  // Tilted cheeks, freckles, metal antenna seats & brighter golden star tips
  for(let i=0;i<3;i++)put('stone',...side(.334-.014*i,1.695+.011*i,.095+i*.014),.009,.009,.009,'#ffc48b',0,0,0,true)
  put('round',...side(.240,1.998,.086),.032,.025,.028,STEEL)
  crest((u,h,d)=>side(.195+.55*d-.8*u,2.30+h,.18+s*(.8*d+.55*u)),.084,false,'#ffd85e')
 }
 // Flowing wind-swept aerodynamic racing scarf trailing from rider's collar with glowing turquoise edge stripe
 const collarPts=Array.from({length:11},(_,i)=>{const t=i*2*PI/10;return B(.05+.095*cos(t),1.585+.015*cos(t),.102*sin(t))})
 const collarTop=Array.from({length:11},(_,i)=>{const t=i*2*PI/10;return B(.06+.088*cos(t),1.645+.012*cos(t),.094*sin(t))})
 strip(collarPts,collarTop,'#c81f70','#ff489e',blush,rose)
 const scarfTail=(zOff,len,lift,wave)=>{
  let last
  for(let i=0;i<=8;i++){
   const u=i/8, x=-.02-len*u, y=1.60+lift*sin(u*PI*.85)+.05*sin(u*6.5+wave), z=zOff+.15*u+.045*sin(u*5.2+wave)
   const w=.058*(1-.35*u)
   const row=[B(x,y+w,z),B(x,y+w*.2,z+.018),B(x,y-w*.65,z+.012),B(x,y-w,z-.004)]
   if(last){
    quad(last[0],row[0],row[1],last[1],blush,frost,rose,rose)
    quad(last[1],row[1],row[2],last[2],rose,'#cf1e72','#9c1458',rose)
    quad(last[2],row[2],row[3],last[3],aqua,'#a2fff3',aqua,'#38d8c8')
   }
   last=row
  }
 }
 scarfTail(.09,.70,.13,0)      // primary camera-side billowing streamer
 scarfTail(-.06,.56,.05,1.8)   // secondary trailing streamer
 // Recessed dark nose bezel & bold glowing 5-point star headlight
 const hb=(u,h,d)=>B(1.116+d,.908+h,u)
 quad(hb(-.105,-.095,.002),hb(.105,-.095,.002),hb(.095,.095,.002),hb(-.095,.095,.002),plum,'#1d1028','#3a1b44',plum)
 crest((u,h,d)=>B(1.128+d,.908+h,u),.102,false,lit)
 const grin=[[.326,1.662,-.05],[.355,1.645,-.019],[.361,1.646,.021],[.338,1.677,.064]]
 strip(grin.map(([x,y,z])=>B(x,y,z)),grin.map(([x,y,z])=>B(x,y-.014,z)),'#572542',plum,'#8d3945',plum)
 face([B(.356,1.644,-.008),B(.362,1.645,.022),B(.344,1.67,.056),B(.361,1.639,.018)],frost)
 // Raked dash, a round boost gauge with tick marks, and the red launch button.
 put('post',...B(.367,1.167,0),.078,.045,.078,plum,0,0,.94)
 for(let i=0;i<9;i++){
  const t=.55+i*.63
  put('stone',...B(.344+.032*cos(t),1.184+.044*cos(t),.055*sin(t)),.008,.008,.008,i<4?aqua:i<7?gold:rose,0,0,0,true)
 }
 beam(B(.34,1.182,0),B(.356,1.214,.04),.006,rose,true)
 put('round',...B(.343,1.132,.178),.022,.022,.022,'#ff2d34',0,0,0,true)
 // The right enamel Dirt Angel logo stays on its official plane at x=15.662 (z=74.30..75.80, y=1.80..2.60) completely unobstructed.
 // Hide the occluded left repeat beneath a sweeping check, and frame the board with armored steel cornice & glowing amber vents.
 yz(15.659,.14,72.02,3.96,3.62,'#331b36','#160e1d')
 yz(15.669,.18,72.03,1.91,3.55,'#331b36','#160e1d')
 for(const [v,h] of [[.63,.236],[2.65,.18]]){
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
  for(const s of [-1,1]){
   shape('post',s*.226,.28,.014,.062,.048,.062,STEEL,0,0,PI/2)
   shape('post',s*.252,.28,.014,.032,.012,.032,plum,0,0,PI/2)
  }
  const wrap=[[-.239,.09],[-.166,.247],[-.076,.29],[0,.297],[.076,.29],[.166,.247],[.239,.09]]
  const arch=(v)=>wrap.map(([a,c],j)=>p(a,.371+v*(j===3?.57:1)-a*a*.75,c))
  strip(arch(.015),arch(-.014),frost,frost,lens,lens)
  strip(arch(-.014),arch(-.16),lens,lens,'#231934','#322543')
  strip(arch(-.16),arch(-.178),lens,frost,lens,lens)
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
  helmet(x,2.34,70.729,i,1.246)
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
 helmet(17.697,.844,71.076,5,1.085)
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
  return [18.85+(2.896+u)*a,3.376+.128*b+3.135*rise*rise+u*(.29-.34*b)+h,73.33+(2.491+u)*b]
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
 const makeMesh=(P,C,I,mat,name)=>{
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
  geo.setIndex(I)
  const m=new T.Mesh(geo,mat);m.name=name;g.add(m)
 }
 makeMesh(points,colors,indices,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),'R1 · Dirt Angel pit and raceway')
 if(gIdx.length)makeMesh(gPts,gCols,gIdx,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.22,depthWrite:false}),'R1 · Dirt Angel display glass')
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
 function stack(x,z,r,h){
  let last
  for(const [k,s,dx] of [[0,1,0],[.32,.78,-.08],[.4,.91,-.04],[.64,.49,.12],[.91,.32,.15],[1,.16,.23]]){
   const row=[-1,-.36,.5,1].map((p,i)=>[x+r*(dx+p*s),4.44+h*k+p*.08,z-[0,.16,.12,0][i]*s])
   if(last)for(let i=0;i<3;i++){
    const batten=k===.4
    quad(last[i],last[i+1],row[i+1],row[i],...(
     batten?['#883249','#772b47','#ce4c36','#eb6741']:
     [['#e55330','#ed6535','#ffb35d','#ffd18a'],['#a73547','#8c2742','#ef5536','#fc7b43'],['#592443','#89304c','#b73945','#a5354f']][i]))
   }
   last=row
  }
 }
 for(const [x,r,h] of [[23.9,.85,2.69],[25.1,.47,1.47],[27.4,1.1,2.36],[29,.54,1.57],[30.3,.7,2.75],[32.1,.48,1.3],[34.6,1.23,2.91],[36.8,.6,2.46],[38.6,1.25,3.18]])stack(x,81.46,r,h)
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
   if(i%7===0)beam([u,y,z],[u,4.71,80.62],.067,'#285565')
   last=row
  }
 }
 // Faceted arch soffits. The warm centre vertices are the pools below the work lights.
 const bays=[23.18,26.68,30.16,32.87,37.84,39.82]
 const workLight=(x,y,z,r)=>{
  put('flute',x,y,z,r,.16,r,'#443049')
  put('post',x,y-.075,z,r*1.04,.04,r*1.04,honey,true)
  put('post',x,y-.102,z,r*.83,.024,r*.83,lamp,true)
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
   quad([u,y,lip],[v,h,lip],[v,h,back],[u,y,back],'#10172e','#211931','#4b2446','#221631')
  }
  for(const s of [-1,1]){
   const u=x+s*(w/2-.12)
   quad([u,.08,lip],[u,3.13,lip],[u,3.13,back],[u,.08,back],'#161831','#214058','#251932','#151328')
  }
  workLight(x,4.38,80.25,.208)
 }
 for(const x of bays){
  box(x,2.39,80.64,.25,4.62,1.08,'#13516a')
  xy(x-.12,.1,80.088,.24,4.58,'#14283f','#38889a')
  box(x,.34,80.12,.305,.51,.27,'#142943')
  box(x,2.88,80.01,.208,.42,.17,'#542c39')
  xy(x-.063,2.74,79.916,.126,.28,honey,lamp)
  box(x,4.61,80.03,.22,.18,.38,blue)
  workLight(x,4.45,79.89,.164)
 }
 box(31.46,4.71,80.61,16.92,.09,1.21,'#28869a')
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
 // Draped checker pennants with a slight twist at the tips.
 for(const [a,b,h,n] of [[23.18,26.68,5.26,6],[30.16,32.87,4.51,5],[32.87,39.82,5.21,9]]){
  const P=t=>[a+(b-a)*t,h-.33*sin(t*PI),79.82+.15*sin(t*PI)]
  if(h>4.7)for(const t of [0,1])beam(P(t),[P(t)[0],4.7,80.13],.026,'#965034')
  for(let i=0;i<n;i++){
   const [x,y,z]=P((i+.5)/n),[u,v,w]=P((i+1)/n)
   beam(P(i/n),[u,v,w],.014,'#d88e60')
   const flag=(j,k)=>[x+.142*j*(1-k*.3)+.025*k,y-k*.162+j*(v-y)*.47,z-.038*k-.022*(j===0)]
   for(let j=-1;j<1;j++)for(let k=0;k<3;k++)
    quad(flag(j,k),flag(j+1,k),flag(j+1,k+1),flag(j,k+1),(i+j+k)%2?'#211828':'#fff0cf')
  }
 }
 // Turquoise duct suspended from two track outriggers. Broken gold lights on its underside.
 const rotor=(a,r,y)=>[28.63+r*cos(a),y,77.45+r*sin(a)]
 for(const s of [-1,1])beam([28.63+1.05*s,4.73,77.45],[28.63+2.64*s,5.6,79.3],.11,'#19404f')
 const cross=[[1.53,4.97],[1.61,4.73],[1.5,4.56],[1.26,4.5],[1.23,4.49],[1.06,4.49],[.98,4.56],[.98,4.86]]
 for(let i=0;i<32;i++){
  const a=i*PI/16,b=a+PI/16
  const bands=['#38cccf',i%8===0?'#ee7832':'#137b8d','#13344a','#d26c28',i%8<5?'#ffdf77':'#341e33','#b3532d','#533455']
  for(let j=0;j<cross.length-1;j++){
   const p=cross[j],q=cross[j+1],c=bands[j],d=ink(c).clone().multiplyScalar(j===4?1.15:.56+.25*cos(a))
   quad(rotor(a,...p),rotor(b,...p),rotor(b,...q),rotor(a,...q),c,c,d,d)
  }
  if(i%4===0)quad(rotor(a,.21,4.59),rotor(a+.43,.21,4.61),rotor(a+.82,.995,4.81),rotor(a+.4,.995,4.62),'#773f39','#2f2030','#262137','#a96645')
 }
 put('flute',28.63,4.64,77.45,.33,.26,.33,'#d17437',PI)
 put('post',28.63,4.51,77.45,.172,.04,.172,shade)
 // Fired tile with directional canopy shade and warm spill from the garage doors.
 const floorColor=(x,z)=>{
  const light=Math.max(0,Math.min(1,.57+.65*sin(x*1.24+z*1.85)+.28*cos(z*3.3)))
  const sun=ink('#733447').clone().lerp(ink('#fa8052'),light)
  for(const [u,v,r] of [[25.1,78.3,1.6],[28.37,78.3,1.72],[31.5,76.2,1.22],[31.5,78.4,1.5],[35.55,78.3,1.8]]){
   const d=Math.hypot((x-u)/r,(z-v)/1.42)
   sun.lerp(ink('#331e3d'),Math.max(0,Math.min(1,1.7-d)))
  }
  return sun
 }
 ground(23.2,70.2,16.6,11.6,.082,'#632f42','#41203a')
 for(let j=0;j<10;j++)for(let i=0;i<14;i++){
  const x=23.2+i*16.6/14,z=70.2+j*1.16,w=16.6/14-.016,d=1.144
  const corners=[[x,.085,z],[x+w,.085,z],[x+w,.085,z+d],[x,.085,z+d]]
  face(corners,...corners.map(([u,,v])=>floorColor(u,v)))
  ground(x,z,w,.014,.087,floorColor(x,z).multiplyScalar(1.55))
 }
 for(const x of [25.73,31.12,35.85]){
  ground(x,75.44,.76,.29,.09,'#352033','#f5a672')
  ground(x+.025,75.46,.71,.25,.092,'#2c192f')
  for(let i=1;i<9;i++)ground(x+.08*i,75.47,.03,.23,.094,'#673744','#c17968')
 }
 for(const r of [4.72,5.06])for(let i=0;i<14;i++){
  const p=(j,d)=>[23.25+(r+d)*sin(.108*j),.09,70.24+(r+d)*cos(.108*j)]
  quad(p(i,0),p(i+1,0),p(i+1,.142),p(i,.142),'#ecaa7e','#f5bd91','#ffd69c','#f4ba87')
 }
 pitStation(face,xy)
 turboPuff(g,face)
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
 const teal='#1a7488',navy='#14253f',orange='#ff8025'
 box(31.5,.756,77.68,.797,1.086,3.897,navy)
 box(31.5,1.292,77.68,.896,.083,3.996,orange)
 box(31.5,.259,77.68,.884,.093,3.996,orange)
 for(const z of [75.744,79.61])for(const x of [31.115,31.885]){
  put('post',x,.768,z,.064,1.112,.064,orange)
  put('post',x,.192,z,.074,.193,.074,'#554456')
  put('round',x,1.285,z,.078,.076,.078,orange)
 }
 for(let i=0;i<3;i++){
  const y=.333+i*.299
  xy(31.18,y,75.716,.64,.278,'#13445e','#358c97')
  xy(31.2,y+.253,75.712,.6,.019,'#69bcbd')
  box(31.5,y+.152,75.706,.325,.088,.039,'#17203a')
  xy(31.35,y+.153,75.683,.3,.055,'#b06f64','#ffe6b3')
  for(const z of [76.22,77.055,79.08]){
   box(31.097,y+.134,z,.043,.263,.777,teal)
   box(31.074,y+.17,z,.045,.074,.416,'#35253c')
   box(31.06,y+.196,z,.02,.045,.396,'#ffcf93')
  }
 }
 // A graduated row of spanners on the long side of the tool chest.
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
 const joint=[31.292,1.865,79.47],head=[31.29,2.027,79.117]
 beam([31.292,1.37,79.38],joint,.036,orange)
 beam(joint,head,.038,orange)
 put('round',...joint,.078,.078,.078,navy)
 put('flute',...head,.151,.15,.151,teal)
 put('post',head[0],head[1]-.08,head[2],.129,.019,.129,'#fff59e',0,0,0,true)
 // A little three-eyed pit attendant, peeking over the near edge.
 const {K,M,W}=rig(31.572,1.371,76.114,-.51)
 for(let i=-4;i<=4;i++){
  const a=i*.415, x=sin(a),y=cos(a)
  const petal=(r,s,d)=>W(r*x+s*y,.317+r*y-s*x,d)
  const outer=petal(.405,0,.071), inner=petal(.156,0,.053)
  for(const s of [-1,1])face([inner,petal(.271,s*.081,.063),petal(.367,s*.055,.058),outer],
   '#ffbe54',s>0?'#ed559a':'#993b94',s>0?'#ff9ac7':'#eb77be','#ffc4c9')
 }
 K('round',0,.116,0,.179,.155,.128,orange)
 K('round',0,.346,0,.25,.206,.177,'#67e298')
 for(const s of [-1,1]){
  M([s*.101,.49,.008],[s*.14,.669,0],.015,'#33ad95')
  K('round',s*.14,.672,0,.054,.054,.054,'#ffcc4a',true)
  K('round',s*.183,.051,-.16,.088,.06,.082,'#79ec90')
  K('round',s*.152,.276,-.131,.04,.017,.013,'#ff946c',true)
 }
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
 const top=slab(f,-.43,0,2.9,1.5,.28,'#2d1f2a','#ffd9a0','#ff7a3a')
 const B=rig(28.8,top,78.3,-.125,1), {K,M,W}=B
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
 K('round',.76,.56,0,.174,.226,.337,OR)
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
  K('post',.907,.576,sx*.174,.098,.057,.098,GUN,false,0,0,PI/2)
  K('post',.94,.576,sx*.174,.075,.022,.075,'#fff4be',true,0,0,PI/2)
 }
 K('box',.855,.436,0,.132,.081,.664,'#923429')
 // the turbo: a silver snail housing, red fan face on both sides, a red collar, then the swirled cream exhaust cone
 K('post',-.7,.928,0,.271,.56,.271,STEEL,false,PI/2)
 for(const sx of [-1,1]){
  K('post',-.7,.928,sx*.305,.276,.068,.276,'#e76622',false,PI/2)
  K('post',-.7,.928,sx*.344,.223,.032,.223,'#691633',false,PI/2)
  const fan=(a,r,d)=>W(-.7+r*cos(a),.928+r*sin(a),sx*d)
  for(let i=0;i<10;i++){
   const a=i*PI/5
   face([fan(a,.035,.398),fan(a+.143,.218,.364),fan(a+.388,.218,.365)],'#ffc770','#e12e18','#ff7450')
  }
  K('round',-.7,.928,sx*.393,.067,.067,.052,STEEL)
 }
 K('post',-.99,.93,0,.177,.193,.177,RED,false,0,0,PI/2)
 for(let i=0;i<6;i++){
  const r=.229-i*.034
  K('round',-1.127-i*.121,.93+.018*sin(i*2),.02*cos(i*2),.135-i*.013,r,r,i%2?CREAM:'#ffdfad',false,i*.7,0,-.28)
 }
 K('stone',-1.79,.932,0,.048,.042,.042,CREAM)
 // header: a red burst board behind the toy with flames, facing the aisle
 const bd=rig(28.37,0,80.5,0,1)
 bd.K('box',0,2.01,0,3.14,3.774,.1,'#88122c');bd.K('box',0,2.01,-.06,3.0,3.62,.03,'#c4151c')
 bd.PL(g,'turbopuff',1024,520,logoTurboPuff,0,2.602,-.12,2.95,1.77,-PI/2)
 for(const s of [-1,1]){
  bd.K('box',s*1.511,2.891,-.089,.021,1.818,.018,'#ff6141',true)
  f.K('box',-.43+s*1.306,.18,-.76,.059,.146,.018,'#ffad32',true)
 }
 bd.K('box',0,3.832,-.076,2.929,.025,.035,'#ff8057',true)
 for(let i=0;i<6;i++){bd.K('tri',-1.3+i*.12,.58+i*.07,-.088,.34,.82-i*.09,.03,i%2?'#ffc23a':'#ff8a1c',false,0,0,PI/2.4)}
 for(const sx of [-1,1])bd.K('post',sx*1.55,.9,-.2,.07,1.8,.07,'#2d1f2a')
 ctx.sign('Turbo Puff  ·  Pitlane',28.37,.184,77.47,2.4,.18,'#2d1f2a',0,'#ffd9a0')
}

// ===== R2 · Radbug articulated rock crawler (Vehicles #6) ===============================================================================
// Tall high-clearance articulated crawler: stepped basalt terrace supporting all 4 treaded portal pods cleanly, huge belly ground clearance,
// high upright operator seat inside a tall expedition roll cage, and tall upright steering column + twin articulated control levers.
function radbug(g){
 const BL='#2349e8', LIME='#b8ff2a', OR='#ff8a1c', RED='#e8212a'
 const CX=35.55, CZ=78.30, YAW=-1.15, TOP=.48
 // Grounded stepped canyon-rock terrace aligned to the crawler footprint (exact top at y = TOP = 0.48),
 // with a recessed 0.52 m child climb-on stair notch carved strictly inside the SW (-lz) flank (zero aisle protrusion!).
 const G=rig(CX,0,CZ,YAW,1)
 // Bottom tier (y = 0..0.28), notched at lx in [-0.26, +0.26], lz in [-0.91, -0.66] for the 0.18 m lower climb-on step
 G.K('box',0,.14,.125,2.30,.28,1.57,'#47415b')
 for(const sx of [-1,1])G.K('box',sx*.705,.14,-.785,.89,.28,.25,'#47415b')
 // Middle tier (y = 0.27..0.41), notched at lx in [-0.26, +0.26], lz in [-0.86, -0.46] for the 2-riser climb-on landing
 G.K('box',0,.34,.20,2.18,.14,1.32,'#5d5573')
 for(const sx of [-1,1])G.K('box',sx*.675,.34,-.66,.83,.14,.40,'#5d5573')
 // Top tier (y = 0.38..0.48, exact top = 0.48), notched cleanly between front & rear tyres so all 4 pods sit dead-flush
 G.K('box',0,.43,.175,2.08,.10,1.27,'#4f4864')
 for(const sx of [-1,1])G.K('box',sx*.65,.43,-.635,.78,.10,.35,'#4f4864')
 const boulders=[
  [-1.02,.18,.68,.42,.22,.36,'#6d6580'],[1.00,.18,-.64,.40,.22,.34,'#7a7290'],
  [-1.00,.16,-.68,.38,.20,.34,'#5f5873'],[1.02,.16,.66,.40,.20,.36,'#58516c'],
  [0,.15,.92,.56,.18,.22,'#5d5573']                                          // SW mid-side boulder replaced by recessed climb-on step
 ]
 for(const [x,y,z,rx,ry,rz,c] of boulders)G.K('stone',x,y,z,rx,ry,rz,c)
 // Recessed 2-riser child climb-on step & grab-rail landing (SW -lz flank, strictly inside lz >= -0.91 terrace edge):
 // Step 1: h = 0.18 m (w = 0.52 m, d = 0.25 m); Step 2: h = 0.34 m (+0.16 m riser, d = 0.24 m) -> +0.14 m onto 0.48 m terrace deck
 G.K('box',0,.09,-.785,.52,.18,.25,'#252332')                                 // step 1 dark basalt-steel riser block
 G.K('box',0,.183,-.785,.50,.012,.23,'#171620')                               // step 1 non-slip rubber tread
 G.K('box',0,.186,-.90,.52,.018,.026,LIME)                                    // step 1 bright lime bullnose front edge
 G.K('box',0,.164,-.906,.48,.014,.012,LIME,true)                              // step 1 lit under-nosing guide strip
 for(let i=0;i<3;i++)G.K('box',0,.190,-.855+i*.065,.44,.008,.022,i===1?OR:LIME) // step 1 high-contrast non-slip grip stripes
 G.K('box',0,.17,-.57,.52,.34,.22,'#252332')                                  // step 2 riser block
 G.K('box',0,.343,-.57,.50,.012,.22,'#171620')                                // step 2 non-slip rubber tread
 G.K('box',0,.346,-.67,.52,.018,.026,LIME)                                    // step 2 bright lime bullnose front edge
 G.K('box',0,.324,-.676,.48,.014,.012,LIME,true)                              // step 2 lit under-nosing guide strip
 for(let i=0;i<3;i++)G.K('box',0,.350,-.625+i*.055,.44,.008,.022,i===1?OR:LIME) // step 2 high-contrast non-slip grip stripes
 G.K('box',0,.485,-.42,.48,.012,.14,'#171620');G.K('box',0,.488,-.46,.50,.016,.024,LIME) // top deck landing threshold pad
 // Low child-height twin grab-rail handhold loops flanking the step cheeks (y = 0.76..0.90 m, strictly inside lz >= -0.88)
 for(const sx of [-1,1]){
  G.K('post',sx*.25,.20,-.84,.045,.04,.045,GUN)
  G.K('post',sx*.25,.49,-.48,.045,.04,.045,GUN)
  G.TU([[sx*.25,.18,-.84],[sx*.25,.72,-.84],[sx*.25,.77,-.78],[sx*.25,.89,-.54],[sx*.25,.88,-.48],[sx*.25,.48,-.48]],.022,LIME,false,true)
  G.M([sx*.25,.44,-.84],[sx*.25,.58,-.48],.014,GUN)                           // mid-height stiffening rail
  G.M([sx*.25,.79,-.74],[sx*.25,.87,-.58],.028,OR)                            // tactile high-vis orange child grip sleeve
 }
 // Crawler rig anchored squarely on top of the rock terrace (y_local = 0 => y_world = 0.48).
 const B=rig(CX,TOP,CZ,YAW,1), {K,M}=B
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
 for(const [rx,rz,sw,sh,sd] of [[-.32,0,.38,.10,.30],[.02,.06,.44,.11,.34],[.36,-.02,.36,.09,.28]]){
  K('stone',rx,sh*.52,rz,sw*.55,sh*.65,sd*.55,'#433d57')
 }
 // 8 angled faceted wedge wheel-chock pockets (fore & aft of every tyre, hugging R = 0.38 tread cleanly without clipping)
 const chock=(lx,lz,dir)=>{
  const cx=lx+dir*.28, ry=dir>0?0:PI
  K('saw',cx,.012,lz,.20,.19,.36,GUN,false,0,ry,0)                            // rugged faceted steel wedge chock
  K('saw',cx+dir*.012,.024,lz,.16,.15,.375,'#3f4354',false,0,ry,0)            // faceted cheek reinforcement rib
  K('box',cx+dir*.096,.106,lz,.024,.15,.30,OR)                                // high-vis hazard-orange outer vertical chock face
  K('box',cx+dir*.108,.106,lz,.012,.05,.24,LIME)                              // bright lime alignment stripe
  for(const dz of [-.185,.185])K('box',cx+dir*.04,.065,lz+dz,.11,.10,.028,STEEL) // bolted lateral tyre clamp gussets
 }
 // 4 rugged treaded/articulated portal pods: outer tread radius = 0.35 + 0.03 = 0.38, center y = 0.38 => bottom flush at y = 0.00!
 const pod=(lx,lz)=>{
  const s=Math.sign(lz)
  chock(lx,lz,1);chock(lx,lz,-1)
  K('post',lx,.38,lz,.35,.30,.35,'#1b1a20',false,PI/2)
  for(let i=0;i<12;i++){
   const t=i*PI/6
   K('box',lx+cos(t)*.35,.38+sin(t)*.35,lz,.06,.11,.32,'#2a2832',false,0,0,t)
  }
  K('post',lx,.38,lz+s*.155,.22,.03,.22,STEEL,false,PI/2)
  K('post',lx,.38,lz+s*.17,.16,.035,.16,OR,false,PI/2)
  K('seed',lx,.38,lz+s*.19,.065,.065,.065,GUN)
  // inboard articulated portal gearbox housing & armored lime rock-deflector brow
  K('box',lx,.46,lz-s*.19,.18,.24,.12,GUN)
  K('seed',lx,.55,lz-s*.19,.06,.06,.06,OR)
  M([lx,.52,lz-s*.15],[lx,.74,lz-s*.04],.024,GUN)
  K('box',lx,.76,lz,.42,.04,.24,LIME,false,0,0,lx>0?-.18:.18)
 }
 for(const [lx,lz] of [[.66,.56],[.66,-.56],[-.66,.56],[-.66,-.56]])pod(lx,lz)
 // High ground-clearance articulated chassis (belly at y = 0.84 => 0.46 m visible daylight clearance above the rock deck!)
 K('box',.42,.88,0,.64,.12,.48,GUN)
 K('box',-.42,.90,0,.66,.12,.48,GUN)
 K('box',.44,.80,0,.44,.04,.38,'#4f5466')                                    // front armored belly skid plate
 K('post',0,.88,0,.17,.26,.17,OR,false,0,0,PI/2)                             // central articulated chassis oscillation joint
 for(const sx of [-1,1])K('post',sx*.14,.88,0,.19,.05,.19,GUN,false,0,0,PI/2)
 // Articulated long-travel trailing arms + wishbones + tall red coilover shocks up to high shock towers
 for(const sx of [-1,1])for(const lx of [.66,-.66]){
  const px=lx>0?.18:-.18, tx=lx>0?.52:-.52
  // lower articulated trailing arm & upper control link
  M([px,.82,sx*.16],[lx,.46,sx*.37],.032,GUN)
  M([tx,.92,sx*.22],[lx,.56,sx*.37],.024,'#4f5466')
  K('seed',px,.82,sx*.16,.05,.05,.05,OR)
  // tall shock tower + angled coilover damper with bright red coil rings
  K('box',tx,1.06,sx*.26,.12,.22,.08,GUN);K('box',tx,1.18,sx*.26,.14,.035,.10,LIME)
  M([tx,1.15,sx*.28],[lx,.56,sx*.40],.022,STEEL)
  for(let i=0;i<6;i++){
   const t=.16+i*.13
   K('post',tx+(lx-tx)*t,1.15+(.56-1.15)*t,sx*(.28+.12*t),.062,.028,.062,RED,false,0,0,0)
  }
 }
 // Sculpted royal-blue crawler hood, lime brush guard, headlights, and rear power pack
 K('box',.58,1.06,0,.50,.24,.46,BL,false,0,0,-.12)
 K('box',.86,.98,0,.14,.20,.64,LIME);K('box',.92,.98,0,.08,.10,.48,INK)
 for(const sx of [-1,1]){
  K('box',.56,1.04,sx*.245,.38,.12,.03,LIME)
  K('seed',.88,1.08,sx*.20,.055,.055,.055,'#fff7c0',true)
 }
 K('round',-.56,1.14,0,.34,.22,.28,BL)
 K('box',-.82,1.02,0,.12,.20,.50,OR)
 // High cockpit floor & elevated upright operator bucket seat (seat y_local = 1.08 => y_world = 1.56 m!)
 K('box',-.04,.96,0,.78,.06,.50,'#1b1924')
 K('box',-.14,1.08,0,.36,.10,.38,'#181620')                                  // upright seat base
 K('box',-.30,1.35,0,.10,.48,.38,'#181620',false,0,0,.10)                    // tall upright operator backrest
 K('box',-.33,1.35,0,.04,.44,.32,BL,false,0,0,.10)                           // royal-blue seat shell back
 K('box',-.33,1.62,0,.09,.12,.24,LIME,false,0,0,.10)                         // high-contrast lime headrest
 for(const sx of [-1,1])K('box',-.24,1.34,sx*.19,.14,.38,.05,'#252332',false,0,0,.10) // upright side bolsters
 // Tall upright steering column + off-road steering ring + twin upright articulated crawler control levers!
 K('box',.38,1.22,0,.18,.24,.44,'#1b1924')                                   // elevated dash bulkhead
 K('box',.30,1.28,0,.03,.12,.26,'#2fd8f2',true,0,0,.25)                      // lit crawler telemetry display
 M([.38,1.18,0],[.22,1.50,0],.034,STEEL)                                     // tall upright steering column (y_world ~ 1.98 m!)
 K('band',.20,1.52,0,.14,.14,.25,INK,false,0,PI/2,.35)                       // steering wheel rim
 K('post',.20,1.52,0,.05,.04,.05,LIME,false,0,0,PI/2+.35)                    // steering hub
 M([.20,1.52,-.13],[.20,1.52,.13],.016,STEEL)
 // Twin tall upright hydraulic control levers flanking the operator cockpit (y_world ~ 1.99 m!)
 for(const sx of [-1,1]){
  K('post',.10,1.06,sx*.21,.05,.08,.05,GUN)
  M([.10,1.08,sx*.21],[.05,1.48,sx*.21],.02,STEEL)
  K('post',.05,1.51,sx*.21,.036,.10,.036,OR)
  K('seed',.05,1.57,sx*.21,.034,.034,.034,LIME)
 }
 // Tall angular expedition roll cage (top y_local = 1.88 => y_world = 2.36 m, safely below RADBUG sign sightline!)
 for(const sx of [-1,1]){
  M([.44,1.12,sx*.23],[.28,1.84,sx*.22],.032,GUN)                            // A-pillar
  M([-.36,1.06,sx*.25],[-.36,1.84,sx*.22],.032,GUN)                          // tall upright B-pillar
  M([-.36,1.84,sx*.22],[-.70,1.16,sx*.22],.028,GUN)                          // rear C-stay
  M([.28,1.84,sx*.22],[-.36,1.84,sx*.22],.032,GUN)                           // top roof rail
  M([.44,1.12,sx*.23],[-.36,1.06,sx*.25],.024,LIME)                          // side sill rail
 }
 M([.28,1.84,-.22],[.28,1.84,.22],.03,GUN);M([-.36,1.84,-.22],[-.36,1.84,.22],.03,GUN)
 K('box',-.04,1.88,0,.72,.05,.48,LIME)                                       // lime expedition roof rack
 K('box',.30,1.91,0,.07,.06,.38,GUN)                                         // roof light bar
 for(const lz of [-.15,0,.15]){
  K('post',.344,1.928,lz,.069,.079,.069,'#ca621c',false,0,0,PI/2)
  K('round',.383,1.928,lz,.026,.052,.052,'#ffcc43',true)
  K('stone',.397,1.949,lz,.016,.018,.022,'#fff7c0',true)
 }
 // The remote: its own tray in front, seated flush at y = 0 and tilted toward the guest
 const R=rig(34.4,0,76.0,-.45,1.35), RK=R.K
 RK('box',0,.03,0,.82,.06,.62,'#223fcf')
 RK('round',0,.14,0,.36,.07,.26,'#17151f');RK('round',0,.18,0,.2,.04,.18,'#2349e8')
 for(const sx of [-1,1]){
  RK('post',.1,.23,sx*.15,.075,.03,.075,OR);RK('post',.1,.265,sx*.15,.045,.03,.045,'#17151f')
  RK('box',-.22,.18,sx*.2,.06,.04,.2,LIME,false,sx*.5)
 }
 RK('box',.2,.22,0,.04,.04,.18,LIME)
 // header board: the rainbow RADBUG on a black bar, at the back wall of the stage
 const bd=rig(35.5,0,80.9,0,1)
 bd.K('box',0,2.9,0,3.8,.2,.1,'#171720')
 bd.PL(g,'radbug',1024,300,logoRadbug,0,3.55,-.08,3.5,1.0,-PI/2)             // stays cleanly above crawler roof (2.40 m) even from cart eye
 bd.K('box',0,3.55,0,3.6,1.1,.08,'#171720')
 bd.K('box',0,2.1,0,3.6,4.2,.06,'#101018')
 for(const sx of [-1,1])for(let i=0;i<5;i++)bd.K('post',sx*1.75,1.5-i*.4+.4,-.1,.2,.14,.2,'#1b1a20',false,PI/2)
 // grounded front name plate
 const sg=rig(35.55,0,76.62,0,1)
 sg.K('box',0,.196,.04,2.84,.24,.06,'#171720')
 ctx.sign('Radbug  ·  Remote stunt buggy',35.55,.20,76.60,2.75,.2,'#171720',0,'#b8ff2a')
}

// ===== R2 · Turbo Shift (Vehicles #27-28, rework of Turbo Fern) =========================================================================
// Kid-ergonomic hover trike: compact stubby delta stance (1 front steering pad + 2 wide rear stability pads), low hover clearance,
// wide bouncy padded bumper ring bolted to the deck, low wide bucket seat with curved backrest & child grab bar, and low swept steering yoke.
function turboShift(g){
 const LIME='#d9ff2e', CY='#2fd8f2', PK='#ff3fa4', GR='#2fbe5a', PADGR='#46d76e'
 const f=rig(25.1,0,78.3,0,1)
 const top=drum(f,1.18,.24,'#1a1522','#34283f','#d9ff2e')                    // top = 0.28
 // Three-quarter front facing ESE into the aisle so side profile + wide delta stance read clearly
 const B=rig(25.1,top,78.3,-.28,1), {K,M,TU}=B
 // 1 front steering hover pad + 2 wide-set rear stability pads at low kid-safe hover height (pad bottom ~0.07 m above plinth)
 hoverPad(B,.44,0,.16,PK,CY,.62)
 K('post',.44,.012,0,.28,.012,.28,CY,true);K('band',.44,.014,0,.35,.35,.18,CY,true,PI/2)
 for(const sx of [-1,1]){
  hoverPad(B,-.36,sx*.46,.16,PK,CY,.68)
  K('post',-.36,.012,sx*.46,.31,.012,.31,CY,true);K('band',-.36,.014,sx*.46,.38,.38,.18,CY,true,PI/2)
  // sturdy suspension links connecting every hover pad solidly into the low delta chassis
  M([.44,.22,sx*.07],[.34,.42,sx*.07],.028,GUN)
  M([-.36,.22,sx*.46],[-.20,.28,sx*.16],.034,GUN)
  M([-.36,.22,sx*.46],[-.44,.28,sx*.18],.028,GUN)
  // wide rear pod fenders & low step-in kid floorboards
  K('round',-.36,.35,sx*.46,.28,.085,.25,LIME)
  K('box',-.36,.39,sx*.46,.32,.022,.08,CY)
  K('box',.06,.26,sx*.28,.46,.045,.20,'#252134')                             // wide kid footwell
  for(let i=0;i<3;i++)K('box',-.06+i*.12,.288,sx*.28,.04,.014,.15,LIME)
 }
 // Compact stubby delta chassis pan & rounded kid-friendly nose cowl
 K('box',-.02,.27,0,.86,.08,.42,'#221e30')
 K('round',.36,.39,0,.34,.14,.28,LIME)
 K('round',.54,.36,0,.20,.10,.22,CY)
 K('seed',.66,.39,.12,.052,.052,.052,'#fffbd0',true);K('seed',.66,.39,-.12,.052,.052,.052,'#fffbd0',true)
 for(const sx of [-1,1])K('box',.04,.32,sx*.22,.64,.06,.03,PK,true)
 // Wide protective padded bumper ring (delta-egg loop) bolted to the chassis by 6 radial struts
 const ring=[]
 for(let i=0;i<=24;i++){
  const t=i*2*PI/24, cx=cos(t), sz=sin(t)
  const w=cx<0?.70:.48+(1-cx)*.20
  ring.push([cx*.74-.02,.22,sz*w])
 }
 TU(ring,.078,PADGR,false,true)
 for(const [bx,bz,ix,iz] of [[.70,0,.46,0],[-.72,0,-.42,0],[.36,.52,.22,.22],[.36,-.52,.22,-.22],[-.36,.68,-.36,.44],[-.36,-.68,-.36,-.44]]){
  M([ix,.25,iz],[bx,.22,bz],.026,GUN)
 }
 for(const [bx,bz] of [[.66,.26],[.66,-.26],[-.32,.69],[-.32,-.69],[-.68,.32],[-.68,-.32]]){
  K('seed',bx,.22,bz,.092,.088,.092,PK)                                      // soft padded corner bumper cushions
 }
 // Low, wide, kid-ergonomic bucket seat (y_local = 0.37 => y_world = 0.65 m) with curved backrest & wrap-around grab bar
 K('round',-.18,.37,0,.26,.08,.26,CY)                                        // wide comfortable bucket cushion
 for(const sx of [-1,1])K('round',-.20,.44,sx*.23,.22,.075,.065,LIME)        // hugging side hip bolsters
 K('box',-.42,.57,0,.08,.34,.44,CY,false,0,0,.24)                            // contoured reclined kid backrest
 K('box',-.38,.57,0,.05,.25,.32,LIME,false,0,0,.24)                          // soft inner backrest pad
 K('round',-.47,.73,0,.085,.065,.22,PADGR)                                   // padded headrest bolster
 // Wrap-around safety/parent grab bar behind and around the backrest
 TU([[-.28,.46,-.26],[-.45,.76,-.24],[-.51,.84,0],[-.45,.76,.24],[-.28,.46,.26]],.028,PK,false,true)
 for(const sx of [-1,1])M([-.49,.82,sx*.14],[-.50,.32,sx*.18],.022,GUN)
 // Compact signature green infinity ribbon crest mounted neatly above the grab bar (top y_world ~ 1.33 m)
 // Turn the crest halfway toward the aisle so the two lobes separate at cart height.
 const lem=[];for(let i=0;i<=24;i++){const t=i*PI/12;lem.push([-.53+.19*cos(t),.98+sin(2*t)*.104,cos(t)*.153])}
 TU(lem,.028,GR,false,true)
 M([-.51,.84,0],[-.53,.94,0],.022,GUN)
 // Lower swept-back handlebar / steering yoke at child reach (y_local = 0.68 => y_world = 0.96 m!)
 M([.36,.39,0],[.24,.67,0],.036,GUN)
 K('round',.27,.68,0,.085,.048,.13,'#1a1726');K('box',.24,.71,0,.03,.02,.10,LIME,true)
 TU([[.08,.70,-.32],[.18,.70,-.21],[.24,.67,0],[.18,.70,.21],[.08,.70,.32]],.026,GUN,false,true)
 for(const sx of [-1,1]){
  K('round',.07,.70,sx*.33,.075,.046,.046,PK,false,0,sx*.5,0)                // chunky soft child grips
  K('seed',.02,.70,sx*.37,.04,.04,.04,LIME)
  // compact swept tail fins & short lit speed streaks (staying cleanly inside the r = 1.18 plinth)
  K('box',-.64,.42,sx*.28,.34,.035,.12,sx>0?CY:LIME,false,0,sx*-.32,sx*.10)
  K('box',-.84,.36,sx*.16,.36,.028,.045,PK,true)
 }
 for(let i=0;i<3;i++)K('box',-.92,.32+i*.08,(i-1)*.20,.30,.026,.04,i%2?CY:PK,true)
 // header: black board with the logo, the speed badge above it
 const bd=rig(25.1,0,80.4,0,1)
 bd.K('box',0,2.2,0,2.9,1.2,.08,'#08070c')
 for(const sx of [-1,1])bd.K('post',sx*1.35,1.1,0,.06,2.2,.06,GUN)
 bd.PL(g,'turboshift',1024,380,logoTurboShift,0,2.2,-.05,2.8,1.04,-PI/2)
 // the speed badge (#27): round, lime-ringed, three magenta chevrons
 const bg=rig(25.1,0,80.3,0,1)
 const BY=3.45
 bg.K('post',0,BY,0,.62,.06,.62,'#08070c',false,PI/2);bg.K('post',0,BY,-.02,.68,.04,.68,LIME,false,PI/2)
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
 const ST=rig(25.1,0,78.3,-38*PI/180,1)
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
// Round demo stage (x=33, z=63.4): Arc Forge & Zoomkin lifted on slim tapered takeoff risers cleanly left/right of the front Chrome Fang plate,
// panoramic 3-panel brand marquee above them so all 3 logos face the viewer cleanly without clipping or z-fighting, and Cloud Racers soaring on top.
function hoverGear(g){
 const CX=33.0, CZ=63.4, GL='#46d6ff'
 const f=rig(CX,0,CZ,0,1)
 const top=drum(f,2.3,.32,'#26233b','#3a3560',GL)                           // top = 0.36 (matches Chrome Fang legs at z=61.35)
 const B=rig(CX,top,CZ,0,1), {K,M}=B
 // Central totem shifted 0.44 m north of stage center so the 3-panel marquee sits cleanly in front of the mast
 const TZ=.44
 K('post',0,.06,TZ,.34,.12,.34,'#2b2742')
 K('band',0,.02,TZ,.44,.44,.22,GL,true,PI/2)
 K('post',0,1.72,TZ,.11,3.44,.11,'#2b2742')                                  // terminates cleanly inside the cloud at y = 3.44
 for(let i=0;i<4;i++)K('post',0,.55+i*.55,TZ,.155,.04,.155,GL,true)
 // Panoramic 3-panel marquee header at y_local = 2.60 (y_world = 2.96 m, clear above Zoomkin bars & Arc Forge even from cart eye!)
 const marquee=(key,fn,lx,ly,lz,w,h,yaw)=>{
  // yaw = 0 faces due South (f = -PI/2); +yaw tilts inward from left, -yaw tilts inward from right
  const nx=sin(yaw), nz=-cos(yaw)
  // dark backing plate offset 3.2 cm behind the canvas plane so there is zero z-fighting
  K('box',lx-nx*.032,ly,lz-nz*.032,w+.08,h+.08,.04,'#15131c',false,0,yaw,0)
  K('box',lx-nx*.032,ly+h/2+.048,lz-nz*.032,w+.10,.024,.05,GL,true,0,yaw,0)
  K('box',lx-nx*.032,ly-h/2-.048,lz-nz*.032,w+.10,.024,.05,GL,true,0,yaw,0)
  B.PL(g,key,1024,420,fn,lx,ly,lz,w,h,-PI/2+yaw)
 }
 marquee('arcforge',logoArcForge,-1.16,2.60,.08,1.06,.44,.26)
 marquee('cloudracers',logoCloudRacers,0,2.66,.27,1.12,.46,0)
 marquee('zoomkin',logoZoomkin,1.16,2.60,.08,1.06,.44,-.26)
 // Sleek steel support arms tying all 3 marquee panels cleanly into the totem mast from behind
 M([0,2.66,TZ],[0,2.66,.31],.04,STEEL)
 for(const sx of [-1,1]){
  M([0,2.60,TZ],[sx*1.12,2.60,.15],.03,STEEL)
  M([0,2.24,TZ],[sx*.80,2.58,.25],.022,'#2b2742')
 }
 // Cloud Racers (#23): fluffy cloud atop the mast, red orbit ring braced to the cloud, 3 symmetric swept-wing jets on flight pylons
 const CY=3.50
 for(const [x,y,z,r] of [[0,CY,TZ,.34],[.28,CY-.07,TZ+.08,.24],[-.26,CY-.05,TZ-.08,.26],[.05,CY-.10,TZ+.26,.20],[-.08,CY+.14,TZ-.18,.20]]){
  K('round',x,y,z,r,r*.78,r,'#ffffff')
 }
 K('band',0,CY,TZ,1.25,1.25,1.25,'#ff4a5e',true,PI/2)
 for(let j=0;j<3;j++){
  const t=j*2*PI/3+.45, R=1.25, dy=[.08,.22,.08][j], jy=CY+dy
  const jx=cos(t)*R, jz=TZ+sin(t)*R
  // radial brace anchoring the red orbit ring to the cloud hub + slim vertical flight pylon holding each jet
  M([0,CY,TZ],[cos(t)*1.23,CY,TZ+sin(t)*1.23],.016,'#cfe8ff')
  M([jx,CY,jz],[jx,jy-.04,jz],.016,'#cfe8ff')
  const J=rig(CX+jx,top+jy,CZ+jz,-t-PI/2,1.45,{roll:.22,pitch:.08})
  J.K('round',0,0,0,.34,.075,.075,'#ffffff')
  J.K('seed',.18,.045,0,.11,.055,.058,'#4aa8ff')
  // symmetric swept-back left & right wings with aligned orange wingtip pods
  for(const sx of [-1,1]){
   J.K('box',-.04,0,sx*.20,.16,.024,.34,'#ffffff',false,0,sx*.42,0)
   J.K('box',-.11,0,sx*.36,.10,.028,.12,'#ff7a2a',false,0,sx*.42,0)
  }
  J.K('box',-.27,.10,0,.14,.16,.024,'#ff7a2a',false,0,0,-.30)
  J.K('seed',-.34,0,0,.045,.045,.045,'#5cf0ff',true)
 }
 // Sleek curved maritime-aerodynamic swept hull-cradle (curved twin keel ribs, flared chine pads, boat-bow keel shoe & dorsal hydrofoil)
 // Stark contrast to Radbug's rugged faceted wheel-chock rock cradle: smooth curved nautical lines matching the skiff/hover silhouette.
 const HULL='#202d4a', CHINE='#172036'
 const hullCradle=(baseRig,craftRig,h,halfLen,chineZ,accent)=>{
  const {K:BK,TU:BTU}=baseRig, {K:CK,TU:CTU}=craftRig
  // Tapered boat-bow keel plinth shoe + glowing waterline loop flush on the stage deck
  BK('round',0,.022,0,halfLen+.20,.028,.22,HULL)
  BK('round',halfLen+.10,.020,0,.16,.024,.12,STEEL)
  BK('round',-halfLen-.10,.020,0,.14,.022,.10,HULL)
  const wloop=[]
  for(let i=0;i<=20;i++){const t=i*2*PI/20;wloop.push([cos(t)*(halfLen+.18),.024,sin(t)*(.20-Math.abs(cos(t))*.06)])}
  BTU(wloop,.012,accent,true,true)
  // Curved twin keel ribs sweeping from bow shoe up along the hull belly to the stern shoe (steel outer rib + lit keel pinstripe)
  for(const sz of [-1,1]){
   const keelPts=[
    baseRig.W(halfLen+.14,.032,sz*.05),
    baseRig.W(halfLen*.56,h*.30,sz*.13),
    craftRig.W(halfLen*.76,-.082,sz*(chineZ-.025)),
    craftRig.W(0,-.118,sz*(chineZ-.055)),
    craftRig.W(-halfLen*.76,-.082,sz*(chineZ-.025)),
    baseRig.W(-halfLen*.56,h*.26,sz*.13),
    baseRig.W(-halfLen-.14,.032,sz*.05)
   ]
   ctx.tube(keelPts,.034,STEEL,false,true)
   const innerPts=[
    baseRig.W(halfLen+.06,.042,sz*.03),
    baseRig.W(halfLen*.48,h*.32,sz*.09),
    craftRig.W(halfLen*.68,-.102,sz*(chineZ-.055)),
    craftRig.W(0,-.135,sz*(chineZ-.08)),
    craftRig.W(-halfLen*.68,-.102,sz*(chineZ-.055)),
    baseRig.W(-halfLen*.48,h*.28,sz*.09),
    baseRig.W(-halfLen-.06,.042,sz*.03)
   ]
   ctx.tube(innerPts,.022,HULL,false,true)
   ctx.tube([keelPts[1],keelPts[2],keelPts[3],keelPts[4],keelPts[5]],.011,GL,true,true)
  }
  // Swept curved dorsal hydrofoil spine tying the deck keel shoe cleanly into the craft underside
  ctx.tube([baseRig.W(-.18,.035,0),baseRig.W(-.08,h*.44,0),craftRig.W(.06,-.115,0)],.042,HULL,false,true)
  ctx.tube([baseRig.W(-.10,.045,0),baseRig.W(0,h*.46,0),craftRig.W(.14,-.105,0)],.014,GL,true,true)
  // Two transverse curved U-hull ribs + 4 sculpted flared chine pads hugging the craft's port & starboard hull chines
  for(const lx of [halfLen*.70,-halfLen*.70]){
   CTU([[lx,-.025,-chineZ-.035],[lx,-.088,-chineZ*.62],[lx,-.125,0],[lx,-.088,chineZ*.62],[lx,-.025,chineZ+.035]],.026,HULL,false,true)
   for(const sz of [-1,1]){
    CK('box',lx,-.042,sz*(chineZ+.02),.34,.040,.13,CHINE,false,sz*.44,0,0)     // cushioned flared maritime chine pad
    CK('box',lx,-.056,sz*(chineZ+.028),.36,.020,.145,STEEL,false,sz*.44,0,0)  // polished curved chine backing shell
    CK('box',lx,-.018,sz*(chineZ+.072),.32,.016,.024,accent,true,sz*.44,0,0)  // glowing flared chine edge lip
   }
  }
 }
 // Arc Forge hoverboard (#18) — Left swept hull-cradle: lifted & banked toward the guest, clear of Chrome Fang & inside stage rim
 {
  const AX=-1.35, AZ=-.55, AY=1.02
  const AC=rig(CX+AX,top,CZ+AZ,-.35,1)
  const A=rig(CX+AX,top+AY,CZ+AZ,-.35,1.02,{roll:.42,pitch:.14}), {K:AK,M:AM}=A
  hullCradle(AC,A,AY,.48,.24,'#b8ff2a')
  const dia=(lx,w,y,col,lit=false)=>AK('box',lx,y,0,w,.02,w,col,lit,0,PI/4,0)
  dia(.72,.5,.0,STEEL);dia(.72,.44,.025,'#1b1b22');dia(-.72,.4,0,STEEL);dia(-.72,.34,.025,'#1b1b22')
  AK('box',0,.0,0,1.5,.05,.5,STEEL);AK('box',0,.03,0,1.5,.03,.43,'#1b1b22')
  AK('box',.45,.052,0,.5,.015,.36,'#ff5a1f',false,0,PI/4,0);AK('box',-.55,.052,0,.3,.015,.2,'#ff5a1f',false,0,PI/4,0)
  AK('box',.45,.06,0,.2,.012,.02,'#9a2f10');AK('box',.45,.06,0,.02,.012,.2,'#9a2f10')
  AM([1.05,.045,0],[.5,.06,.0],.03,STEEL);AM([1.0,.055,0],[.45,.055,.14],.018,'#b8ff2a',true);AM([1.0,.055,0],[.45,.055,-.14],.018,'#b8ff2a',true)
  for(const [x,z] of [[.2,.19],[.2,-.19],[-.6,.12],[-.6,-.12],[.75,0]])AK('seed',x,.062,z,.02,.02,.02,STEEL)
  AK('post',0,-.045,0,.36,.025,.28,'#b8ff2a',true)                            // integrated under-deck hover thruster flush to belly
 }
 // Zoomkin hover scooter (#21) — Right swept hull-cradle: lifted & angled clearly above Chrome Fang and inside stage rim
 {
  const ZX=1.35, ZZ=-.55, ZY=.80
  const ZC=rig(CX+ZX,top,CZ+ZZ,PI+.35,1)
  const Z=rig(CX+ZX,top+ZY,CZ+ZZ,PI+.35,1.02,{roll:-.24,pitch:.12}), {K:ZK,M:ZM}=Z
  hullCradle(ZC,Z,ZY,.42,.20,'#2f7bff')
  ZK('box',0,0,0,1.3,.07,.4,'#14141c');ZK('box',.7,0,0,.3,.07,.3,'#14141c',false,0,PI/4,0)
  ZK('box',-.7,.04,0,.14,.04,.36,'#14141c',false,0,0,.4)
  ZK('box',0,.042,.185,1.2,.015,.024,'#ff5a1f',true);ZK('box',0,.042,-.185,1.2,.015,.024,'#ff5a1f',true)
  ZK('box',.84,.01,0,.05,.05,.26,'#ffffff',true)
  for(const lx of [.5,-.5]){ZK('post',lx,-.055,0,.2,.03,.2,'#2f7bff',true);ZK('post',lx,-.075,0,.12,.02,.12,STEEL)}
  ZM([.5,.04,0],[.36,1.14,0],.04,'#14141c');ZM([.52,.04,.04],[.38,1.14,.04],.014,'#ff5a1f',true)
  ZM([.36,1.14,-.32],[.36,1.14,.32],.035,'#14141c')
  for(const sx of [-1,1])ZM([.36,1.14,sx*.2],[.36,1.14,sx*.34],.058,'#2a6cff')
 }
 // Central low maritime skiff demo hull-cradle deck pad (lx in [-0.58, +0.58], lz in [-1.44, -0.44], clear of Chrome Fang & totem)
 {
  const {TU}=B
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
   ST.TU([[2.48,.18,sz*.31],[2.48,.68,sz*.31],[2.42,.73,sz*.31],[2.08,.89,sz*.31],[2.02,.87,sz*.31],[2.02,.36,sz*.31]],.022,GL,false,true)
   ST.M([2.48,.44,sz*.31],[2.02,.60,sz*.31],.014,STEEL)
   ST.M([2.34,.77,sz*.31],[2.16,.85,sz*.31],.028,'#b8ff2a')                   // high-vis lime child grip sleeve
  }
 }
 // Grounded front stage sign with backing bar & mounting brackets into the drum (no floating sign ends)
 const sg=rig(CX,0,CZ-2.36,0,1)
 sg.K('box',0,.17,.035,2.62,.24,.04,'#26233b')
 for(const sx of [-1,1])sg.M([sx*1.12,.17,.05],[sx*1.12,.17,.42],.028,'#3a3560')
 ctx.sign('Hover gear  ·  Arc Forge · Zoomkin · Cloud Racers',CX,.17,CZ-2.385,2.56,.2,'#26233b',0,'#9fe8ff')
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

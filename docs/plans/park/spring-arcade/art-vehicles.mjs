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
 const PINK='#f23d9d', PKHI='#ff86c8', DK='#b81d72', GLOW='#ff5cc0', CHECK='#17141d', DARK='#1d1c24'
 const f=rig(17.3,0,74.0,0,1)
 const top=drum(f,1.25,.3,'#2b2236','#f23d9d',GLOW)
 const B=rig(17.3,top,74.0,0,1), {K,M,TU}=B
 const H=.16   // clean hover air gap above plinth (no chunky retail stand underneath)
 const y=v=>v+H
 // two sleek inline VEYR-style hover pads (front & rear): dark saucer housing, metallic collar, glowing hot-pink bottom & top rim rings
 const veyrPad=lx=>{
  const py=y(.16)
  // soft projected hot-pink hover reflection on the plinth deck directly beneath the floating pad
  K('post',lx,.012,0,.44,.008,.44,'#6e1f4e')
  K('band',lx,.018,0,.35,.35,.16,GLOW,true,PI/2)
  K('post',lx,.016,0,.25,.008,.25,'#ff78cc',true)
  // glowing hot-pink bottom rim ring & lit underside emitter disc
  K('band',lx,py-.092,0,.345,.345,.55,'#ff4ab6',true,PI/2)
  K('post',lx,py-.098,0,.29,.022,.29,'#ff86d2',true)
  // dark charcoal saucer housing + outer rubber bumper rim
  K('round',lx,py,0,.425,.108,.425,DARK)
  K('post',lx,py-.01,0,.435,.038,.435,'#2a2834')
  // metallic silver upper bevel collar + recessed glowing hot-pink top accent ring
  K('post',lx,py+.052,0,.355,.028,.355,'#9ea6b8')
  K('band',lx,py+.068,0,.285,.285,.35,GLOW,true,PI/2)
  // central dark gunmetal suspension hub dome + horizontal axle pivot drums
  K('dome',lx,py+.058,0,.22,.105,.22,GUN)
  K('post',lx,py+.125,0,.095,.28,.095,STEEL,false,PI/2)
  for(const sx of [-1,1]){
   K('post',lx,py+.125,sx*.155,.085,.045,.085,'#aeb6c8',false,PI/2)
   K('post',lx,py+.125,sx*.182,.042,.02,.042,DARK,false,PI/2)
   K('post',lx,py+.125,sx*.192,.02,.015,.02,STEEL,false,PI/2)
  }
 }
 veyrPad(.76);veyrPad(-.78)
 // front telescopic chrome forks + lower leading-link arms, rear horizontal swingarm + angled coil monoshock
 for(const sx of [-1,1]){
  // front fork upper sleeve + inner stanchion + pink fork seal ring
  M([.76,y(.29),sx*.14],[.46,y(1.04),sx*.14],.034,STEEL)
  M([.62,y(.64),sx*.14],[.46,y(1.04),sx*.14],.044,'#b6bed0')
  K('post',.62,y(.64),sx*.14,.048,.025,.048,PINK,false,0,0,.38)
  // front lower leading-link suspension arm from frame cradle to front hover-pad hub
  M([.20,y(.50),sx*.14],[.76,y(.29),sx*.14],.036,STEEL)
  // rear horizontal chrome swingarm beam from mid-chassis pivot to rear hover-pad hub
  M([-.78,y(.29),sx*.14],[-.18,y(.48),sx*.14],.042,STEEL)
  // lower tubular chrome cradle rails with hot-pink anodized pivot bolt rings (floating cleanly above plinth)
  M([-.22,y(.42),sx*.13],[.14,y(.42),sx*.13],.024,STEEL)
  M([.14,y(.42),sx*.13],[.32,y(.68),sx*.13],.024,STEEL)
  K('post',.14,y(.42),sx*.145,.044,.024,.044,PINK,false,PI/2)
  K('post',.14,y(.42),sx*.158,.022,.018,.022,STEEL,false,PI/2)
  K('post',-.22,y(.42),sx*.145,.038,.022,.038,PINK,false,PI/2)
 }
 // rear angled monoshock with coil spring rings
 M([-.58,y(.34),0],[-.26,y(.70),0],.022,'#8d95a8')
 for(let i=0;i<5;i++)K('post',-.52+i*.055,y(.41+i*.06),0,.048,.018,.048,i%2?STEEL:DARK,false,0,0,-.72)
 // compact sculpted engine block & circular chrome crankcase covers (high belly clearance, zero support stand)
 K('box',-.05,y(.58),0,.54,.30,.28,'#2c2a36')
 K('box',.08,y(.72),0,.28,.16,.24,'#484c5c')
 for(let i=0;i<4;i++)K('box',.08,y(.66+i*.036),0,.32,.012,.27,'#7d8598')
 for(const sx of [-1,1]){
  K('post',-.06,y(.56),sx*.155,.125,.045,.125,'#aeb6c8',false,PI/2)
  K('post',-.06,y(.56),sx*.182,.072,.025,.072,'#5c6272',false,PI/2)
  K('post',-.06,y(.56),sx*.196,.032,.016,.032,STEEL,false,PI/2)
 }
 // sculpted chrome main body, nose brow, tapered chrome tail cowl with pink trim & tail LED
 K('round',.14,y(.94),0,.56,.19,.24,STEEL)                       // sculpted chrome tank/fairing
 K('round',.52,y(.97),0,.34,.13,.23,STEEL)                       // sleek chrome nose cowl
 K('round',-.62,y(.92),0,.42,.13,.22,STEEL)                      // tapered chrome tail cowl
 K('box',-.66,y(.91),0,.54,.04,.245,PINK,false,0,0,-.06)         // pink accent stripe along chrome tail
 K('box',-.94,y(.92),0,.05,.045,.14,'#ff3868',true,0,0,.22)      // glowing tail light strip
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
  K('box',.22,y(.80),sx*.202,.46,.35,.03,'#1c1a24',false,0,0,-.06)
  K('box',.22,y(.80),sx*.210,.44,.33,.025,'#f6f3ec',false,0,0,-.06)
  B.PL(g,'num14',256,256,logoNum,.22,y(.80),sx*.226,.42,.31,sx*PI/2,sx*.06)
 }
 // forward-swept clear bubble canopy arching over nose, lit dash & handlebars
 K('dome',.44,y(1.00),0,.45,.25,.24,'#d2eeff',false,0,0,-.10)
 K('band',.44,y(1.01),0,.38,.24,.18,'#6c7486',false,PI/2,0,-.10)
 // lit digital dash gauges tucked inside the canopy + headlight under nose
 K('box',.32,y(1.08),0,.08,.07,.16,DARK,false,0,0,.35)
 K('box',.30,y(1.09),0,.02,.045,.12,'#ffb83a',true,0,0,.35)
 K('seed',.31,y(1.10),.04,.014,.014,.014,'#52ffd8',true)
 K('seed',.78,y(.92),0,.06,.045,.075,'#fff5d6',true)
 // handlebars, stem clamp & dark grips positioned cleanly inside the canopy rear lip
 M([.42,y(1.04),0],[.35,y(1.10),0],.032,DARK)
 M([.34,y(1.10),-.32],[.34,y(1.10),.32],.028,DARK)
 for(const sx of [-1,1]){
  K('post',.34,y(1.10),sx*.28,.034,.11,.034,'#181620',false,PI/2)
  K('seed',.34,y(1.10),sx*.34,.036,.036,.036,PINK)
 }
 // ---- mint-skinned alien girl rider leaning into handlebars with clear foot-to-hover-hardware clearance ----
 const SK='#7ed9c4', FIN='#35bdb5', FINDK='#1e807d', SUIT='#eb4c9d', SUITDK='#b01f6b'
 // hips seated on dipped saddle + athletic forward-leaning torso
 K('round',-.38,y(1.13),0,.17,.13,.16,SUIT)
 K('round',-.24,y(1.30),0,.19,.20,.17,SUIT,false,0,0,-.62)
 K('round',-.06,y(1.48),0,.18,.19,.18,SUIT,false,0,0,-.58)
 K('box',.05,y(1.42),0,.03,.24,.04,SUITDK,false,0,0,-.62)        // front racing suit seam/zipper
 for(const sx of [-1,1]){
  // shoulders + upper arms + forearms reaching forward to pink-gloved hands on handlebars
  K('seed',-.02,y(1.52),sx*.17,.085,.085,.085,SUIT)
  M([-.02,y(1.52),sx*.17],[.14,y(1.28),sx*.24],.056,SUIT)
  K('seed',.14,y(1.28),sx*.24,.06,.06,.06,SUITDK)
  M([.14,y(1.28),sx*.24],[.34,y(1.10),sx*.28],.048,SUIT)
  K('seed',.34,y(1.10),sx*.29,.06,.055,.06,PINK)                  // pink racing glove gripping handlebar
  // legs: thighs angled forward to bent knees, shins down to boots on silver footpegs (well clear of both hover pads!)
  M([-.38,y(1.13),sx*.13],[-.06,y(1.00),sx*.22],.072,SUIT)
  K('seed',-.05,y(1.00),sx*.23,.068,.068,.062,PKHI)               // knee guard cap
  M([-.06,y(1.00),sx*.22],[-.20,y(.64),sx*.22],.060,SUIT)
  // silver footpeg & pink high-top racing boot at y(.58), >0.30m above & clear of both hover pads
  M([-.18,y(.54),sx*.14],[-.18,y(.54),sx*.27],.018,STEEL)
  K('box',-.17,y(.60),sx*.22,.16,.075,.095,PINK,false,0,0,-.12)
  K('box',-.16,y(.56),sx*.22,.17,.025,.10,SUITDK,false,0,0,-.12)
  K('post',-.20,y(.68),sx*.22,.058,.11,.058,SUITDK)               // boot cuff
 }
 // mint alien neck, head & tapered alien chin
 M([.02,y(1.58),0],[.12,y(1.69),0],.052,SK)
 K('seed',.17,y(1.78),0,.185,.20,.175,SK)
 K('seed',.24,y(1.66),0,.105,.085,.105,SK)
 // two big dark almond glinting alien eyes + tiny nose & mouth accent
 for(const sx of [-1,1]){
  K('seed',.32,y(1.76),sx*.074,.055,.086,.064,'#141022',false,sx*.15,sx*-.22,0)
  K('seed',.345,y(1.755),sx*.072,.034,.056,.042,'#3c2866',false,sx*.15,sx*-.22,0)
  K('seed',.368,y(1.792),sx*.064,.017,.022,.017,'#ffffff',true)   // primary bright eye glint
  K('seed',.358,y(1.735),sx*.082,.009,.011,.009,'#d4f6ff',true)   // secondary glint
  // scalloped 3-blade teal alien fin ears flaring out both sides of the helmet
  K('tri',.09,y(1.84),sx*.25,.11,.13,.016,FIN,false,sx*.55,sx*-.28,.55)
  K('tri',.07,y(1.77),sx*.25,.10,.12,.016,FIN,false,sx*.72,sx*-.22,.92)
  K('tri',.10,y(1.70),sx*.23,.08,.10,.016,FINDK,false,sx*.85,sx*-.15,1.25)
  M([.13,y(1.78),sx*.18],[.05,y(1.86),sx*.30],.01,FINDK)
  M([.13,y(1.76),sx*.18],[.04,y(1.77),sx*.29],.01,FINDK)
 }
 K('seed',.355,y(1.70),0,.014,.012,.014,'#5cc4ae')                // subtle alien nose tip
 K('box',.335,y(1.64),0,.012,.01,.045,'#4aa896')                  // subtle mouth
 // pink open-face racing helmet with dark inner liner, temple rivets & crisp pink-and-black checker crown stripe
 K('seed',.13,y(1.82),0,.225,.225,.215,'#f25eaa')
 for(const sx of [-1,1]){
  K('round',.16,y(1.70),sx*.155,.11,.095,.055,'#f25eaa')          // cheek shell
  K('seed',.24,y(1.76),sx*.18,.018,.018,.018,STEEL)               // temple rivet
 }
 K('band',.22,y(1.77),0,.175,.19,.45,DARK,false,0,PI/2,0)         // dark face-opening liner trim
 for(let i=0;i<9;i++){
  const ang=-.62+i*.26, cx=.13+sin(ang)*.228, cy=y(1.82+cos(ang)*.228)
  for(const row of [-1,1])K('box',cx,cy,row*.026,.048,.016,.048,(i+(row>0?1:0))%2?CHECK:PKHI,false,0,0,-ang)
 }
 // twin curved mint-teal antennae tipped with glowing 4-point warm-white star bulbs
 for(const sx of [-1,1]){
  TU([[.26,y(1.94),sx*.07],[.28,y(2.08),sx*.11],[.25,y(2.20),sx*.15],[.20,y(2.28),sx*.18]],.016,'#6fd6c2',false,true)
  K('seed',.20,y(2.29),sx*.18,.038,.038,.038,'#fff8cc',true)
  K('box',.20,y(2.29),sx*.18,.095,.024,.024,'#ffe67a',true,0,0,PI/4)
  K('box',.20,y(2.29),sx*.18,.024,.095,.024,'#ffe67a',true,0,0,PI/4)
  K('box',.20,y(2.29),sx*.18,.024,.024,.095,'#fff8cc',true,PI/4,0,0)
 }
 // plinth lettering and the backdrop with the original logo
 const [fx,fz]=f.P(0,0)
 ctx.sign('Dirt Angel',17.3,.16,74.0-1.28,1.9,.2,'#2b2236',0,'#ff9ccf')
 const bd=rig(15.55,0,74.0,0,1)
 bd.K('box',0,1.9,0,.12,3.8,4.0,'#2b2236');bd.K('box',.07,2.2,0,.04,1.75,3.4,'#120c12')
 bd.PL(g,'dirtangel',1024,700,logoDirtAngel,.1,2.2,0,3.3,1.7,0)
 bd.K('post',.2,1.1,-1.8,.08,2.2,.08,STEEL)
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
 const rotor=(a,r,y)=>[28.63+r*cos(a),y,77.45+r*sin(a)]
 for(const s of [-1,1]){
  beam([28.63+1.05*s,4.73,77.45],[28.63+2.64*s,5.6,79.3],.11,'#19404f')
  beam([28.63+1.42*s,4.82,77.45],[28.63+2.10*s,5.38,78.55],.055,'#2f92a6')
 }
 const cross=[[1.53,4.97],[1.61,4.73],[1.5,4.56],[1.26,4.5],[1.23,4.49],[1.06,4.49],[.98,4.56],[.98,4.86]]
 for(let i=0;i<32;i++){
  const a=i*PI/16,b=a+PI/16
  const bands=['#38cccf',i%8===0?'#ee7832':'#137b8d','#13344a','#d26c28',i%8<5?'#ffdf77':'#341e33','#b3532d','#533455']
  for(let j=0;j<cross.length-1;j++){
   const p=cross[j],q=cross[j+1],c=bands[j],d=ink(c).clone().multiplyScalar(j===4?1.15:.56+.25*cos(a))
   quad(rotor(a,...p),rotor(b,...p),rotor(b,...q),rotor(a,...q),c,c,d,d)
  }
  if(i%4===0)quad(rotor(a,.21,4.59),rotor(a+.43,.21,4.61),rotor(a+.82,.995,4.81),rotor(a+.4,.995,4.62),'#773f39','#2f2030','#262137','#a96645')
  // Four sculpted outward-swept turquoise aero fairing fins gripping the rotor rim.
  if(i%8===2){
   quad(rotor(a,1.56,4.88),rotor(a+.32,1.56,4.88),rotor(a+.28,1.94,4.74),rotor(a+.04,1.94,4.74),'#4de0df','#229cb0','#186d80','#2fb8c4')
   quad(rotor(a,1.52,4.62),rotor(a+.32,1.52,4.62),rotor(a+.28,1.94,4.74),rotor(a+.04,1.94,4.74),'#123146','#1c4860','#26768c','#183d54')
  }
 }
 put('flute',28.63,4.64,77.45,.33,.26,.33,'#d17437',PI)
 put('post',28.63,4.51,77.45,.172,.04,.172,shade)
 put('band',28.63,4.50,77.45,.25,.25,.18,'#ffbe54',PI/2,0,0,true)
 // Fired tile with directional canopy shade, deep painted contact shadows and warm spill from the garage doors.
 const floorColor=(x,z)=>{
  const light=Math.max(0,Math.min(1,.57+.65*sin(x*1.24+z*1.85)+.28*cos(z*3.3)))
  const sun=ink('#6a2d42').clone().lerp(ink('#fc8352'),light)
  // Warm pit-bay light spill pools in front of Turbo Puff and beneath the under-marquee spots.
  const puffGlow=Math.max(0,1-Math.hypot((x-28.37)/2.1,(z-76.75)/1.15))
  sun.lerp(ink('#ffaa60'),puffGlow*.38)
  const shiftGlow=Math.max(0,1-Math.hypot((x-25.1)/1.55,(z-76.95)/1.05))
  sun.lerp(ink('#63b6bf'),shiftGlow*.22)
  // Tight grounded contact shadows hugging each hero plinth, pit cabinet, remote tray & rock terrace.
  for(const [u,v,r,dz,str] of [
   [25.1,78.3,1.58,1.38,.92],[28.37,78.3,1.76,1.25,.95],[31.5,76.35,1.02,1.35,.92],
   [31.5,78.4,1.35,1.55,.90],[34.4,76.0,.82,.72,.78],[35.55,78.3,1.88,1.42,.95]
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
 for(const [x,z,w,d] of [[26.86,77.52,3.02,1.58],[30.98,75.60,1.04,4.14],[34.12,77.08,2.85,2.42]]){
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
 const top=slab(f,-.43,0,2.9,1.5,.28,'#2d1f2a','#ffd9a0','#ff7a3a')
 // Warm honey-wood pit-lane deck planks & dark steel corner bumper blocks (matches 03.png slatted pit deck).
 for(let i=0;i<6;i++){
  const pz=-.62+i*.248
  const p0=f.W(-1.82,top+.006,pz), p1=f.W(.96,top+.006,pz), p2=f.W(.96,top+.006,pz+.21), p3=f.W(-1.82,top+.006,pz+.21)
  face([p0,p1,p2,p3],i%2?'#d6833e':'#e4964c',i%2?'#f2ad62':'#ffbe74',i%2?'#f2ad62':'#ffbe74',i%2?'#c67334':'#d88642')
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  f.K('box',-.43+sx*1.46,.15,sz*.75,.12,.30,.12,'#1b1622')
  f.K('seed',-.43+sx*1.46,.30,sz*.75,.028,.028,.028,STEEL)
 }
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
 // header: a red burst board behind the toy with flames, facing the aisle (logoTurboPuff preserved 100%!)
 const bd=rig(28.37,0,80.5,0,1)
 bd.K('box',0,2.01,0,3.14,3.774,.1,'#88122c');bd.K('box',0,2.01,-.06,3.0,3.62,.03,'#c4151c')
 bd.PL(g,'turbopuff',1024,520,logoTurboPuff,0,2.602,-.12,2.95,1.77,-PI/2)
 for(const s of [-1,1]){
  bd.K('box',s*1.511,2.891,-.089,.021,1.818,.018,'#ff6141',true)
  f.K('box',-.43+s*1.306,.18,-.76,.059,.146,.018,'#ffad32',true)
  // Symmetrical sculpted 3D flame wedges framing both lower corners of the crimson Turbo Puff backdrop.
  for(let i=0;i<5;i++){
   bd.K('tri',s*(-1.32+i*.15),.54+i*.08,-.092,.32,.76-i*.09,.035,i%2?'#ffc23a':'#ff8a1c',false,0,0,s*PI/2.4)
  }
 }
 bd.K('box',0,3.832,-.076,2.929,.025,.035,'#ff8057',true)
 for(const sx of [-1,1])bd.K('post',sx*1.55,.9,-.2,.07,1.8,.07,'#2d1f2a')
 ctx.sign('Turbo Puff  ·  Pitlane',28.37,.184,77.47,2.4,.18,'#2d1f2a',0,'#ffd9a0')
}

// ===== R2 · Radbug articulated rock crawler (Vehicles #6) ===============================================================================
// Tall high-clearance articulated crawler: stepped basalt terrace supporting all 4 treaded portal pods cleanly, huge belly ground clearance,
// high upright operator seat inside a tall expedition roll cage, and tall upright steering column + twin articulated control levers.
function radbug(g){
 const BL='#2349e8', LIME='#b8ff2a', OR='#ff8a1c', RED='#e8212a'
 const CX=35.15, CZ=78.30, YAW=-.95, TOP=.48
 // Grounded stepped canyon-rock terrace aligned to the crawler footprint (exact top at y = TOP = 0.48),
 // with a recessed 0.52 m child climb-on stair notch carved strictly inside the SW (-lz) flank (zero aisle protrusion!).
 const G=rig(CX,0,CZ,YAW,1)
 // Bottom tier (y = 0..0.28), notched at lx in [-0.26, +0.26], lz in [-0.91, -0.66] for the 0.18 m lower climb-on step
 G.K('box',0,.14,.125,2.30,.28,1.57,'#8e6a68')
 for(const sx of [-1,1])G.K('box',sx*.705,.14,-.785,.89,.28,.25,'#8e6a68')
 // Middle tier (y = 0.27..0.41), notched at lx in [-0.26, +0.26], lz in [-0.86, -0.46] for the 2-riser climb-on landing
 G.K('box',0,.34,.20,2.18,.14,1.32,'#a97b6e')
 for(const sx of [-1,1])G.K('box',sx*.675,.34,-.66,.83,.14,.40,'#a97b6e')
 // Top tier (y = 0.38..0.48, exact top = 0.48), notched cleanly between front & rear tyres so all 4 pods sit dead-flush
 G.K('box',0,.43,.175,2.08,.10,1.27,'#c18d74')
 for(const sx of [-1,1])G.K('box',sx*.65,.43,-.635,.78,.10,.35,'#c18d74')
 // Rugged faceted basalt boulders & stepped canyon rock crags (strictly clear of the SW -lz climb-on stair notch & aisles!).
 const boulders=[
  [-1.02,.18,.68,.42,.22,.36,'#b0806c'],[1.00,.18,-.64,.40,.22,.34,'#c9957a'],
  [-1.00,.16,-.68,.38,.20,.34,'#9a6c62'],[1.02,.16,.66,.40,.20,.36,'#a5766a'],
  [0,.15,.92,.56,.18,.22,'#a97b6e'],                                          // SW mid-side boulder replaced by recessed climb-on step
  [-.62,.20,.90,.34,.24,.24,'#d09a7e'],[.62,.20,.88,.36,.22,.24,'#b88670'],
  [1.16,.14,.14,.26,.18,.34,'#c28f76'],[-1.16,.14,.12,.26,.18,.32,'#946560'],
  [.72,.24,-.84,.24,.18,.18,'#cf9c80'],[-.72,.22,-.84,.24,.17,.18,'#a4746a'],
  [1.06,.34,.42,.22,.14,.22,'#dca486'],[-1.06,.34,.44,.22,.14,.20,'#b98672']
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
  K('stone',rx,sh*.52,rz,sw*.55,sh*.65,sd*.55,'#7a5256')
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
  // Beadlock rim bolts & silver hub lug nuts around each off-road crawler wheel.
  for(let i=0;i<6;i++){
   const a=i*PI/3
   K('seed',lx+cos(a)*.115,.38+sin(a)*.115,lz+s*.192,.018,.018,.015,STEEL)
   K('seed',lx+cos(a+.52)*.20,.38+sin(a+.52)*.20,lz+s*.172,.014,.014,.012,'#ffad32')
  }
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
 // Front articulated steering tie-rod & sway-bar cross-linkage with orange Heim-joint rod ends!
 M([.72,.44,-.36],[.72,.44,.36],.018,STEEL)
 M([.52,.78,-.24],[.52,.78,.24],.016,'#ffad32')
 for(const sx of [-1,1]){
  K('seed',.72,.44,sx*.36,.032,.032,.032,OR)
  M([.52,.78,sx*.24],[.66,.56,sx*.36],.014,STEEL)
 }
 // Articulated long-travel trailing arms + wishbones + tall red coilover shocks + anodized collars & billet reservoirs
 for(const sx of [-1,1])for(const lx of [.66,-.66]){
  const px=lx>0?.18:-.18, tx=lx>0?.52:-.52
  // lower articulated trailing arm, upper control link & Heim-joint rod ends
  M([px,.82,sx*.16],[lx,.46,sx*.37],.032,GUN)
  M([tx,.92,sx*.22],[lx,.56,sx*.37],.024,'#4f5466')
  K('seed',px,.82,sx*.16,.05,.05,.05,OR)
  K('seed',lx,.46,sx*.37,.038,.038,.038,'#ffad32')
  // tall shock tower + angled coilover damper with anodized gold/orange collars & bright red coil rings
  K('box',tx,1.06,sx*.26,.12,.22,.08,GUN);K('box',tx,1.18,sx*.26,.14,.035,.10,LIME)
  M([tx,1.15,sx*.28],[lx,.56,sx*.40],.022,STEEL)
  // Anodized upper & lower spring retainer collars capping the coilover stack
  K('post',tx+(lx-tx)*.11,1.15+(.56-1.15)*.11,sx*(.28+.12*.11),.068,.030,.068,'#ffad32')
  K('post',tx+(lx-tx)*.88,1.15+(.56-1.15)*.88,sx*(.28+.12*.88),.066,.028,.066,'#ffad32')
  for(let i=0;i<6;i++){
   const t=.16+i*.13
   K('post',tx+(lx-tx)*t,1.15+(.56-1.15)*t,sx*(.28+.12*t),.062,.028,.062,RED,false,0,0,0)
  }
  // Piggyback billet shock reservoir canister & braided steel line beside each shock tower
  const rx=tx+(lx>0?-.09:.09)
  K('post',rx,1.04,sx*.31,.036,.17,.036,STEEL)
  K('post',rx,1.13,sx*.31,.040,.028,.040,LIME)
  K('post',rx,.95,sx*.31,.040,.024,.040,OR)
  M([rx,1.11,sx*.31],[tx,1.12,sx*.28],.010,GUN)
 }
 // Sculpted royal-blue crawler hood, lime brush guard, front recovery winch, headlights, and rear power pack
 K('box',.58,1.06,0,.50,.24,.46,BL,false,0,0,-.12)
 for(let i=0;i<3;i++)K('box',.46+i*.09,1.195-i*.012,0,.04,.014,.26,'#182d88',false,0,0,-.12) // recessed hood vents
 K('box',.86,.98,0,.14,.20,.64,LIME);K('box',.92,.98,0,.08,.10,.48,INK)
 // Front steel recovery winch drum with spooled silver cable & bright red tow-hook inside brush guard
 K('post',.92,.97,0,.048,.22,.048,STEEL,false,PI/2)
 K('box',.97,.95,0,.045,.045,.065,RED)
 for(const sx of [-1,1]){
  K('box',.56,1.04,sx*.245,.38,.12,.03,LIME)
  K('post',.87,1.08,sx*.20,.066,.042,.066,GUN,false,0,0,PI/2)
  K('seed',.89,1.08,sx*.20,.054,.054,.054,'#fff7c0',true)
  // Twin hood-mounted off-road ditch-lamp pods perched cleanly at the A-pillar bases
  K('post',.45,1.19,sx*.255,.044,.048,.044,'#ca621c',false,0,0,PI/2)
  K('round',.48,1.19,sx*.255,.020,.034,.034,'#ffcc43',true)
 }
 K('round',-.56,1.14,0,.34,.22,.28,BL)
 K('box',-.82,1.02,0,.12,.20,.50,OR)
 for(const sx of [-1,1])K('box',-.89,1.03,sx*.18,.025,.075,.095,'#ff3848',true) // glowing rear trail tail-lamp pods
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
  // Dark steel rock-guard bezel ring around each roof expedition lamp pod.
  K('band',.382,1.928,lz,.068,.068,.18,GUN,false,0,PI/2,0)
 }
 // Pass 3: a proper painted body so the Radbug truck reads royal blue from the aisle (flares, flank panels, number roundel, whip flag, underglow).
 const BL2='#3b78ff', BLD='#1c3fb8'
 K('box',-.10,1.00,0,1.30,.20,.54,BL)                                        // lower body tub between the cage posts
 for(const sx of [-1,1]){
  K('box',-.10,1.05,sx*.275,1.22,.30,.03,BL2)                               // flank panel
  K('box',-.10,.93,sx*.285,1.22,.04,.03,BLD)                                // dark rocker trim
  K('saw',-.52,1.07,sx*.295,.40,.10,.016,LIME,false,0,0,.20)                // lime flame stripe, rear
  K('saw',.12,1.07,sx*.295,.46,.10,.016,OR,false,0,0,-.18)                  // orange flame stripe, front
  K('post',-.14,1.06,sx*.30,.21,.02,.21,'#fff5d6',false,PI/2)               // number roundel
  K('post',-.14,1.06,sx*.312,.15,.02,.15,OR,false,PI/2)
  K('seed',-.14,1.06,sx*.325,.045,.045,.045,'#17151f')
  // fender flares arching over every wheel
  for(const lx of [-.66,.66]){
   K('box',lx,.80,sx*.56,.62,.06,.40,BL2)
   K('box',lx,.84,sx*.56,.50,.025,.34,BLD)
   K('box',lx,.73,sx*.745,.62,.15,.03,BL2)
   K('box',lx,.80,sx*.775,.64,.04,.03,LIME)
  }
 }
 for(const [lx,lz] of [[.66,.56],[.66,-.56],[-.66,.56],[-.66,-.56]])K('post',lx,.38,lz+Math.sign(lz)*.162,.31,.028,.31,'#ece4d0',false,PI/2) // cream tyre sidewall ring
 // tall whip antenna with a red flag, and a lit blue underglow strip around the terrace foot
 M([-.74,1.18,.20],[-.92,2.20,.26],.012,STEEL);K('box',-.94,2.14,.26,.02,.16,.24,RED,false,0,0,-.2)
 for(const sz of [-1,1])G.K('box',0,.03,sz*.80+.125,2.34,.025,.03,'#3ad0ff',true)
 for(const sx of [-1,1])G.K('box',sx*1.16,.03,.125,.03,.025,1.60,'#3ad0ff',true)
 // The remote: its own tray in front, seated flush at y = 0 and tilted toward the guest
 const R=rig(33.45,0,76.15,-.45,1.35), RK=R.K
 RK('box',0,.03,0,.82,.06,.62,'#223fcf')
 RK('round',0,.14,0,.36,.07,.26,'#17151f');RK('round',0,.18,0,.2,.04,.18,'#2349e8')
 RK('box',-.02,.206,0,.05,.012,.14,'#2fd8f2',true)                           // glowing remote telemetry LED bar
 for(const sx of [-1,1]){
  RK('post',.1,.23,sx*.15,.075,.03,.075,OR);RK('post',.1,.265,sx*.15,.045,.03,.045,'#17151f')
  RK('box',-.22,.18,sx*.2,.06,.04,.2,LIME,false,sx*.5)
  RK('post',-.08,.215,sx*.07,.014,.03,.014,STEEL)                            // micro toggle switches
 }
 RK('box',.2,.22,0,.04,.04,.18,LIME)
 // header board: the rainbow RADBUG on a black bar, at the back wall of the stage (authored logoRadbug preserved 100%!)
 const bd=rig(35.5,0,80.9,0,1)
 bd.K('box',0,2.9,0,3.8,.2,.1,'#171720')
 bd.PL(g,'radbug',1024,300,logoRadbug,0,3.55,-.08,3.5,1.0,-PI/2)             // stays cleanly above crawler roof (2.40 m) even from cart eye
 bd.K('box',0,3.55,0,3.6,1.1,.08,'#171720')
 bd.K('box',0,2.1,0,3.6,4.2,.06,'#3a2760')
 for(const sx of [-1,1])for(let i=0;i<5;i++)bd.K('post',sx*1.75,1.5-i*.4+.4,-.1,.2,.14,.2,'#1b1a20',false,PI/2)
 // grounded front name plate
 const sg=rig(35.15,0,76.62,0,1)
 sg.K('box',0,.196,.04,2.84,.24,.06,'#171720')
 ctx.sign('Radbug  ·  Remote stunt buggy',35.15,.20,76.60,2.75,.2,'#171720',0,'#b8ff2a')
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
 const B=rig(25.1,top,78.3,-.28,1), {K,M,TU}=B
 // 1 front steering hover pad + 2 wide-set rear stability pads at low kid-safe hover height (pad bottom ~0.07 m above plinth)
 hoverPad(B,.44,0,.16,PK,CY,.62)
 K('band',.44,.175,0,.27,.27,.18,LIME,true,PI/2)
 K('post',.44,.012,0,.28,.012,.28,CY,true);K('band',.44,.014,0,.35,.35,.18,CY,true,PI/2)
 for(const sx of [-1,1]){
  hoverPad(B,-.36,sx*.46,.16,PK,CY,.68)
  K('band',-.36,.175,sx*.46,.295,.295,.18,LIME,true,PI/2)
  K('post',-.36,.012,sx*.46,.31,.012,.31,CY,true);K('band',-.36,.014,sx*.46,.38,.38,.18,CY,true,PI/2)
  // sturdy suspension links connecting every hover pad solidly into the low delta chassis
  M([.44,.22,sx*.07],[.34,.42,sx*.07],.028,GUN)
  M([-.36,.22,sx*.46],[-.20,.28,sx*.16],.034,GUN)
  M([-.36,.22,sx*.46],[-.44,.28,sx*.18],.028,GUN)
  // wide rear pod fenders, layered glowing aero fairing cheek facets & low step-in kid floorboards
  K('round',-.36,.35,sx*.46,.28,.085,.25,LIME)
  K('box',-.36,.39,sx*.46,.32,.022,.08,CY)
  K('saw',.36,.40,sx*.22,.36,.11,.06,LIME,false,sx*.22,0,-.12)                // sculpted layered lime fairing cheek
  K('box',.22,.36,sx*.255,.30,.055,.04,PK,false,0,sx*-.14,-.08)               // hot-pink angled side intake scoop
  K('box',.34,.36,sx*.265,.06,.042,.045,CY,true,0,sx*-.14,-.08)               // glowing cyan intake gill
  K('box',.06,.26,sx*.28,.46,.045,.20,'#252134')                              // wide kid footwell
  for(let i=0;i<3;i++)K('box',-.06+i*.12,.288,sx*.28,.04,.014,.15,LIME)
 }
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
 // Wide protective padded bumper ring (delta-egg loop) bolted to the chassis by 6 radial struts
 const ring=[]
 for(let i=0;i<=24;i++){
  const t=i*2*PI/24, cx=cos(t), sz=sin(t)
  const w=cx<0?.70:.48+(1-cx)*.20
  ring.push([cx*.74-.02,.22,sz*w])
 }
 TU(ring,.078,PADGR,false,true)
 // Playful metallic & glowing anodized bumper rivets around the padded perimeter ring
 for(let i=0;i<12;i++){
  const t=(i+.5)*2*PI/12, cx=cos(t), sz=sin(t), w=cx<0?.70:.48+(1-cx)*.20
  K('seed',cx*.76-.02,.245,sz*(w+.03),.024,.024,.024,i%3===0?LIME:i%3===1?CY:STEEL,i%3!==2)
 }
 for(const [bx,bz,ix,iz] of [[.70,0,.46,0],[-.72,0,-.42,0],[.36,.52,.22,.22],[.36,-.52,.22,-.22],[-.36,.68,-.36,.44],[-.36,-.68,-.36,-.44]]){
  M([ix,.25,iz],[bx,.22,bz],.026,GUN)
 }
 for(const [bx,bz] of [[.66,.26],[.66,-.26],[-.32,.69],[-.32,-.69],[-.68,.32],[-.68,-.32]]){
  K('seed',bx,.22,bz,.092,.088,.092,PK)                                       // soft padded corner bumper cushions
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
 // Compact signature green infinity ribbon crest mounted neatly above the grab bar (top y_world ~ 1.33 m)
 // Turn the crest halfway toward the aisle so the two lobes separate at cart height.
 const lem=[];for(let i=0;i<=24;i++){const t=i*PI/12;lem.push([-.53+.19*cos(t),.98+sin(2*t)*.104,cos(t)*.153])}
 TU(lem,.028,GR,false,true)
 M([-.51,.84,0],[-.53,.94,0],.022,GUN)
 // Lower swept-back handlebar / steering yoke at child reach (y_local = 0.68 => y_world = 0.96 m!)
 M([.36,.39,0],[.24,.67,0],.036,GUN)
 K('round',.27,.68,0,.085,.048,.13,'#1a1726');K('box',.24,.71,0,.03,.02,.10,LIME,true)
 for(const sz of [-.035,.035])K('seed',.26,.71,sz,.014,.014,.014,sz>0?CY:PK,true) // playful dash boost LEDs
 TU([[.08,.70,-.32],[.18,.70,-.21],[.24,.67,0],[.18,.70,.21],[.08,.70,.32]],.026,GUN,false,true)
 for(const sx of [-1,1]){
  K('round',.07,.70,sx*.33,.075,.046,.046,PK,false,0,sx*.5,0)                 // chunky soft child grips
  K('seed',.02,.70,sx*.37,.04,.04,.04,LIME)
  // Layered sculpted speed fins & glowing aero wing blades (staying cleanly inside the r = 1.18 plinth)
  K('tri',-.68,.46,sx*.22,.36,.18,.032,PK,false,sx*.35,0,PI/2.1)
  K('tri',-.62,.52,sx*.16,.28,.14,.026,LIME,false,sx*.28,0,PI/2.15)
  K('box',-.64,.42,sx*.28,.34,.035,.12,sx>0?CY:LIME,false,0,sx*-.32,sx*.10)
  K('box',-.84,.36,sx*.16,.36,.028,.045,PK,true)
 }
 for(let i=0;i<3;i++)K('box',-.92,.32+i*.08,(i-1)*.20,.30,.026,.04,i%2?CY:PK,true)
 // Pass 3: four glowing rotor rings on slim arms so the trike reads as a hover drone from the aisle (lit rims, blurred blade crosses, hubs).
 const rotor=(lx,lz,col,rad,y)=>{
  const ring=[];for(let i=0;i<=20;i++){const t=i*PI/10;ring.push([lx+cos(t)*rad,y,lz+sin(t)*rad])}
  TU(ring,.024,col,true,true)
  const ph=lx*3+lz
  for(const k of [0,1])M([lx+cos(ph+k*PI/2)*rad*.92,y,lz+sin(ph+k*PI/2)*rad*.92],[lx-cos(ph+k*PI/2)*rad*.92,y,lz-sin(ph+k*PI/2)*rad*.92],.012,'#e9f6ff')
  K('post',lx,y,lz,.075,.05,.075,'#17151f');K('seed',lx,y+.03,lz,.03,.03,.03,col,true)
  M([lx*.28,.40,lz*.28],[lx-Math.sign(lx)*.10,y-.02,lz-Math.sign(lz)*rad*.62],.022,GUN)
 }
 rotor(.58,.68,CY,.31,.60);rotor(.58,-.68,PK,.31,.60);rotor(-.62,.82,LIME,.33,.64);rotor(-.62,-.82,'#ffb02e',.33,.64)
 // header: black board with the logo, the speed badge above it (logoTurboShift preserved 100%!)
 const bd=rig(25.1,0,80.4,0,1)
 bd.K('box',0,2.2,0,2.9,1.2,.08,'#08070c')
 for(const sx of [-1,1])bd.K('post',sx*1.35,1.1,0,.06,2.2,.06,GUN)
 bd.PL(g,'turboshift',1024,380,logoTurboShift,0,2.2,-.05,2.8,1.04,-PI/2)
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

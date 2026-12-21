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

// ===== R2 · Turbo Puff, Pitlane Puff (Vehicles #2) ==================================================================================
function turboPuff(g){
 const OR='#ff8a1c', RED='#d4202a', CREAM='#fff0d0'
 const f=rig(28.8,0,78.3,0,1)
 const top=slab(f,-.43,0,2.9,1.5,.28,'#2d1f2a','#ffd9a0','#ff7a3a')
 const B=rig(28.8,top-.004,78.3,0,1), {K,M,S}=B
 // chubby orange body, cabin bubble, black visor with the white bolt
 K('round',.18,.62,0,.66,.3,.44,OR)
 K('round',.28,.9,0,.36,.2,.32,OR)
 K('box',-.3,.46,0,.8,.1,.5,'#d86a10')
 for(const wx of [.58,-.4]){
  M([wx,.3,-.4],[wx,.3,.4],.045,GUN)
  for(const sx of [-1,1])M([wx,.3,sx*.22],[wx,.46,sx*.22],.03,GUN)
 }
 for(const sx of [-1,1]){
  K('box',.34,.92,sx*.28,.4,.14,.03,INK,false,0,0,-.1)
  K('box',.38,.93,sx*.31,.05,.14,.02,'#ffffff',true,0,0,.5);K('box',.31,.9,sx*.31,.05,.1,.02,'#ffffff',true,0,0,.5)
  // wheels: black tyre resting flush on slab top, silver hub, spokes
  for(const wx of [.58,-.4]){
   K('post',wx,.3,sx*.4,.3,.15,.3,'#151319',false,PI/2)
   K('post',wx,.3,sx*.49,.17,.03,.17,STEEL,false,PI/2);K('post',wx,.3,sx*.5,.06,.03,.06,GUN,false,PI/2)
   K('round',wx,.55,sx*.36,.3,.12,.18,OR)       // arch
  }
 }
 K('box',.74,.5,0,.1,.12,.6,'#d86a10')
 K('seed',.8,.62,.2,.05,.05,.05,'#fff7c0',true);K('seed',.8,.62,-.2,.05,.05,.05,'#fff7c0',true)
 // the turbo: a silver snail housing, red fan face on both sides, a red collar, then the swirled cream exhaust cone
 K('post',-.62,.9,0,.27,.3,.27,STEEL,false,PI/2)
 for(const sx of [-1,1]){
  K('post',-.62,.9,sx*.17,.2,.02,.2,RED,false,PI/2)
  for(let i=0;i<6;i++)K('box',-.62,.9,sx*.19,.36,.03,.015,'#ff6a70',false,0,0,i*PI/6)
  K('seed',-.62,.9,sx*.2,.04,.04,.04,STEEL)
 }
 K('post',-.88,.9,0,.12,.2,.12,RED,false,0,0,PI/2)
 for(let i=0;i<5;i++){
  const r=.2-i*.03
  K('round',-1.06-i*.14,.9,0,.15,r,r,i%2?CREAM:'#f3d9aa')
 }
 K('seed',-1.8,.9,0,.04,.04,.04,CREAM)
 // gloss highlight and a nose stripe
 K('round',.2,.84,0,.3,.04,.2,'#ffb560');K('box',.3,.74,0,.9,.02,.12,'#fff3d0')
 // header: a red burst board behind the toy with flames, facing the aisle
 const bd=rig(28.37,0,80.5,0,1)
 bd.K('box',0,1.9,0,3.2,3.2,.1,'#a8141c');bd.K('box',0,1.9,-.06,3.0,2.9,.03,'#c4151c')
 bd.PL(g,'turbopuff',1024,520,logoTurboPuff,0,2.2,-.12,2.95,1.5,-PI/2)
 for(let i=0;i<6;i++){bd.K('tri',-1.3+i*.12,.58+i*.07,-.088,.34,.82-i*.09,.03,i%2?'#ffc23a':'#ff8a1c',false,0,0,PI/2.4)}
 for(const sx of [-1,1])bd.K('post',sx*1.55,.9,-.2,.07,1.8,.07,'#2d1f2a')
 ctx.sign('Turbo Puff  ·  Pitlane',28.37,.14,77.47,2.4,.18,'#2d1f2a',0,'#ffd9a0')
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
 for(const lz of [-.13,0,.13])K('seed',.34,1.92,lz,.042,.038,.042,'#fff7c0',true)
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
 sg.K('box',0,.13,.04,2.84,.26,.06,'#171720')
 ctx.sign('Radbug  ·  Remote stunt buggy',35.55,.14,76.60,2.75,.2,'#171720',0,'#b8ff2a')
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
 const lem=[];for(let i=0;i<=24;i++){const t=i*PI/12;lem.push([-.53,.98+sin(2*t)*.09,cos(t)*.24])}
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
 sg.K('box',0,.13,.04,1.94,.22,.05,'#08070c')
 for(const sx of [-1,1])sg.M([sx*.82,.13,.06],[sx*.82,.13,.22],.025,GUN)
 ctx.sign('Turbo Shift  ·  Hover trike',25.1,.13,77.02,1.88,.18,'#08070c',0,'#d9ff2e')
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
 turboPuff(g0)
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

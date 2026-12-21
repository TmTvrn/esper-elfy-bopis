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
 const B=rig(28.8,top,78.3,0,1), {K,M,S}=B
 // chubby orange body, cabin bubble, black visor with the white bolt
 K('round',.18,.62,0,.66,.3,.44,OR)
 K('round',.28,.9,0,.36,.2,.32,OR)
 K('box',-.3,.46,0,.8,.1,.5,'#d86a10')
 for(const sx of [-1,1]){
  K('box',.34,.92,sx*.28,.4,.14,.03,INK,false,0,0,-.1)
  K('box',.38,.93,sx*.31,.05,.14,.02,'#ffffff',true,0,0,.5);K('box',.31,.9,sx*.31,.05,.1,.02,'#ffffff',true,0,0,.5)
  // wheels: black tyre, silver hub, spokes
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
 for(let i=0;i<6;i++){bd.K('tri',-1.3+i*.12,.6+i*.08,-.1,.34,.9-i*.1,.05,i%2?'#ffc23a':'#ff8a1c',false,0,0,PI/2.4)}
 for(const sx of [-1,1])bd.K('post',sx*1.55,.9,-.2,.07,1.8,.07,'#2d1f2a')
 ctx.sign('Turbo Puff  ·  Pitlane',28.37,.14,77.47,2.4,.18,'#2d1f2a',0,'#ffd9a0')
}

// ===== R2 · Radbug remote stunt buggy (Vehicles #6) =====================================================================================
function radbug(g){
 const BL='#2349e8', LIME='#b8ff2a', OR='#ff8a1c', RED='#e8212a'
 const f=rig(35.5,0,78.0,0,1)
 // a rocky ramp: stacked grey stones, the buggy climbing it
 const stones=[[-.6,.2,0,1.5,.4,1.7,'#6d6580'],[.2,.3,.1,1.3,.6,1.4,'#7a7290'],[.9,.15,-.1,.9,.3,1.5,'#5f5873'],[-1.2,.12,.3,.7,.24,.9,'#58516c']]
 for(const [x,y,z,w,h,d,c] of stones)f.K('stone',x,y,z,w/2,h/2,d/2,c)
 f.K('box',.3,.64,0,1.9,.06,1.1,'#4f4864',false,0,0,.0)
 // yaw so the three-quarter front looks south-east into the aisle
 const B=rig(35.4,.72,77.95,-.55,1.05,{pitch:.0,py:.4}), {K,M,S}=B
 const tyre=(lx,lz)=>{
  K('post',lx,.42,lz,.42,.34,.42,'#1b1a20',false,PI/2)
  for(let i=0;i<12;i++){const t=i*PI/6;K('box',lx+cos(t)*.42,.42+sin(t)*.42,lz+Math.sign(lz)*.0,.12,.12,.36,'#2a2830',false,0,0,t)}
  K('post',lx,.42,lz+Math.sign(lz)*.19,.2,.04,.2,OR,false,PI/2);K('seed',lx,.42,lz+Math.sign(lz)*.22,.07,.07,.07,GUN)
 }
 for(const [lx,lz] of [[.66,.56],[.66,-.56],[-.62,.56],[-.62,-.56]])tyre(lx,lz)
 // chassis, blue body, lime accents, roll cage, red coil shocks
 K('box',0,.52,0,1.3,.12,.5,GUN);K('box',.2,.62,0,.7,.08,.56,'#15131b')
 K('box',.52,.88,0,.62,.3,.5,BL,false,0,0,-.08);K('round',-.3,.9,0,.4,.26,.3,BL)
 K('box',.28,.82,.0,.04,.06,.6,LIME);K('box',.8,.62,0,.16,.28,.66,LIME);K('box',.86,.62,0,.1,.12,.5,INK)
 for(const sx of [-1,1]){K('box',.55,.82,sx*.265,.4,.16,.03,LIME);K('box',.5,1.0,sx*.2,.14,.06,.18,'#15131b')}
 K('box',-.05,1.42,0,.78,.05,.5,LIME)
 for(const sx of [-1,1]){
  M([.3,.9,sx*.24],[.28,1.4,sx*.22],.03,GUN);M([-.38,.9,sx*.24],[-.36,1.4,sx*.22],.03,GUN)
  M([.28,1.4,sx*.22],[-.36,1.4,sx*.22],.03,GUN);M([.3,.9,sx*.24],[-.36,1.4,sx*.22],.022,GUN)
 }
 M([.3,1.4,-.22],[.28,1.4,.22],.03,GUN);M([-.36,1.4,-.22],[-.36,1.4,.22],.03,GUN)
 K('box',-.1,1.04,0,.3,.22,.34,'#15131b')                // seat
 for(const sx of [-1,1])for(const lx of [.66,-.62]){
  const x0=lx>0?.55:-.5, lzs=sx*.4
  M([x0,.98,sx*.3],[lx,.45,sx*.52],.025,GUN)
  for(let i=0;i<5;i++){const t=.2+i*.15;K('post',x0+(lx-x0)*t,.98+(.45-.98)*t,sx*(.3+.22*t),.065,.03,.065,RED,false,0,0,0)}
 }
 K('box',-.78,.62,0,.12,.2,.5,OR)
 // the remote: its own tray in front, tilted toward the guest
 const R=rig(34.4,.0,76.0,-.45,1.35), RK=R.K
 RK('box',0,.04,0,.82,.06,.62,'#223fcf')
 RK('round',0,.16,0,.36,.07,.26,'#17151f');RK('round',0,.2,0,.2,.04,.18,'#2349e8')
 for(const sx of [-1,1]){
  RK('post',.1,.25,sx*.15,.075,.03,.075,OR);RK('post',.1,.285,sx*.15,.045,.03,.045,'#17151f')
  RK('box',-.22,.2,sx*.2,.06,.04,.2,LIME,false,sx*.5)
 }
 RK('box',.2,.24,0,.04,.04,.18,LIME)
 // header board: the rainbow RADBUG on a black bar with a roll-bar arc, at the back wall of the stage
 const bd=rig(35.5,0,80.9,0,1)
 bd.K('box',0,2.9,0,3.8,.2,.1,'#171720')
 bd.PL(g,'radbug',1024,300,logoRadbug,0,3.55,-.08,3.5,1.0,-PI/2)       // polish2: raised 1.1 m, the buggy's roll cage (top about 2.3 m) hid the U and G
 bd.K('box',0,3.55,0,3.6,1.1,.08,'#171720')
 bd.K('box',0,2.1,0,3.6,4.2,.06,'#101018')
 for(const sx of [-1,1])for(let i=0;i<5;i++)bd.K('post',sx*1.75,1.5-i*.4+.4,-.1,.2,.14,.2,'#1b1a20',false,PI/2)
 ctx.sign('Radbug  ·  Remote stunt buggy',35.5,.14,76.62,2.9,.2,'#171720',0,'#b8ff2a')
}

// ===== R2 · Turbo Shift (Vehicles #27-28, rework of Turbo Fern) =========================================================================
// More speed, and a hover vehicle for younger riders: a low hover trike with a padded bumper ring, swept fins and magenta speed
// streaks; the fern leaf is evolved into a green infinity ribbon. #27 reads as a speed badge on the header.
function turboShift(g){
 const LIME='#d9ff2e', CY='#2fd8f2', PK='#ff3fa4', GR='#2fbe5a'
 const f=rig(25.1,0,78.3,0,1)
 const top=drum(f,1.15,.26,'#1a1522','#34283f','#d9ff2e')
 const B=rig(25.1,top,78.3,0,1), {K,M,TU}=B
 const H=.16
 for(const sx of [-1,1])hoverPad(B,.5,sx*.38,H+.3,PK,CY,.65)
 hoverPad(B,-.45,0,H+.3,PK,CY,.85)
 K('post',-.45,.02,0,.4,.012,.4,CY,true);for(const sx of [-1,1])K('post',.5,.02,sx*.38,.3,.012,.3,CY,true)
 K('round',.0,H+.62,0,.62,.17,.34,LIME)
 K('round',-.12,H+.8,0,.28,.1,.22,CY)
 K('box',.45,H+.68,0,.3,.06,.5,LIME)
 K('tri',.68,H+.55,0,.5,.34,.4,LIME,false,0,PI/2,0)
 K('seed',.86,H+.7,.12,.06,.06,.06,'#fffbd0',true);K('seed',.86,H+.7,-.12,.06,.06,.06,'#fffbd0',true)
 K('box',-.3,H+.98,0,.06,.36,.3,CY,false,0,0,.15)
 for(const sx of [-1,1])K('box',0,H+.6,sx*.34,.7,.1,.03,PK,true)
 M([.42,H+.62,0],[.3,H+1.12,0],.04,GUN)
 M([.3,H+1.12,-.3],[.3,H+1.12,.3],.035,GUN)
 for(const sx of [-1,1]){
  K('seed',.3,H+1.12,sx*.33,.06,.06,.07,PK)
  K('box',-.72,H+.82,sx*.26,.55,.04,.14,sx>0?CY:LIME,false,0,sx*-.35,sx*.12)   // swept fins
  K('box',-.9,H+.66,sx*.1,.7,.03,.05,PK,true)
 }
 // speed streaks trailing back: long lit magenta and cyan bars
 for(let i=0;i<5;i++)K('box',-1.35-i*.0,H+.45+i*.13,(i%2?.5:-.5)*(i%3?.6:.25),1.1+i*.12,.03,.05,i%2?PK:CY,true)
 // green infinity ribbon on a pole behind the seat
 const lem=[];for(let i=0;i<=24;i++){const t=i*PI/12;lem.push([-.6,H+1.35+sin(2*t)*.13,cos(t)*.34])}
 TU(lem,.035,GR,false,true)
 M([-.5,H+.8,0],[-.6,H+1.25,0],.025,GUN)
 // padded bumper ring around the trike (younger riders): a loop of green tube
 const ring=[];for(let i=0;i<=20;i++){const t=i*PI/10;ring.push([cos(t)*1.0-.12,H+.3,sin(t)*.62])}
 TU(ring,.07,'#46d76e',false,true)
 for(let i=0;i<4;i++)K('seed',cos(i*PI/2+.4)*1.0-.12,H+.3,sin(i*PI/2+.4)*.62,.1,.1,.1,PK)
 // header: black board with the logo, the speed badge hung on its left edge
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
 ctx.sign('Turbo Shift  ·  Hover trike',25.1,.14,77.05,2.2,.18,'#08070c',0,'#d9ff2e')
}

// ===== R3 · Hover gear demo (Vehicles #18 Arc Forge, #21 Zoomkin, #23 Cloud Racers) ============================================================
function hoverGear(g){
 const CX=33.0, CZ=63.4, GL='#46d6ff'
 const f=rig(CX,0,CZ,0,1)
 const top=drum(f,2.3,.32,'#26233b','#3a3560',GL)
 const B=rig(CX,top,CZ,0,1), {K,M}=B
 // central totem: a column, a triangular header carrying the three logos, a cloud on top
 K('post',0,1.7,0,.12,3.4,.12,'#2b2742')
 for(let i=0;i<5;i++)K('post',0,.5+i*.6,0,.16,.04,.16,GL,true)
 const faces=[['arcforge',logoArcForge,0],['zoomkin',logoZoomkin,2*PI/3],['cloudracers',logoCloudRacers,4*PI/3]]
 for(const [k,fn,t] of faces){
  const rx=cos(t)*.42, rz=sin(t)*.42
  K('box',cos(t)*.4,2.3,sin(t)*.4,.05,.64,1.45,'#15131c',false,0,t,0)
  B.PL(g,k,1024,420,fn,cos(t)*.435,2.3,sin(t)*.435,1.4,.58,t)
 }
 // Cloud Racers (#23): a puff of cloud, a red ring, three little jets orbiting it
 for(const [x,y,z,r] of [[0,3.15,0,.34],[.28,3.08,.1,.24],[-.26,3.1,-.1,.26],[.05,3.0,.28,.2],[-.08,3.28,-.2,.2]])K('round',x,y,z,r,r*.8,r,'#ffffff')
 K('band',0,3.1,0,1.25,1.25,1.25,'#ff4a5e',true,PI/2)
 for(let j=0;j<3;j++){
  const t=j*2*PI/3+.5, R=1.25, y=3.0+(j-1)*.28
  const J=rig(CX+cos(t)*R,top+y,CZ+sin(t)*R,-t-PI/2,1.5)
  J.K('round',0,0,0,.34,.075,.075,'#ffffff');J.K('seed',.2,.05,0,.1,.06,.06,'#4aa8ff')
  J.K('box',-.02,0,0,.16,.025,.7,'#ffffff',false,0,.5,0);J.K('box',-.02,0,.32,.09,.03,.14,'#ff7a2a',false,0,.5,0);J.K('box',-.02,0,-.32,.09,.03,.14,'#ff7a2a',false,0,-.5,0)
  J.K('box',-.28,.1,0,.14,.16,.025,'#ff7a2a',false,0,0,-.3)
  ctx.beam([CX+cos(t)*R,top+y+.06,CZ+sin(t)*R],[CX+cos(t)*.05,top+y+.85,CZ+sin(t)*.05],.014,'#cfe8ff')
 }
 // Arc Forge hoverboard (#18): carbon deck, chrome rim, orange grip pads, lime glow at the nose; banked in the air
 {
  const A=rig(CX-1.15,top+1.0,CZ-1.25,.45,1.1,{roll:.26,pitch:.12}), {K:AK,M:AM}=A
  const dia=(lx,w,y,col,lit=false)=>AK('box',lx,y,0,w,.02,w,col,lit,0,PI/4,0)
  dia(.72,.5,.0,STEEL);dia(.72,.44,.025,'#1b1b22');dia(-.72,.4,0,STEEL);dia(-.72,.34,.025,'#1b1b22')
  AK('box',0,.0,0,1.5,.05,.5,STEEL);AK('box',0,.03,0,1.5,.03,.43,'#1b1b22')
  AK('box',.45,.052,0,.5,.015,.36,'#ff5a1f',false,0,PI/4,0);AK('box',-.55,.052,0,.3,.015,.2,'#ff5a1f',false,0,PI/4,0)
  AK('box',.45,.06,0,.2,.012,.02,'#9a2f10');AK('box',.45,.06,0,.02,.012,.2,'#9a2f10')
  AM([1.05,.045,0],[.5,.06,.0],.03,STEEL);AM([1.0,.055,0],[.45,.055,.14],.018,'#b8ff2a',true);AM([1.0,.055,0],[.45,.055,-.14],.018,'#b8ff2a',true)
  for(const [x,z] of [[.2,.19],[.2,-.19],[-.6,.12],[-.6,-.12],[.75,0]])AK('seed',x,.062,z,.02,.02,.02,STEEL)
  AK('post',0,-.12,0,.55,.02,.4,'#b8ff2a',true)
 }
 // Zoomkin hover scooter (#21): black deck and T-stem, orange edge, blue hub rings, white headlight
 {
  const Z=rig(CX+1.2,top+.62,CZ-1.15,PI-.5,1.15,{roll:-.12}), {K:ZK,M:ZM}=Z
  ZK('box',0,0,0,1.3,.07,.4,'#14141c');ZK('box',.7,0,0,.3,.07,.3,'#14141c',false,0,PI/4,0)
  ZK('box',-.7,.04,0,.14,.04,.36,'#14141c',false,0,0,.4)
  ZK('box',0,.042,.185,1.2,.012,.02,'#ff5a1f');ZK('box',0,.042,-.185,1.2,.012,.02,'#ff5a1f')
  ZK('box',.84,.01,0,.05,.05,.26,'#ffffff',true)
  for(const lx of [.5,-.5]){ZK('post',lx,-.06,0,.2,.03,.2,'#2f7bff',true);ZK('post',lx,-.08,0,.12,.02,.12,STEEL)}
  ZM([.5,.04,0],[.36,1.2,0],.04,'#14141c');ZM([.52,.04,.04],[.38,1.2,.04],.012,'#ff5a1f')
  ZM([.36,1.2,-.32],[.36,1.2,.32],.035,'#14141c')
  for(const sx of [-1,1])ZM([.36,1.2,sx*.2],[.36,1.2,sx*.34],.06,'#2a6cff')
  ZK('post',.0,-.2,0,.5,.012,.3,'#2f7bff',true)
 }
 ctx.sign('Hover gear  ·  Arc Forge · Zoomkin · Cloud Racers',CX,.18,CZ-2.34,3.6,.2,'#26233b',0,'#9fe8ff')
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

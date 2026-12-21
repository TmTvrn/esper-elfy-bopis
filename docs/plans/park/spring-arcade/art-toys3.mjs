// Art Room (#45) seat: art-toys3. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Products #286-287 Nightcrawler Club, #291-293 Peppermoon, #294-295 Archways, #298-300 Doodlevolt, #304-305 Ghoul Patrol,
// #306 Pop Ops Cloud Stack, #307 Pop Ops Rock Drop and #315-316 Oddbean Learning Goods.
// Groups are named by level: toys30 (y 0), toys31 (y 6, unused), toys32 (y 12.08). Rough blockout: flat colours, primitives and
// canvas plates drawn in code (no source image is copied). Presentation only: no layout.json item, stock row or schedule row is touched.
// Original names and art only: no humans, no Earth animals, no real marks, the Esper Elfy logo stays out.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'
import mgLogo from './logos/mothgoo-logo.png?inline'
import mgWord from './logos/mothgoo-word.png?inline'
import gpHead from './logos/ghoulpatrol-header.jpg?inline'      // N42, Neon study, O ring recentred to 65%/72%
import dvLid from './logos/doodlevolt-lid.jpg?inline'           // N43, 2.44:1
import pmHead from './logos/peppermoon-header.jpg?inline'       // N51, 2:1

const PI=Math.PI
const LV=ctx.D.levels
const F0=LV['0']+.08, F2=LV['2']+.08
const E=PI/2, S=0, N=PI, W=-PI/2            // plate angles: faces east, south, north, west

// ---- canvas plates -------------------------------------------------------------------------------------------------
const mats=new Map()
function canvasMat(key,cw,ch,draw,alpha=true){
 if(!mats.has(key)){
  const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
  draw(cv.getContext('2d'),cw,ch)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  mats.set(key,new T.MeshBasicMaterial({map:t,transparent:alpha,alphaTest:alpha?.04:0,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 }
 return mats.get(key)
}
// Runtime copies of two crops of the B1 Mothgoo master (logos/mothgoo-logo.png 512 px, mothgoo-word.png 256 px), inlined by Vite.
const loader=new T.TextureLoader(), texes=new Map()
function texture(url){
 if(!texes.has(url)){const t=loader.load(url,()=>globalThis.study?.draw?.());t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;texes.set(url,t)}
 return texes.get(url)
}
const FONT='"Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif'
const BLACK='"Arial Black","Trebuchet MS",Verdana,sans-serif'
const SERIF='Georgia,"Times New Roman",serif'
const rr=(a,x,y,w,h,r)=>{a.beginPath();a.moveTo(x+r,y);a.arcTo(x+w,y,x+w,y+h,r);a.arcTo(x+w,y+h,x,y+h,r);a.arcTo(x,y+h,x,y,r);a.arcTo(x,y,x+w,y,r);a.closePath()}
function star(a,cx,cy,r,r2,pts=5,rot=-PI/2){a.beginPath();for(let i=0;i<pts*2;i++){const rad=i%2?r2:r,an=rot+i*PI/pts;a.lineTo(cx+rad*cos(an),cy+rad*sin(an))};a.closePath()}
function bolt(a,x,y,s,c,o='#14101e'){a.beginPath();a.moveTo(x+.1*s,y-.5*s);a.lineTo(x-.28*s,y+.06*s);a.lineTo(x-.02*s,y+.06*s);a.lineTo(x-.14*s,y+.52*s);a.lineTo(x+.3*s,y-.1*s);a.lineTo(x+.04*s,y-.1*s);a.closePath();a.fillStyle=c;a.fill();if(o){a.lineWidth=s*.07;a.strokeStyle=o;a.lineJoin='round';a.stroke()}}

// ---- Nightcrawler Club (#286-287, B1 master): the logo and MOTHGOO lettering are cropped runtime PNGs (see build()); the creature is rebuilt
// from the master with an original alien glyph on its left wing in place of the master's skull. The pot and pack labels below stay drawn in code.
// Product labels: a goo pot top and the blister card art.
function ncFace(a,W,H){
 a.fillStyle='#34156b';a.fillRect(0,0,W,H)
 a.fillStyle='#8a3fe6';a.beginPath();a.ellipse(W/2,H*.62,W*.3,H*.28,0,0,tau);a.fill()
 a.strokeStyle='#b6f23a';a.lineWidth=H*.03;a.stroke()
 for(const [dx,dy,r] of [[-.12,.5,.07],[.12,.5,.07],[0,.42,.1]]){a.fillStyle='#d8ff3c';a.beginPath();a.arc(W*(.5+dx),H*dy,H*r,0,tau);a.fill();a.fillStyle='#14101e';a.fillRect(W*(.5+dx)-1.5,H*dy-H*r*.7,3,H*r*1.4)}
 a.strokeStyle='#b6f23a';a.lineWidth=H*.025;for(const s of [-1,1]){a.beginPath();a.moveTo(W*(.5+s*.1),H*.34);a.quadraticCurveTo(W*(.5+s*.2),H*.14,W*(.5+s*.3),H*.12);a.stroke()}
 a.fillStyle='#b6f23a';a.font=`900 ${H*.13}px ${BLACK}`;a.textAlign='center';a.fillText('MOTHGOO',W/2,H*.93,W*.9)
}
function ncCard(a,W,H){      // the master's blister card: plum card, lime keyline, crescent, stars, dripping title, clear moth blister, lime MOTHGOO
 a.fillStyle='#2a0b52';rr(a,0,0,W,H,H*.04);a.fill();a.strokeStyle='#b6f23a';a.lineWidth=H*.012;rr(a,H*.02,H*.02,W-H*.04,H-H*.04,H*.03);a.stroke()
 a.fillStyle='#d8ff6a';for(const [x,y] of [[.15,.2],[.85,.17],[.8,.34],[.18,.35]])star(a,W*x,H*y,H*.018,H*.006,4),a.fill()
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round';a.font=`900 ${H*.115}px ${FONT}`
 a.strokeStyle='#b6f23a';a.lineWidth=H*.02;a.strokeText('Nightcrawler',W/2,H*.11,W*.9);a.fillStyle='#8a3fe6';a.fillText('Nightcrawler',W/2,H*.11,W*.9)
 a.fillStyle='#4a2c62';rr(a,W*.3,H*.19,W*.4,H*.06,H*.01);a.fill();a.fillStyle='#b6f23a';a.font=`900 ${H*.05}px ${FONT}`;a.fillText('Club',W/2,H*.222)
 a.strokeStyle='rgba(220,200,255,.7)';a.lineWidth=H*.008;a.beginPath();a.moveTo(W*.3,H*.3);a.bezierCurveTo(W*.1,H*.3,W*.02,H*.5,W*.06,H*.68);a.bezierCurveTo(W*.1,H*.8,W*.3,H*.82,W*.5,H*.78);a.bezierCurveTo(W*.7,H*.82,W*.9,H*.8,W*.94,H*.68);a.bezierCurveTo(W*.98,H*.5,W*.9,H*.3,W*.7,H*.3);a.bezierCurveTo(W*.6,H*.34,W*.4,H*.34,W*.3,H*.3);a.stroke()
 a.fillStyle='#b6f23a';a.font=`900 ${H*.085}px ${BLACK}`;a.fillText('MOTHGOO',W/2,H*.9,W*.86)
}
// Footprints for the floor trail: two lime rings.
function prints(a,W,H){a.strokeStyle='#c8ff3c';a.lineWidth=H*.11;for(const x of [.3,.7]){a.beginPath();a.ellipse(W*x,H/2,W*.17,H*.3,0,0,tau);a.stroke()}}

// ---- Peppermoon (#292 logo: cream script on plum, navy moon disc, crimson poppy, stars) -------------------------------
function pmLogo(a,W,H){
 a.clearRect(0,0,W,H)
 a.fillStyle='#4a1f4a';rr(a,W*.03,H*.2,W*.94,H*.62,H*.1);a.fill()
 a.fillStyle='#16224f';a.beginPath();a.arc(W*.5,H*.3,H*.28,0,tau);a.fill()
 a.fillStyle='#f4ead2';a.beginPath();a.arc(W*.58,H*.27,H*.2,0,tau);a.fill();a.fillStyle='#16224f';a.beginPath();a.arc(W*.65,H*.24,H*.19,0,tau);a.fill()
 a.fillStyle='#f4ead2';star(a,W*.46,H*.22,H*.08,H*.015,4);a.fill()
 a.fillStyle='#c0305a';for(let i=0;i<6;i++){a.beginPath();a.ellipse(W*.35+H*.1*cos(i),H*.28+H*.1*sin(i),H*.09,H*.065,i,0,tau);a.fill()}
 a.fillStyle='#4a1f4a';a.beginPath();a.arc(W*.35,H*.28,H*.03,0,tau);a.fill()
 for(const [x,y] of [[.06,.5],[.94,.5],[.22,.15],[.8,.1]]){a.fillStyle='#d83a6e';star(a,W*x,H*y,H*.06,H*.015,4);a.fill()}
 a.fillStyle='#f4ead2';a.font=`italic 700 ${H*.46}px ${SERIF}`;a.textAlign='center';a.textBaseline='middle';a.fillText('Peppermoon',W*.5,H*.6,W*.88)
 a.fillStyle='#c0305a';a.fillRect(W*.2,H*.84,W*.6,H*.012)
}
function starTag(a,W,H){
 a.fillStyle='#8a6a2e';a.beginPath();a.arc(W/2,H/2,W*.48,0,tau);a.fill();a.fillStyle='#c9a24a';a.beginPath();a.arc(W/2,H/2,W*.42,0,tau);a.fill()
 a.fillStyle='#8a6a2e';star(a,W/2,H/2,W*.36,W*.08,8);a.fill();a.fillStyle='#e8c870';star(a,W/2,H/2,W*.3,W*.07,8);a.fill()
}

// ---- Archways (#294): chunky lime lettering, stone outline ----------------------------------------------------------
function awWord(a,W,H){
 a.fillStyle='#2b2f38';rr(a,0,0,W,H,H*.2);a.fill()
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round';a.font=`900 ${H*.66}px ${BLACK}`
 a.strokeStyle='#14161c';a.lineWidth=H*.16;a.strokeText('ARCHWAYS',W/2,H*.52,W*.92);a.fillStyle='#a8dd2a';a.fillText('ARCHWAYS',W/2,H*.52,W*.92)
 a.fillStyle='rgba(255,255,255,.28)';a.fillRect(W*.06,H*.26,W*.88,H*.04)
}
function awTag(a,W,H){a.fillStyle='#e8e4d8';rr(a,0,0,W,H,H*.2);a.fill();a.fillStyle='#2b2f38';a.font=`900 ${H*.3}px ${FONT}`;a.textAlign='center';a.textBaseline='middle';a.fillText('ROLLER BOT',W/2,H*.35,W*.9);a.font=`700 ${H*.2}px ${FONT}`;a.fillStyle='#e8751a';a.fillText('follows the path',W/2,H*.7,W*.9)}

// ---- Doodlevolt (#298/#299: black case, graffiti letters in every colour, lightning O, crown doodle) ------------------
function dvLogo(a,W,H){
 a.fillStyle='#0b0b10';a.fillRect(0,0,W,H)
 const cols=['#2e6af0','#ff7a1a','#25a2f4','#ec3f9a','#ffcf1a','#f0f0e0','#2cbf4a','#ff4f7b','#f5c01a']
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 const str='Doodlevolt',n=str.length
 a.font=`900 ${H*.5}px ${FONT}`
 let x=W*.07;const wd=[...str].map(c=>a.measureText(c).width);const tot=wd.reduce((u,v)=>u+v,0),k=Math.min(1,W*.86/tot);if(k<1){a.font=`900 ${H*.5*k}px ${FONT}`;for(let i=0;i<n;i++)wd[i]*=k}
 x=(W-wd.reduce((u,v)=>u+v,0))/2
 ;[...str].forEach((c,i)=>{const cx=x+wd[i]/2,cy=H*.5+((i%3)-1)*H*.025;a.save();a.translate(cx,cy);a.rotate(((i*5)%7-3)*.03)
  a.strokeStyle='#0b0b10';a.lineWidth=H*.12;a.strokeText(c,0,0);a.strokeStyle='#f0f0e0';a.lineWidth=H*.05;a.strokeText(c,0,0);a.fillStyle=cols[i%cols.length];a.fillText(c,0,0);a.restore();x+=wd[i]})
 bolt(a,W*.55,H*.45,H*.62,'#ffb31a','#0b0b10')
 // crown doodle and splatter
 a.strokeStyle='#ffcf1a';a.lineWidth=H*.025;a.lineCap='round';a.beginPath();a.moveTo(W*.22,H*.22);a.lineTo(W*.235,H*.1);a.lineTo(W*.26,H*.18);a.lineTo(W*.285,H*.07);a.lineTo(W*.31,H*.18);a.lineTo(W*.335,H*.1);a.lineTo(W*.35,H*.22);a.stroke()
 for(const [px,py,r,c] of [[.1,.2,5,'#ff7a1a'],[.9,.3,6,'#ec3f9a'],[.15,.72,6,'#25a2f4'],[.85,.75,5,'#2cbf4a'],[.5,.1,4,'#ffcf1a'],[.7,.9,4,'#ff7a1a']]){a.fillStyle=c;a.beginPath();a.arc(W*px,H*py,r,0,tau);a.fill()}
 a.fillStyle='#f0f0e0';a.font=`italic 700 ${H*.11}px ${FONT}`;a.fillText('Art Supplies',W*.55,H*.88,W*.4)
 a.strokeStyle='#ffcf1a';a.lineWidth=H*.02;a.beginPath();a.moveTo(W*.3,H*.94);a.quadraticCurveTo(W*.55,H*.9,W*.85,H*.94);a.stroke()
}
function dvSwatch(a,W,H,kind){
 a.fillStyle='#0f0f14';a.fillRect(0,0,W,H)
 if(kind==='crown'){a.strokeStyle='#ffcf1a';a.lineWidth=H*.07;a.lineCap='round';a.lineJoin='round';a.beginPath();a.moveTo(W*.3,H*.7);a.lineTo(W*.3,H*.3);a.lineTo(W*.4,H*.5);a.lineTo(W*.5,H*.2);a.lineTo(W*.6,H*.5);a.lineTo(W*.7,H*.3);a.lineTo(W*.7,H*.7);a.closePath();a.stroke()}
 else if(kind==='check'){bolt(a,W*.5,H*.5,H*.9,'#ff8a1a',null);a.strokeStyle='#ff8a1a';a.lineWidth=H*.06;a.lineCap='round';a.beginPath();a.moveTo(W*.2,H*.5);a.lineTo(W*.35,H*.72);a.lineTo(W*.8,H*.25);a.stroke()}
 else{a.fillStyle='#1d3fd0';a.fillRect(0,H*.1,W,H*.8);a.strokeStyle='#f0f0f0';a.lineWidth=H*.07;a.lineCap='round';for(let i=0;i<5;i++){a.beginPath();a.moveTo(W*.1,H*(.3+i*.1));a.quadraticCurveTo(W*.5,H*(.2+i*.12),W*.92,H*(.35+i*.09));a.stroke()}}
}

// ---- Ghoul Patrol (#304 logo: white ghost-shaped letters with lime drips on top, orange PATROL with a green eye for the O) --
function gpLogo(a,W,H){
 a.clearRect(0,0,W,H)
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 a.font=`900 ${H*.46}px ${FONT}`
 a.strokeStyle='#5a1da0';a.lineWidth=H*.13;a.strokeText('GHOUL',W*.5,H*.3,W*.86);a.strokeStyle='#14101e';a.lineWidth=H*.07;a.strokeText('GHOUL',W*.5,H*.3,W*.86)
 a.fillStyle='#f4f4f0';a.fillText('GHOUL',W*.5,H*.3,W*.86)
 for(const [x,l] of [[.2,.1],[.34,.16],[.5,.09],[.68,.14],[.8,.08]]){a.fillStyle='#8ef02a';rr(a,W*x,H*.42,W*.022,H*l,W*.011);a.fill();a.beginPath();a.arc(W*x+W*.011,H*(.42+l),W*.017,0,tau);a.fill()}
 a.font=`italic 900 ${H*.42}px ${FONT}`
 a.strokeStyle='#14101e';a.lineWidth=H*.12;a.strokeText('PATR',W*.34,H*.72,W*.5);a.strokeText('L',W*.84,H*.72,W*.16)
 a.fillStyle='#ff7a1a';a.fillText('PATR',W*.34,H*.72,W*.5);a.fillText('L',W*.84,H*.72,W*.16)
 // the O is an eye
 a.fillStyle='#ff7a1a';a.beginPath();a.arc(W*.65,H*.72,H*.19,0,tau);a.fill();a.fillStyle='#f4f4f0';a.beginPath();a.arc(W*.65,H*.72,H*.135,0,tau);a.fill()
 a.fillStyle='#2fcf4a';a.beginPath();a.arc(W*.65,H*.75,H*.085,0,tau);a.fill();a.fillStyle='#0b0b10';a.beginPath();a.arc(W*.65,H*.76,H*.04,0,tau);a.fill()
 for(const [x,y] of [[.06,.28],[.94,.3]]){a.fillStyle='#f4f4f0';a.beginPath();a.arc(W*x,H*y,H*.07,PI,tau);a.lineTo(W*x+H*.07,H*y+H*.1);a.lineTo(W*x,H*y+H*.06);a.lineTo(W*x-H*.07,H*y+H*.1);a.closePath();a.fill()}
}
// Night Sweep, redrawn: lime stencil capitals on a purple scanner strip with sweep ticks (replaces the plain white caps on grey).
function nsPlate(a,W,H){
 a.fillStyle='#14101e';rr(a,0,0,W,H,H*.2);a.fill();a.strokeStyle='#8ef02a';a.lineWidth=H*.06;rr(a,H*.05,H*.05,W-H*.1,H-H*.1,H*.16);a.stroke()
 a.fillStyle='#8ef02a';a.font=`900 ${H*.5}px ${BLACK}`;a.textAlign='center';a.textBaseline='middle';a.fillText('NIGHT SWEEP',W*.5,H*.46,W*.8)
 a.fillStyle='#5a1da0';for(let i=0;i<30;i++)a.fillRect(W*.09+i*W*.027,H*.78,W*.012,i%5===0?H*.14:H*.08)
}
function gpGhost(a,W,H){
 a.clearRect(0,0,W,H);const g=a.createRadialGradient(W/2,H*.4,2,W/2,H*.5,W*.5);g.addColorStop(0,'rgba(220,255,200,.95)');g.addColorStop(1,'rgba(120,255,90,.0)')
 a.fillStyle=g;a.beginPath();a.arc(W/2,H*.45,W*.46,0,tau);a.fill()
 a.fillStyle='#e8ffd8';a.beginPath();a.moveTo(W*.2,H*.9);a.lineTo(W*.2,H*.4);a.bezierCurveTo(W*.2,H*.1,W*.8,H*.1,W*.8,H*.4);a.lineTo(W*.8,H*.9)
 for(let i=0;i<4;i++)a.quadraticCurveTo(W*(.8-i*.15-.075),H*(i%2?.8:1),W*(.8-i*.15-.15),H*.9);a.closePath();a.fill()
 a.fillStyle='#1b3a22';a.beginPath();a.ellipse(W*.4,H*.42,W*.06,H*.09,0,0,tau);a.fill();a.beginPath();a.ellipse(W*.6,H*.42,W*.06,H*.09,0,0,tau);a.fill();a.beginPath();a.ellipse(W*.5,H*.62,W*.05,H*.07,0,0,tau);a.fill()
}

// ---- Pop Ops (#306/#307: cracked cream POP, red or lime OPS with a star in the O, steel sub-plate) ---------------------
function poLogo(a,W,H,sub,ops,oplate='#16224a'){
 a.clearRect(0,0,W,H)
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 a.font=`900 ${H*.52}px ${BLACK}`
 a.strokeStyle='#14101e';a.lineWidth=H*.12;a.strokeText('POP',W*.27,H*.34,W*.46);a.fillStyle='#efe4cc';a.fillText('POP',W*.27,H*.34,W*.46)
 a.strokeStyle=oplate;a.lineWidth=H*.12;a.strokeText('OPS',W*.73,H*.34,W*.46);a.strokeStyle='#14101e';a.lineWidth=H*.12;a.strokeText('OPS',W*.73,H*.34,W*.46);a.fillStyle=ops;a.fillText('OPS',W*.73,H*.34,W*.46)
 // crack lines and the star in the first O of OPS
 a.strokeStyle='rgba(60,40,20,.55)';a.lineWidth=2.5;a.beginPath();a.moveTo(W*.1,H*.2);a.lineTo(W*.16,H*.34);a.lineTo(W*.13,H*.46);a.moveTo(W*.3,H*.15);a.lineTo(W*.33,H*.3);a.stroke()
 a.fillStyle='#14101e';star(a,W*.545,H*.34,H*.09,H*.035,5);a.fill()
 a.fillStyle='#16224a';rr(a,W*.2,H*.66,W*.6,H*.24,H*.05);a.fill();a.strokeStyle='#8f98ab';a.lineWidth=H*.025;a.stroke()
 a.fillStyle='#efe4cc';a.font=`900 ${H*.15}px ${BLACK}`;a.fillText(sub,W*.5,H*.78,W*.54)
}
function poStarTop(a,W,H){a.clearRect(0,0,W,H);a.fillStyle='#8a1010';a.beginPath();a.arc(W/2,H/2,W*.48,0,tau);a.fill();a.fillStyle='#e03030';a.beginPath();a.arc(W/2,H/2,W*.42,0,tau);a.fill();a.fillStyle='#ffd23a';star(a,W/2,H/2,W*.3,W*.12,5);a.fill()}
function poStarBall(a,W,H){a.clearRect(0,0,W,H);a.fillStyle='#9be02a';star(a,W/2,H/2,W*.48,W*.2,5);a.fill();a.strokeStyle='#4a7a10';a.lineWidth=W*.04;a.lineJoin='round';a.stroke()}
function poSmileStar(a,W,H){
 a.clearRect(0,0,W,H);a.fillStyle='#a8dd2a';star(a,W/2,H*.56,W*.5,W*.23,5);a.fill();a.strokeStyle='#6a9a14';a.lineWidth=W*.03;a.lineJoin='round';a.stroke()
 a.strokeStyle='#1c2a0c';a.lineWidth=W*.028;a.lineCap='round'
 for(const x of [.4,.6]){a.beginPath();a.arc(W*x,H*.5,W*.035,PI*1.1,PI*1.9);a.stroke()}
 a.beginPath();a.arc(W*.5,H*.58,W*.1,.1,PI-.1);a.closePath();a.fillStyle='#1c2a0c';a.fill()
}
function poPlacard(a,W,H){
 a.fillStyle='#16224a';rr(a,0,0,W,H,H*.12);a.fill();a.strokeStyle='#e03030';a.lineWidth=H*.05;a.stroke()
 a.fillStyle='#efe4cc';a.textAlign='center';a.textBaseline='middle';a.font=`900 ${H*.28}px ${BLACK}`;a.fillText('WORKING SAMPLE',W/2,H*.3,W*.9)
 a.font=`700 ${H*.17}px ${FONT}`;a.fillStyle='#ffd23a';a.fillText('1 CRANK THE STACK DOWN   2 PRESS THE STAR',W/2,H*.6,W*.94)
 a.fillStyle='#8f98ab';a.fillText('STAND CLEAR, IT POPS UP',W/2,H*.83,W*.9)
}

// ---- Oddbean Learning Goods (#315): cream tray, each letter a different tactile slider ------------------------------
function obPanel(a,W,H){
 a.fillStyle='#efe6d0';rr(a,0,0,W,H,H*.05);a.fill();a.strokeStyle='#d8cdb0';a.lineWidth=H*.02;a.stroke()
 a.fillStyle='#f6efdc';rr(a,W*.04,H*.2,W*.92,H*.44,H*.04);a.fill()
 const L=[['O','#7a2f84'],['d','#1a9c8c'],['d','#f26a1f'],['b','#2a5ad6'],['e','#f5c21a'],['a','#d83a62'],['n','#1a9c8c']]
 a.textAlign='center';a.textBaseline='alphabetic';a.lineJoin='round';a.font=`900 ${H*.4}px ${FONT}`
 L.forEach(([c,col],i)=>{const x=W*(.13+i*.123);a.strokeStyle='rgba(0,0,0,.25)';a.lineWidth=H*.04;a.strokeText(c,x+3,H*.6+3);a.fillStyle=col;a.fillText(c,x,H*.6);a.strokeStyle='rgba(255,255,255,.4)';a.lineWidth=H*.01;a.strokeText(c,x-2,H*.585)})
 // slider slots and beads
 for(const [x,c] of [[.1,'#f5c21a'],[.23,'#f26a1f'],[.36,'#d83a62'],[.49,'#2a5ad6'],[.62,'#d83a62'],[.75,'#f26a1f'],[.88,'#f5c21a']]){a.fillStyle='rgba(0,0,0,.18)';rr(a,W*x-4,H*.26,8,H*.3,4);a.fill();a.fillStyle=c;a.beginPath();a.arc(W*x,H*(.32+((x*13)%.1)*2),H*.04,0,tau);a.fill()}
 a.fillStyle='#f6efdc';rr(a,W*.05,H*.72,W*.9,H*.2,H*.1);a.fill();a.strokeStyle='#d8cdb0';a.stroke()
 const cols=['#7a2f84','#1a9c8c','#f26a1f','#2a5ad6','#f5c21a','#d83a62']
 a.font=`900 ${H*.11}px ${FONT}`;a.textBaseline='middle';a.textAlign='left'
 const str='LEARNING GOODS';let tw=0;const ws=[...str].map(c=>a.measureText(c).width+H*.012);tw=ws.reduce((u,v)=>u+v,0);let x=W*.5-tw/2+W*.03;[...str].forEach((c,k)=>{a.fillStyle=cols[k%6];a.fillText(c,x,H*.82);x+=ws[k]})
 a.fillStyle='#1a9c8c';a.beginPath();a.arc(W*.1,H*.82,H*.05,0,tau);a.fill();a.fillStyle='#f26a1f';a.beginPath();a.arc(W*.1,H*.82,H*.028,0,tau);a.fill()
 a.fillStyle='#7a2f84';a.beginPath();a.arc(W*.9,H*.82,H*.045,0,tau);a.fill();a.fillStyle='#f5c21a';a.beginPath();a.arc(W*.9,H*.82,H*.022,0,tau);a.fill()
}

// ---- small plates and headers -----------------------------------------------------------------------------------------
function header(a,W,H,txt,fg,bg,rim,sub){
 a.fillStyle=bg;rr(a,0,0,W,H,H*.18);a.fill();a.lineWidth=H*.07;a.strokeStyle=rim;a.stroke()
 a.fillStyle=fg;a.textAlign='center';a.textBaseline='middle';a.font=`900 ${H*(sub?.5:.62)}px ${BLACK}`
 a.fillText(txt,W*.5,H*(sub?.38:.52),W*.9)
 if(sub){a.font=`700 ${H*.22}px ${FONT}`;a.fillStyle=rim;a.fillText(sub,W*.5,H*.76,W*.9)}
}

export default function build(){
 const {put,box,beam,tube}=ctx
 const geoSph=new T.SphereGeometry(1,18,12), geoCube=new T.BoxGeometry(1,1,1), geoCone=new T.ConeGeometry(1,1,16,1,true)
 const glass=(c,o=.35)=>new T.MeshStandardMaterial({color:c,transparent:true,opacity:o,roughness:.12,depthWrite:false,side:T.DoubleSide})
 const glow=(c,o=.3)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide})
 let G
 const lvl=k=>{G=ctx.group(k);return G}
 const M=(geo,mat,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.copy(V(x,y,z));m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);G.add(m);return m}
 // A cone from base centre (a) up to its apex (b), open ended: used for light beams.
 const cone=(a,b,r,mat)=>{
  const u=V(...b).sub(V(...a)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.clone().normalize())
  const m=new T.Mesh(geoCone,mat);m.position.copy(V(...a.map((v,i)=>(v+b[i])/2)));m.scale.set(r,u.length(),r);m.quaternion.copy(q);G.add(m);return m}
 const plate=(key,cw,ch,draw,x,y,z,w,h,angle)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),canvasMat(key,cw,ch,draw));o.position.copy(V(x,y,z));o.rotation.y=angle;G.add(o);return o}
 const imgPlane=(url,x,y,z,w,h,angle)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture(url),side:T.FrontSide}));o.position.copy(V(x,y,z));o.rotation.y=angle;G.add(o);return o}
 const flat=(key,cw,ch,draw,x,y,z,w,h,spin=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),canvasMat(key,cw,ch,draw));o.position.copy(V(x,y,z));o.rotation.set(-PI/2,0,spin);G.add(o);return o}
 // A display frame: local a runs to the viewer's right along the wall, d runs out from the wall, y is height above the floor fy.
 function disp(ox,oz,face,fy){
  const sw=face==='E'||face==='W'
  const X=(a,d)=>face==='E'?ox+d:face==='W'?ox-d:face==='N'?ox-a:ox+a
  const Z=(a,d)=>face==='E'?oz+a:face==='W'?oz-a:face==='N'?oz+d:oz-d
  const ang={E,W,N,S}[face]
  return {X,Z,ang,fy,
   b:(a,d,y,wa,wd,h,c,lit=false)=>box(X(a,d),fy+y+h/2,Z(a,d),sw?wd:wa,h,sw?wa:wd,c,0,0,0,lit),
   p:(a,d,y,r,h,c,lit=false)=>put('post',X(a,d),fy+y+h/2,Z(a,d),r,h,r,c,0,0,0,lit),                 // upright cylinder from y up
   s:(kind,a,d,y,rx,ry,rz,c,lit=false,rot=[0,0,0])=>put(kind,X(a,d),fy+y,Z(a,d),sw?rz:rx,ry,sw?rx:rz,c,rot[0],rot[1],rot[2],lit),
   bm:(a0,d0,y0,a1,d1,y1,r,c,lit=false)=>beam([X(a0,d0),fy+y0,Z(a0,d0)],[X(a1,d1),fy+y1,Z(a1,d1)],r,c,lit),
   w:(a,d,y)=>[X(a,d),fy+y,Z(a,d)],
   pl:(key,cw,ch,draw,a,d,y,w,h)=>plate(key,cw,ch,draw,X(a,d),fy+y,Z(a,d),w,h,ang),
   pl2:(url,a,d,y,w,h)=>imgPlane(url,X(a,d),fy+y,Z(a,d),w,h,ang),
   fl:(key,cw,ch,draw,a,d,y,w,h,spin=0)=>flat(key,cw,ch,draw,X(a,d),fy+y,Z(a,d),w,h,spin),
   tb:(pts,r,c,lit,smooth)=>tube(pts.map(([a,d,y])=>[X(a,d),fy+y,Z(a,d)]),r,c,lit,smooth),
   cn:(a0,d0,y0,a1,d1,y1,r,mat)=>cone([X(a0,d0),fy+y0,Z(a0,d0)],[X(a1,d1),fy+y1,Z(a1,d1)],r,mat)}
 }
 const LIME='#b6f23a', PUR='#8a3fe6', DPUR='#34156b', NIGHT='#1d0d3d'
 // Placements (plan metres; face = the way the viewer looks away from the wall, E/W/N/S)
 const PEP={x:24.75,z:36.25,face:'S'}, ARCH={x:17.4,z:3.1,face:'N'}, DOODLE={x:-12.05,z:54.56,face:'S'}   /* moved north to the S2/W run front so it no longer hides the Print Shop art counter */, GHOUL={x:-4.55,z:75.2,face:'W'}
 const CLOUD={x:32.85,z:41.2,face:'S'}, ROCK={x:32.95,z:79.1,face:'S'}, ODD={x:-3.83,z:66.7,face:'E',y:2.0}

 // =====================================================================================================================
 //  #286-287 NIGHTCRAWLER CLUB: Mothgoo, a goo creature replaces the flashlight. Level 0, outside the Goo Sluice.
 //  East exterior face of the sluice screen (x -28.15), facing east into the concourse, z 32.5..35.5. Back to back with the
 //  Mutation Station wall display (interior side), so the goo area reads through the wall.
 // =====================================================================================================================
 lvl('toys30')
 {
  const d=disp(-28.0,34.0,'E',F0)
  d.b(0,0,.25,3.0,.06,2.8,'#2a1258')                                                  // purple card backboard
  d.b(0,.02,.2,3.04,.1,.06,DPUR);d.b(0,.02,3.0,3.04,.1,.06,DPUR)                       // top and bottom rails
  d.b(0,.07,2.97,3.0,.03,.03,LIME,true)                                               // UV lime strip along the top
  d.b(0,.075,1.965,1.94,.02,.97,'#2a0b52')                                            // card-coloured backing under the logo
  d.pl2(mgLogo,0,.09,2.45,1.9,1.9*252/512)                                             // #287 logo art (cropped from the B1 master), natural aspect
  // plinth and the creature
  d.b(0,.1,0,1.1,.75,.62,'#2a1258');d.b(0,.1,.62,1.16,.8,.05,'#3e1c80')
  d.b(0,.5,.12,1.04,.02,.05,LIME,true)
  d.b(0,.485,.235,.98,.01,.25,'#1d0d3d');d.b(0,.482,.225,1.0,.006,.27,PUR)               // MOTHGOO lettering plate (plum, violet rim)
  d.pl2(mgWord,0,.495,.36,.9,.9*55/256)                                                 // #286 MOTHGOO bubble lettering, natural aspect

  // ---- the Mothgoo creature, rebuilt from the B1 master (blister card art). Built in a local frame: x = a (along the wall), y = height
  // above the floor tile, z = d (out from the wall). One master pixel is MS metres; (px, py) are master pixels, so the model reads like the art:
  // a clear clamshell outline, translucent purple wings with lime feather stripes, drips and veins, an alien glyph (not a skull) on the left wing,
  // a lime lightning bolt on the right, a fluffy three-eyed purple ruff, a pale segmented abdomen and feathered lime antennae with a lure bulb.
  {
   const MS=.00141, Y0=.70, D0=.2
   const px=x=>(x-512)*MS, py=y=>Y0+(1260-y)*MS
   const root=new T.Group();root.position.copy(V(d.X(0,0),F0,d.Z(0,0)));root.rotation.y=d.ang;G.add(root)
   const L=(geo,mat,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);root.add(m);return m}
   const gl=(c,o,em,ei=.55)=>new T.MeshStandardMaterial({color:c,transparent:true,opacity:o,roughness:.25,emissive:em,emissiveIntensity:ei,depthWrite:false,side:T.DoubleSide})
   const bas=(c,o=1)=>new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o>=1,side:T.DoubleSide})
   const wingM=gl('#8a3fe6',.7,'#4a14a0'), foreM=gl('#5c22b0',.78,'#3a0f80'), clearM=gl('#e2d4ff',.12,'#8a6ad0',.2), bodyM=gl('#e4f58a',.82,'#8aa818'), ruffM=gl('#b46cf0',.92,'#6a2cc0')
   const limeM=bas('#b6f23a'), limeHi=bas('#e8ff5a'), blk=bas('#14101e'), rimM=bas('#c58bff',.85), haloM=bas('#b6f23a',.28), bubM=bas('#f4ecff',.38)
   const sph=geoSph
   // smooth closed outline through master pixels (mirrored for the right-hand side), as a 2D point list in the local x,y plane
   const outline=(pts,sd,n=90)=>{const c=new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(px(sd<0?x:1024-x),py(y),0)),true,'centripetal');return c.getPoints(n).slice(0,-1)}
   const fill=(pts2,mat,z)=>{const sh=new T.Shape(pts2.map(p=>new T.Vector2(p.x,p.y)));const m=new T.Mesh(new T.ShapeGeometry(sh),mat);m.position.z=z;root.add(m);return m}
   const rim=(pts2,r,mat,z)=>{const c=new T.CatmullRomCurve3(pts2.map(p=>new T.Vector3(p.x,p.y,z)),true);const m=new T.Mesh(new T.TubeGeometry(c,pts2.length*2,r,5,true),mat);root.add(m);return m}
   const rod=(pts,r,mat,z,n=24)=>{const c=new T.CatmullRomCurve3(pts.map(([x,y,zz=0])=>new T.Vector3(px(x),py(y),z+zz)));const m=new T.Mesh(new T.TubeGeometry(c,n,r,6,false),mat);root.add(m);return c}
   // 1. clear clamshell: the blister silhouette around the whole creature, a faint pane with a lilac rim
   const shellHalf=[[330,525],[245,555],[205,660],[135,775],[62,900],[48,1050],[72,1190],[170,1282],[330,1288],[430,1252],[512,1238]]
   const shellL=outline(shellHalf.concat(shellHalf.slice(0,-1).reverse().map(([x,y])=>[1024-x,y]),[[512,612]]),-1,160)
   fill(shellL,clearM,D0-.05);rim(shellL,.006,rimM,D0-.05)
   // 2. wings, one per side: main membrane, darker inner forewing, lime feather stripes, drips, bubbles, glyph or bolt
   const mainW=[[440,765],[340,742],[235,770],[145,845],[88,945],[72,1048],[88,1140],[135,1178],[215,1165],[300,1172],[372,1135],[418,1030],[442,900]]
   const foreW=[[440,785],[395,800],[318,880],[285,990],[300,1085],[345,1115],[390,1050],[425,930]]
   let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
   for(const sd of [-1,1]){
    const X=x=>px(sd<0?x:1024-x), sgn=sd<0?1:-1
    const mp=outline(mainW,sd);fill(mp,wingM,D0);rim(mp,.007,rimM,D0+.004)
    const fp=outline(foreW,sd,60);fill(fp,foreM,D0+.02);rim(fp,.004,rimM,D0+.024)
    // veins: lilac ribs fanning from the shoulder
    for(const [ex,ey] of [[130,900],[110,1010],[170,1120],[300,1140],[240,830]])rod([[sd<0?440:584,790],[sd<0?(440+ex)/2:1024-(440+ex)/2,(790+ey)/2-14],[sd<0?ex:1024-ex,ey]],.0035,rimM,D0+.012,12)
    // lime feather stripes: two fanned rows of four slanted ovals
    for(const [row,cy] of [[0,968],[1,1064]])for(let i=0;i<4;i++){
     const cx=165+i*42+row*-8, lean=-.5*sgn
     L(sph,limeM,X(cx),py(cy+(i%2)*6-i*3),D0+.03,.02,.05,.004,0,0,lean)
     L(sph,limeHi,X(cx),py(cy-(row?8:12)+(i%2)*6-i*3),D0+.032,.004,.024,.004,0,0,lean)}
    // drips: lime teardrops hanging below the lower edge
    for(const [dx,dy,len] of [[128,1176,64],[205,1170,38],[330,1170,56],[385,1130,26]]){
     const top=py(dy-6),bot=py(dy+len)
     L(new T.CylinderGeometry(.007,.012,top-bot,6),limeM,X(dx),(top+bot)/2,D0+.03)
     L(sph,limeM,X(dx),bot+.004,D0+.03,.019,.027,.016)
     L(sph,limeHi,X(dx)+.004*sgn,bot+.01,D0+.04,.005,.008,.004)}
    // bubbles beaded on the membrane
    for(let i=0;i<16;i++){const bx=90+rnd()*300,by=1030+rnd()*130,r=(3+rnd()*5)*MS*1.4;L(sph,bubM,X(bx),py(by),D0+.035,r,r,r*.6)}
   }
   // alien glyph on the LEFT wing (in place of the master's skull): a round lime head, three dark eyes, two curled antennae, three tendrils
   {const gx=px(292),gy=py(872)
    L(sph,limeM,gx,gy,D0+.04,.047,.05,.01);L(sph,limeM,gx,gy-.052,D0+.04,.03,.02,.008)
    for(const [ex,ey,r] of [[-.02,.004,.0085],[.02,.004,.0085],[0,.026,.0095]])L(sph,blk,gx+ex,gy+ey,D0+.052,r,r*1.3,.004)
    for(const s2 of [-1,1]){const c=new T.CatmullRomCurve3([new T.Vector3(gx+s2*.022,gy+.044,D0+.042),new T.Vector3(gx+s2*.045,gy+.07,D0+.042),new T.Vector3(gx+s2*.07,gy+.062,D0+.042)]);root.add(new T.Mesh(new T.TubeGeometry(c,8,.0045,5,false),limeM))}
    for(const dx of [-.02,0,.02]){L(new T.CylinderGeometry(.004,.007,.04,5),limeM,gx+dx,gy-.082,D0+.04)}}
   // lime lightning bolt on the RIGHT wing
   {const bx=px(1024-292),by=py(862),b=new T.Shape();[[.012,.07],[-.035,-.005],[-.004,-.005],[-.02,-.07],[.034,.012],[.004,.012]].forEach(([x,y],i)=>i?b.lineTo(bx+x*1.2,by+y*1.2):b.moveTo(bx+x*1.2,by+y*1.2))
    const m=new T.Mesh(new T.ShapeGeometry(b),limeHi);m.position.z=D0+.04;root.add(m)}
   // 3. pale segmented abdomen (translucent lime) with a bright core, and curling goo tendril legs
   {const hw=[92,100,100,92,78,56];for(let i=0;i<6;i++)L(sph,bodyM,px(512),py(885+i*56),D0+.07,hw[i]*MS,33*MS,40*MS)
    L(sph,haloM,px(512),py(1030),D0+.1,.055,.2,.03)
    for(let i=0;i<10;i++){const r=(4+rnd()*4)*MS*1.4;L(sph,bubM,px(450+rnd()*124),py(900+rnd()*270),D0+.115,r,r,r)}
    const legs=[[[446,925],[412,955],[392,1010],[392,1085]],[[452,985],[425,1030],[420,1100],[432,1150]],[[470,1030],[455,1090],[470,1150],[480,1195]]]
    for(const sd of [-1,1])for(const lg of legs){const pts=lg.map(([x,y])=>[sd<0?x:1024-x,y,.09]);rod(pts,.0085,gl('#dff27a',.86,'#7a9a10'),D0,16);const e=pts[pts.length-1];L(sph,bas('#d5ee6a'),px(e[0]),py(e[1]),D0+.09,.012,.012,.012)}}
   // 4. head: fluffy purple ruff, three vertical-slit lime eyes, lilac muzzle
   {const cx=px(512),cy=py(725)
    for(let i=0;i<12;i++){const an=i*tau/12;L(sph,ruffM,cx+sin(an)*.1,cy+cos(an)*.09,D0+.1,.037,.032,.03,0,0,-an)}
    L(sph,gl('#9f4fe0',.95,'#5a1ca8'),cx,cy,D0+.125,.1,.09,.04)
    L(sph,gl('#c9a0ff',.95,'#8a5ad8'),px(508),py(776),D0+.17,.044,.03,.022);L(sph,gl('#c9a0ff',.95,'#8a5ad8'),px(509),py(800),D0+.17,.016,.036,.012)
    for(const [ex,ey,r] of [[458,732,1],[512,720,1.1],[560,740,1]]){const e=L(sph,limeHi,px(ex),py(ey),D0+.19,.024*r,.032*r,.012);L(new T.BoxGeometry(1,1,1),blk,px(ex),py(ey),D0+.2,.004,.04*r,.004)}
    // fluff tufts on the ruff
    for(let i=0;i<7;i++){const an=-1.2+i*.4;L(sph,ruffM,cx+sin(an)*.115,cy+.07+cos(an)*.06,D0+.11,.022,.022,.02)}}
   // 5. feathered lime antennae; the right one dips into a glowing lure bulb
   {const frond=(pts,tip)=>{const c=rod(pts,.007,bas('#9fdc2a'),D0+.1,24)
     const n=9;for(let k=1;k<=n;k++){const t=k/(n+1)*.97,p=c.getPoint(t),tg=c.getTangent(t),ang=Math.atan2(tg.y,tg.x),len=(1-.45*t)*.095
      for(const s2 of [-1,1])L(sph,bas(k%2?'#b6f23a':'#a2dc2a'),p.x+cos(ang+s2*.95)*len*.5,p.y+sin(ang+s2*.95)*len*.5,p.z,len*.5,.0048,.003,0,0,ang+s2*.95)}
     return c}
    frond([[440,648],[385,602],[318,582],[266,596]]);frond([[586,648],[645,600],[712,570],[742,590]])
    rod([[712,570],[748,580],[760,612],[748,650]],.0035,bas('#9fdc2a'),D0+.1,12)
    L(sph,haloM,px(742),py(670),D0+.11,.058,.058,.05);L(sph,limeHi,px(742),py(670),D0+.115,.034,.04,.03)}
   // low lip on the plinth edge keeps the goo from sliding off
   d.b(0,.47,.67,1.16,.02,.05,'#c8ced6')
  }

  // product line left: Mothgoo pots on two wall shelves
  for(const y of [.85,1.3]){d.b(-1.1,.2,y,.8,.3,.03,'#3e1c80');d.b(-1.1,.07,y-.1,.8,.02,.1,DPUR);d.b(-1.1,.35,y,.8,.02,.03,LIME,true)
   for(let i=0;i<3;i++){const a=-1.35+i*.25;d.p(a,.22,y+.03,.075,.085,PUR);d.p(a,.22,y+.115,.08,.025,LIME);d.pl('ncface',256,256,ncFace,a,.3,y+.075,.11,.11)}}
  d.pl('ncshelfl',640,100,(a,w,h)=>header(a,w,h,'GLOW GOO POTS','#b6f23a','#1d0d3d','#8a3fe6'),-1.1,.33,1.62,.8,.12)
  // product line right: blister wing packs on a peg rail with a creature in each
  d.b(1.1,.04,.95,.85,.03,.03,'#c8ced6');d.b(1.1,.04,1.45,.85,.03,.03,'#c8ced6')
  for(const y of [.95,1.45])for(let i=0;i<3;i++){const a=.83+i*.27
   d.pl('nccard',256,384,ncCard,a,.1,y+.03,.24,.36)
   for(const sd of [-1,1]){d.s('round',a+sd*.052,.13,y+.01,.05,.045,.012,'#8a45e8');d.s('seed',a+sd*.055,.14,y,.012,.026,.006,LIME,true);d.s('seed',a+sd*.04,.14,y+.025,.01,.02,.006,LIME,true)}
   d.s('round',a,.14,y,.016,.042,.014,'#e4f58a',true);d.s('round',a,.14,y+.045,.018,.016,.014,'#8a45e8');d.s('seed',a,.16,y+.047,.008,.01,.004,'#e8ff5a',true)
   M(geoCube,glass('#e2d4ff',.2),d.X(a,.165),F0+y+.01,d.Z(a,.165),.006,.17,.16)      // clear blister over the moth
   d.b(a,.05,y+.33,.02,.03,.04,'#c8ced6')}
  d.pl('ncshelfr',640,100,(a,w,h)=>header(a,w,h,'WING PACKS','#b6f23a','#1d0d3d','#8a3fe6'),1.1,.08,1.9,.8,.12)
  // creepy floor trail: lime double-ring footprints wander from the concourse to the plinth
  for(const [a,dd,sp] of [[.9,2.2,.5],[.55,1.95,-.3],[.5,1.7,.4],[.2,1.5,-.4],[.25,1.25,.3],[0,1.05,-.2]])
   d.fl('ncprints',256,128,prints,a,dd,.012,.4,.22,sp+(d.ang===E?PI/2:0))
 }

 // =====================================================================================================================
 //  #291-293 PEPPERMOON: a dangling backpack charm (#292 logo kept, #293 retired). Level 2 (Attic), by the backpacks.
 //  A small charm tower: a mini navy daypack with the velvet moon charm clipped to its zip pull, more charms on arms above.
 // =====================================================================================================================
 lvl('toys32')
 {
  const d=disp(PEP.x,PEP.z,PEP.face,F2)
  const VEL='#7a1a3a', CREAM='#f4ead2', BRASS='#c9a24a', NAVY='#16224f'
  d.p(0,.3,0,.3,.05,VEL);d.p(0,.3,.05,.22,.03,'#5a1030')                                 // velvet base disc
  d.p(0,.3,.08,.022,1.645,BRASS)                                                         // brass pole (seated into header at 1.72)
  d.b(0,.3,1.72,.82,.05,.46,NAVY);d.b(0,.3,1.72,.86,.03,.5,'#0c1233')                   // header board (faces the aisle)
  d.pl2(pmHead,0,.34,1.95,.8,.4)
  // tiny daypack on a ledge, with the charm dangling from its zip pull
  d.b(0,.3,.82,.56,.36,.04,'#d8c9a8')                                                    // ledge (0.82..0.86, supports daypack and lower charm)
  d.b(0,.3,.86,.26,.14,.3,'#2c4aa0');d.b(0,.3,.86,.2,.03,.16,'#3a5cc0');d.b(0,.3,.97,.14,.03,.16,'#3a5cc0')
  d.b(-.1,.3,.9,.025,.14,.2,'#0c1233');d.b(.1,.3,.9,.025,.14,.2,'#0c1233')              // straps
  d.b(0,.3,1.12,.08,.03,.02,'#0c1233')
  d.s('seed',0,.38,1.0,.012,.012,.012,BRASS)
  // charm builder: velvet pouch, cream crescent light, brass clip and star medallion on a chain
  const charm=(a,dd,y)=>{
   d.s('seed',a,dd,y-.02,.012,.018,.012,BRASS)                                          // clip
   d.bm(a,dd,y-.03,a,dd,y-.11,.004,BRASS)
   d.s('round',a,dd,y-.2,.075,.085,.075,VEL);d.s('round',a,dd,y-.21,.06,.075,.06,'#a02a52')     // pouch
   // crescent: a cream disc with the pouch colour biting a round bite out of it
   d.s('seed',a,dd+.058,y-.2,.056,.056,.02,'#fff1c4',true);d.s('seed',a+.022,dd+.07,y-.195,.05,.05,.02,'#8a2040')
   d.s('seed',a+.018,dd+.07,y-.2,.016,.016,.01,'#ffd68a',true)                          // warm glow in the hollow
   d.bm(a,dd,y-.28,a,dd,y-.34,.004,BRASS)
   d.pl('pmstar',128,128,starTag,a,dd+.012,y-.39,.1,.1)
  }
  for(const [a,y] of [[-.28,1.52],[.28,1.38],[0,1.22]]){d.bm(0,.3,y+.02,a,.3,y+.02,.012,BRASS);d.s('seed',a,.3,y+.02,.02,.02,.02,BRASS);charm(a,.3,y)}
  d.s('seed',0,.3,1.725,.03,.03,.03,BRASS)
  charm(-.12,.38,.82)
  d.bm(0,.3,.28,0,.495,.28,.01,BRASS)                                                    // standoff rod supporting front placard
  d.pl('pmplate',640,110,(a,w,h)=>header(a,w,h,'BACKPACK CHARMS','#f4ead2','#4a1f4a','#c0305a','MOON LIGHT AND STAR TAG'),0,.5,.28,.6,.1)
 }

 // =====================================================================================================================
 //  #294-295 ARCHWAYS: the small roller robot cropped from the tiles scene, standalone on a plinth (#295 badge is reference only).
 //  Level 2, Paper houses (A3S) beside the Archways tile peg (A3S/E).
 // =====================================================================================================================
 {
  const d=disp(ARCH.x,ARCH.z,ARCH.face,F2)
  d.b(0,.3,0,.9,.6,.56,'#6e707a');d.b(0,.3,.56,.96,.66,.05,'#4a4c56')                   // stone plinth (body 0..0.56, front d=0.60; cap 0.56..0.61, front d=0.63)
  d.b(0,.3,.61,.9,.58,.02,'#7ab648')                                                      // moss top (0.61..0.63; top surface = 0.63 m)
  d.b(0,.604,.205,.75,.008,.15,'#2b2f38');d.pl('awword',768,160,awWord,0,.612,.28,.8,.17)
  d.b(.22,.604,.058,.27,.008,.084,'#c8c2b4');d.pl('awtag',384,128,awTag,.22,.612,.1,.3,.1)
  // winding stone path across the top (0.63..0.642), staying inside the moss and clear of the grounded wheels
  for(let i=0;i<5;i++){const a=-.32+i*.14,dd=.12+i*.1+sin(i*1.3)*.05;d.b(a,dd+.05,.63,.15,.12,.012,'#d8d2c0')}
  // N50 remodel (geometry, Neon study as the modelling reference; #294 proportions kept): a tall egg-like orange shell on a low belly with a delicate lit
  // amber seam, a small brass monocular lens, a short bulb antenna, and THREE ribbed plum wheels: 1 front, 2 rear (as #294; Neon reversed this).
  // The pod is turned a quarter toward the viewer. Local axes: l across, f forward, y up from the moss (0.63 m top; G=0.628 gives 2 mm tread bite). k scales the whole pod.
  const k=1.1,A=.04,D=.3,G=.628,T=.85,FA=-sin(T),FD=cos(T),RA=cos(T),RD=sin(T)
  const L=(l,f,y)=>[A+k*(l*RA+f*FA),D+k*(l*RD+f*FD),G+k*y]
  const SH='#e8751a', BELLY='#c95f10', BRASS2='#c9a24a', PLUM='#4a2a62', RIB='#6b4688'
  d.s('seed',...L(0,0,.17),.2*k,.075*k,.2*k,BELLY)                                     // belly, clear of the moss
  d.s('dome',...L(0,0,.17),.195*k,.27*k,.195*k,SH)                                      // tall egg-like upper shell
  d.s('seed',...L(-.05,-.03,.33),.09*k,.08*k,.09*k,'#f58a2c')                           // soft shoulder highlight
  d.p(L(0,0,0)[0],L(0,0,0)[1],G+.163*k,.205*k,.014*k,'#ffb830',true)                    // amber seam, lit
  // monocular: slim brass tube set into the front of the shell, dark amber glass at its end
  d.bm(...L(0,.13,.27),...L(0,.25,.29),.04*k,BRASS2);d.bm(...L(0,.225,.285),...L(0,.255,.29),.052*k,'#8a6a22')
  d.s('seed',...L(0,.262,.292),.03*k,.03*k,.018*k,'#3a2410');d.s('seed',...L(0,.272,.294),.019*k,.019*k,.01*k,'#e6a83a',true)
  // antenna: brass collar, springy black stalk, warm bulb
  d.s('seed',...L(.05,-.06,.435),.03*k,.012*k,.03*k,BRASS2)
  d.tb([L(.05,-.06,.44),L(.05,-.05,.5),L(.065,-.03,.545),L(.09,-.01,.57)],.007,'#1c1820',false,true)
  d.s('seed',...L(.09,-.01,.585),.02*k,.02*k,.02*k,'#ffd27a',true)
  // wheels: ribbed plum tyres (core + symmetric raised rings), brass hubs + axle pins, grounded contact shadow collars on the 0.63 m moss deck,
  // and brass struts/fork joining hubs cleanly to the belly. Rear pair at l = +-.21, front single wheel on a braced fork.
  const R=.075
  const wheel=(l,f,w)=>{
    const hw=w/2,[wa,wd]=L(l,f,0),rPad=hw*k+.0055
    d.p(wa,wd,.63,rPad,.0035,'#3f6324')                                                 // outer compressed-moss shadow collar
    d.p(wa,wd,.6305,rPad-.01,.004,'#263c16')                                            // inner tyre contact occlusion pad
    d.bm(...L(l-hw,f,R),...L(l+hw,f,R),R*k*.93,PLUM)
    for(const o of [-.68,-.23,.23,.68])d.bm(...L(l+o*hw-.006,f,R),...L(l+o*hw+.006,f,R),R*k,RIB)
    d.bm(...L(l-hw-.016,f,R),...L(l+hw+.016,f,R),.03*k,BRASS2)
    d.bm(...L(l-hw-.02,f,R),...L(l+hw+.02,f,R),.015*k,'#8a6a22')
  }
  for(const sg of [-1,1]){
    wheel(sg*.21,-.1,.07)
    d.bm(...L(sg*.11,-.09,.145),...L(sg*.162,-.1,R),.013*k,BRASS2)
    d.s('seed',...L(sg*.135,-.095,.122),.022*k,.018*k,.022*k,'#8a6a22')                 // belly strut socket collar
    d.s('seed',...L(sg*.162,-.1,R),.022*k,.022*k,.022*k,BRASS2)                         // inner hub axle knuckle
  }
  wheel(0,.27,.06)
  for(const sg of [-1,1]){
    d.bm(...L(sg*.042,.11,.14),...L(sg*.046,.27,R),.011*k,BRASS2)
    d.s('seed',...L(sg*.046,.27,R),.018*k,.018*k,.018*k,BRASS2)                         // front fork axle boss
  }
  d.bm(...L(-.043,.155,.123),...L(.043,.155,.123),.01*k,BRASS2)                         // front fork cross-brace
 }

 // =====================================================================================================================
 //  #298-300 DOODLEVOLT: the opening black case kept (colours, logo, torn-paper swatches). The drawing tools inside are refined:
 //  crayon, marker and brush each get a lightning inlay and leave a glowing stroke in the air. #299 and #300 are retired.
 //  Level 0, Print Shop (S2), beside the Doodlevolt peg run (S2/W).
 // =====================================================================================================================
 lvl('toys30')
 {
  const d=disp(DOODLE.x,DOODLE.z,DOODLE.face,F0-.16)
  const BK='#121218', GOLD='#d4a21a'
  d.b(0,.4,0,1.34,.8,.62,'#2c2c36');d.b(0,.4,.62,1.4,.86,.05,'#1b1b24')                 // counter plinth
  d.b(0,.81,.2,1.4,.02,.04,'#ffcf1a',true)
  // open case: tray flat on the counter, lid standing up behind with the logo inside
  d.b(0,.4,.67,1.28,.6,.1,BK);d.b(0,.4,.77,1.2,.5,.02,'#22222c')
  d.b(0,.12,.77,1.28,.04,.62,BK);d.pl2(dvLid,0,.145,1.08,1.22,.5)
  for(const a of [-.45,.45])d.b(a,.13,.77,.1,.05,.03,GOLD)                                  // hinges
  for(const [a,c] of [[-.58,'#ec3f9a'],[.58,'#2e6af0']]){d.b(a,.16,1.32,.1,.05,.08,c)}         // torn paper corners
  d.b(-.6,.7,.78,.07,.07,.01,'#25a2f4');d.b(.6,.7,.78,.07,.07,.01,'#2cbf4a')
  // slots in the tray, one per tool
  for(const y of [.2,.4,.6])d.b(-.22,y+.1,.78,.74,.14,.012,'#0a0a0e')
  // crayon: paper wrap, cone tip, volt inlay
  d.bm(-.55,.3,.82,-.12,.3,.82,.034,GOLD);d.bm(-.12,.3,.82,-.03,.3,.82,.034,'#c98f12');d.s('spire',-.0,.3,.82,.034,.09,.034,'#b07a10',false,[0,0,-PI/2])
  d.bm(-.5,.3,.857,-.2,.3,.857,.01,'#ff8a1a',true)
  // marker: gold barrel, black grip, orange chisel tip, cap clip
  d.bm(-.55,.5,.82,-.12,.5,.82,.032,GOLD);d.bm(-.12,.5,.82,-.02,.5,.82,.032,'#14101e');d.b(.04,.5,.8,.08,.05,.04,'#ff8a1a');d.b(-.4,.5,.855,.2,.012,.012,'#ffcf1a',true)
  d.bm(-.55,.5,.82,-.5,.5,.82,.037,'#9a6f10')
  // brush: wooden handle with a hole, silver ferrule, white bristles
  d.bm(-.55,.7,.82,-.2,.7,.82,.026,'#c68b4a');d.bm(-.2,.7,.82,-.1,.7,.82,.03,'#c8ced6');d.b(-.04,.7,.795,.1,.05,.05,'#f4f4f0');d.s('seed',-.5,.7,.82,.018,.018,.018,'#14101e')
  // torn swatches on the right (flush on inner tray top 0.79)
  for(const [i,k] of [[0,'crown'],[1,'check'],[2,'wash']])d.fl('dvsw'+k,256,128,(a,w,h)=>dvSwatch(a,w,h,k),.48,.2+i*.2+.1,.794,.34,.14,0)
  // three strokes rise out of the tool tips, like a drawing taking off
  d.tb([[-.02,.3,.85],[.05,.3,1.02],[-.1,.28,1.16],[.08,.25,1.3],[.0,.22,1.44]],.024,'#ffcf1a',true,true)
  d.tb([[.02,.5,.85],[.08,.46,1.0],[.0,.4,1.08],[.1,.34,1.18],[.02,.3,1.28],[.12,.26,1.36]],.024,'#ff8a1a',true,false)
  d.tb([[.1,.7,.85],[.2,.6,.98],[.34,.52,1.08],[.3,.4,1.22],[.18,.34,1.34]],.03,'#2e6af0',true,true)
  d.pl('dvplate',640,110,(a,w,h)=>header(a,w,h,'THREE STROKE KIT','#ffcf1a','#121218','#ec3f9a','CRAYON  MARKER  BRUSH'),0,.812,.45,.9,.15)
 }

 // =====================================================================================================================
 //  #304-305 GHOUL PATROL: keep the logo, the purple outline and the green ghost reveal. New: the eye in the PATROL O looks down as
 //  a spotlight, the packaging is redrawn on black with a lime scanner strip and a new NIGHT SWEEP plate. #305 retired.
 //  Level 0, Relay Works (G1), beside the Pocket Arcade console tower (G1/E).
 // =====================================================================================================================
 {
  const d=disp(GHOUL.x,GHOUL.z,GHOUL.face,F0)
  const BK='#0b0b10', PURP='#6a2bb8'
  d.b(-.2,.3,0,.2,.3,.1,'#1a1224');d.b(.2,.3,0,.2,.3,.1,'#1a1224')                       // feet
  d.b(0,.3,.1,1.3,.1,2.1,BK)                                                             // black card board
  d.b(0,.36,.1,1.34,.02,.05,PURP);d.b(0,.36,2.15,1.34,.02,.05,PURP);d.b(-.645,.36,.1,.05,.02,2.1,PURP);d.b(.645,.36,.1,.05,.02,2.1,PURP)   // purple outline
  d.b(0,.375,.1,1.34,.01,.015,'#8ef02a',true);d.b(0,.375,2.2,1.34,.01,.015,'#8ef02a',true)  // lime edge lines
  d.b(0,.14,1.0,.3,.02,.55,'#14101e')                                                    // hang tab shadow
  d.pl2(gpHead,0,.4,1.7,1.12,.7)
  // clear tray with the purple track map and the revealed ghost
  d.b(0,.34,.52,1.0,.12,.66,'#1a1030');d.b(0,.4,.52,.96,.02,.62,'#241446')
  for(const [a0,y0,a1,y1] of [[-.4,.74,-.1,.62],[-.1,.62,.2,.8],[.2,.8,.42,.64],[.42,.64,.1,.56],[-.4,.74,-.38,.96]])d.bm(a0,.41,y0,a1,.41,y1,.012,'#6a2bb8')
  for(const [a,y] of [[-.4,.74],[-.1,.62],[.2,.8],[.42,.64]])d.s('seed',a,.41,y,.02,.02,.02,'#b894ff',true)
  d.s('seed',-.28,.41,.7,.014,.014,.014,'#8ef02a',true)
  d.bm(-.4,.41,.74,-.1,.41,.62,.014,'#8ef02a',true)
  d.pl('gpghost',256,256,gpGhost,-.26,.43,.8,.32,.32)
  // the eye in the O: white ball with an orange lid ring, green iris looking down, beam to the tray
  const EX=.168,EY=1.548
  d.s('seed',EX,.46,EY,.095,.095,.06,'#f4f4f0')
  d.p(EX,.44,EY-.12,.12,.02,'#ff7a1a')
  d.s('seed',EX-.02,.51,EY-.04,.05,.05,.02,'#2fcf4a',true);d.s('seed',EX-.025,.525,EY-.05,.025,.025,.012,BK)
  d.b(EX,.5,EY+.06,.2,.03,.02,'#ff7a1a')
  d.cn(-.3,.43,.86,EX-.02,.5,EY-.05,.4,glow('#8ef02a',.2))
  d.cn(-.3,.43,.86,EX-.02,.5,EY-.05,.24,glow('#d8ffa8',.14))
  d.pl('gpns',640,130,nsPlate,0,.42,.5,.96,.2)
 }

 // =====================================================================================================================
 //  #306 POP OPS CLOUD STACK: a WORKING SAMPLE beside the boxed stock. Crank down compresses the red bellows stack; pressing the
 //  star releases it upward in a burst of particles. Blockout: one frame mid-release, the stack half extended, particles frozen.
 //  Level 2, High Orchard (A4), by the A4/E pack stand where the boxed Cloud Stack sits.
 // =====================================================================================================================
 lvl('toys32')
 {
  const d=disp(CLOUD.x,CLOUD.z,CLOUD.face,F2)
  const CH='#43434d', RED='#e02a2a', DRED='#a31717'
  d.b(0,.4,0,.9,.7,.78,'#16224a');d.b(0,.4,.78,.96,.76,.04,'#8f98ab');d.b(0,.04,.04,.9,.04,.7,'#e03030')    // sample table
  d.pl('poplate',768,200,poPlacard,0,.775,.38,.84,.22)
  // base: octagonal steel plinth, star button on the face, crank on the side
  d.p(0,.4,.82,.3,.1,CH);d.p(0,.4,.92,.26,.05,'#2a2a30')
  for(let i=0;i<8;i++){const an=i*tau/8+PI/8;d.s('box',.285*sin(an),.4+.285*cos(an),.86,.12,.1,.08,'#5a5a66',false,[0,-an,0])}
  d.p(0,.67,.82,.085,.165,'#a31717');d.p(0,.67,.975,.07,.025,RED)
  d.fl('postar',128,128,poStarTop,0,.67,1.002,.14,.14)
  d.p(.28,.4,.9,.03,.14,'#2a2a30')
  d.bm(.3,.4,1.0,.43,.4,.9,.014,'#c8ced6');d.s('seed',.44,.4,.9,.035,.035,.035,'#e03030')            // crank arm and knob, mid turn
  // the stack: nine red rings on an inner bellows core, half extended
  d.p(0,.4,.97,.115,.49,'#7a1010')
  for(let i=0;i<9;i++){const y=.99+i*.052;d.p(0,.4,y,.17,.035,i%2?DRED:RED)}
  d.p(0,.4,1.46,.19,.05,'#2a2a30')
  // three glowing rings travelling up the column
  for(const y of [1.18,1.36,1.58]){d.s('band',0,.4,y,.27,.27,.27,'#ffb02a',true,[PI/2,0,0])}
  // frozen burst: dark rock puffs and ember sparks flung up and out, no mushroom cap
  const rock=['#34343c','#46464f','#2a2a30']
  for(let i=0;i<16;i++){const an=i*2.399,r=.1+.5*((i*37)%10)/10,h=1.62+.62*((i*53)%10)/10+.35*(1-r/.6)
   d.s('stone',r*sin(an),.4+r*cos(an),h,.05+.04*((i*7)%4)/4,.045+.03*((i*5)%4)/4,.05,rock[i%3],false,[i,i*.7,0])}
  for(let i=0;i<14;i++){const an=i*2.1+.4,r=.15+.6*((i*29)%10)/10,h=1.55+.8*((i*41)%10)/10
   d.s('seed',r*sin(an),.4+r*cos(an),h,.02,.02,.02,i%3?'#ff9a2a':'#ffd23a',true)}
  for(let i=0;i<6;i++){const an=i*PI/3;d.bm(.12*sin(an),.4+.12*cos(an),1.5,.5*sin(an),.4+.5*cos(an),1.82,.006,'#ffb02a',true)}  // speed streaks
  d.bm(0,.4,1.5,0,.4,2.05,.008,'#ffb02a',true)
 }

 // =====================================================================================================================
 //  #307 POP OPS ROCK DROP: place near Radbug in Crawler Canyon (R2). Navy box art and logo kept, the orange track and the cracked
 //  rock ball with the lime star kept. The black foam mushroom cloud is replaced: the ball drops down the track into the lime
 //  star port and bursts up as a splash of alien crystals. Level 0.
 //  (The A4 Pop Ops table made by art-vehicles.mjs still carries the old Rock Drop half; polish2 should remove that half.)
 // =====================================================================================================================
 lvl('toys30')
 {
  const d0=disp(ROCK.x,ROCK.z,ROCK.face,F0), K=.88                                       // squeezed across the width: the R2/I island is 0.02 m west of the full-width box
  const d={ang:d0.ang,
   b:(a,dd,y,wa,wd,h,c,l)=>d0.b(a*K,dd,y,wa*K,wd,h,c,l), p:(a,dd,y,r,h,c,l)=>d0.p(a*K,dd,y,r,h,c,l),
   s:(kind,a,dd,y,rx,ry,rz,c,l,rot)=>d0.s(kind,a*K,dd,y,rx*K,ry,rz,c,l,rot), bm:(a0,d_0,y0,a1,d1,y1,r,c,l)=>d0.bm(a0*K,d_0,y0,a1*K,d1,y1,r,c,l),
   pl:(key,cw,ch,draw,a,dd,y,w,h)=>d0.pl(key,cw,ch,draw,a*K,dd,y,w*K,h), fl:(key,cw,ch,draw,a,dd,y,w,h,sp)=>d0.fl(key,cw,ch,draw,a*K,dd,y,w*K,h,sp),
   tb:(pts,r,c,l,sm)=>d0.tb(pts.map(([a,dd,y])=>[a*K,dd,y]),r,c,l,sm)}
  const NAVY='#16224a', ORANGE='#ff7a1a'
  d.b(0,.5,0,1.9,.9,.5,'#5b4a40');d.b(0,.5,.5,1.96,.96,.05,'#3a2e28')                     // canyon-rock plinth
  d.b(0,.5,.55,1.8,.8,.02,'#7a6a5e')
  d.b(0,.08,.55,1.9,.04,1.85,NAVY);d.b(0,.07,.55,1.96,.02,.04,'#8f98ab')                 // navy backboard (the box lid)
  d.pl('porock',1024,400,(a,w,h)=>poLogo(a,w,h,'ROCK DROP','#9be02a'),-.4,.1,2.2,1.1,.43)
  // clear window ring (lime hoop from the box art)
  d.tb(Array.from({length:21},(_,i)=>{const t=PI*.15+i*PI*1.1/20;return [-.1+.56*cos(t),.13,1.5+.52*sin(t)]}),.016,'#a8dd2a',false,true)
  // F5 remodel (Cloud Astra's study; one display, same footprint): one downhill translucent-orange chute on an X-braced trestle, one grey boulder with an
  // inset lime star riding between the rails, a lime scoop cup RAISED off the base on a grey lever that seesaws about a lime fulcrum and lifts a smiling lime
  // star on a red accordion mast. The lime base carries chevron stripes. The old crystal spray and star port are gone.
  // STAR_UP: false = star down (default, cup up); true = star raised (cup tipped by the ball, lever seesawed, accordion extended).
  const STAR_UP=false
  const LIMEB='#a8dd2a', LIMED='#7fb31c', OR2='#ffa43a', GREY='#b9c0c9'
  const T0=[-.78,1.95],T1=[.1,1.0],dy=T1[1]-T0[1],da=T1[0]-T0[0],ln=Math.hypot(da,dy),ta=da/ln,ty=dy/ln,na=-ty,ny=ta        // tangent (down-right) and upward normal
  const at=(t,o=0)=>[T0[0]+da*t+na*o,T0[1]+dy*t+ny*o]
  for(const dd of [.105,.17,.235]){d.bm(T0[0],dd,T0[1],T1[0],dd,T1[1],.034,OR2,true)}                       // translucent floor, three flat beams
  for(const dd of [.072,.268]){const p=at(0,.04),q=at(1,.04);d.bm(p[0],dd,p[1],q[0],dd,q[1],.02,ORANGE,true)} // side rails, inner gap .196-.04 = .156 m
  d.p(T0[0]-.02,.17,T0[1]-.06,.17,.04,OR2,true)                                              // launch pad under the top of the chute
  for(const [t] of [[.0],[.33],[.66]]){const p=at(t,.0);for(const dd of [.09,.25]){d.bm(p[0]+.0,dd,.57,p[0]+.0,dd,p[1]-.03,.026,OR2,true)}}   // trestle legs
  for(const [t0,t1] of [[0,.33],[.33,.66]])for(const dd of [.09,.25]){const p=at(t0),q=at(t1);d.bm(p[0],dd,.62,q[0],dd,q[1]-.05,.016,OR2,true);d.bm(p[0],dd,p[1]-.08,q[0],dd,.62+.02,.016,OR2,true)}   // X braces
  d.b(-.5,.17,.57,1.0,.4,.03,'#8f98ab')                                                       // steel foot plate under the trestle
  // the boulder, resting on the floor between the rails (radius .095, well inside the .156 gap)
  const [ba,by]=at(.52,.034+.095)
  d.s('stone',ba,.17,by,.1,.1,.1,'#4a4a52',false,[.3,.5,.2]);d.s('round',ba,.17,by,.095,.095,.095,'#6a6a74')
  d.pl('postarball',128,128,poStarBall,ba,.17+.1,by,.11,.11)
  // lime base with chevron stripes
  d.b(.52,.2,.57,.9,.42,.1,LIMEB);d.b(.52,.2,.67,.8,.34,.025,LIMED)
  for(const [w,y] of [[.78,.575],[.64,.607],[.5,.639]])d.b(.52+(.78-w)/2*.9,.415,y,w,.012,.022,LIMED)   // chevron stripes on the front face
  // seesaw lever: pivots on a lime fulcrum at a=.5; cup end goes down as the star end rises
  const PV=[.5,.9],half=.23,phi=STAR_UP?.5:.15
  const LE=[PV[0]-half*cos(phi),PV[1]-half*sin(phi)],RE=[PV[0]+half*cos(phi),PV[1]+half*sin(phi)]
  d.b(PV[0],.26,.67,.1,.06,.23,LIMEB)                                                          // fulcrum wedge (stem)
  d.bm(LE[0],.29,LE[1],RE[0],.29,RE[1],.017,GREY);d.s('seed',PV[0],.31,PV[1],.032,.032,.02,'#8f98ab');d.s('seed',LE[0],.31,LE[1],.022,.022,.015,'#8f98ab');d.s('seed',RE[0],.31,RE[1],.022,.022,.015,'#8f98ab')
  // lime scoop cup, raised well off the base (underside .16+ above it), linked to the lever's left end; it tips with the lever
  const CC=[LE[0]-.05,LE[1]+.1]
  d.bm(LE[0],.29,LE[1],CC[0]+.02,.2,CC[1]-.05,.014,GREY)
  d.s("dome",CC[0],.17,CC[1],.17,.13,.15,LIMEB,false,[PI,0,-(phi-.15)*.6]);d.s('seed',CC[0],.17,CC[1]-.003,.15,.014,.13,LIMED,false,[0,0,-(phi-.15)*.6])
  // red accordion mast and the smiling star
  const MA=RE[0]+.0,MY=RE[1]+.0
  d.p(MA,.2,.67,.085,.2,LIMEB);d.p(MA,.2,.67,.11,.03,LIMED)
  d.bm(RE[0],.29,RE[1],MA,.2,MY,.012,GREY)                                                     // lever-to-mast clevis pin
  const nd=6,sp=STAR_UP?.036:.021
  for(let i=0;i<nd;i++)d.p(MA,.2,MY+.02+i*sp,.075-.006*(i%2),.016,'#d82a2a')
  const SY=MY+.02+nd*sp+.12
  d.p(MA,.2,.85,.032,SY-.88,'#a31717')                                                         // inner accordion mast core from base to star stem
  d.p(MA,.2,SY-.1,.03,.07,'#d82a2a')
  d.pl('posmile',256,256,poSmileStar,MA,.215,SY,.25,.25)
  d.pl('posmile',256,256,poSmileStar,MA,.19,SY,.25,.25)
 }

 // =====================================================================================================================
 //  #315 ODDBEAN LEARNING GOODS: the letter-slider panel, beside the building toys identified by a boxed C. "Clickworks" is not in
 //  the schedule; the match is Clickle (Clickle Grabber, the C-shaped pack on the Bolt Crew workshop table 6, z 66.70). Kept as a panel
 //  (#316 logo retired). Level 0, Understone (S5), east face of the west screen (x -3.9), hung above the Clickle table back panel.
 // =====================================================================================================================
 {
  const d=disp(ODD.x,ODD.z,ODD.face,F0)
  d.b(0,.02,ODD.y,1.28,.04,.74,'#efe6d0');d.b(0,.0,ODD.y-.02,1.34,.02,.78,'#d8cdb0')
  d.pl('obpanel',1024,576,obPanel,0,.045,ODD.y+.37,1.2,.675)
  // tactile sliders standing proud of the tray: a bead on each letter slot
  for(const [a,y,c] of [[-.45,.45,'#f5c21a'],[-.27,.52,'#f26a1f'],[-.09,.43,'#d83a62'],[.1,.5,'#2a5ad6'],[.28,.44,'#d83a62'],[.46,.52,'#f26a1f']]){
   d.s('seed',a,.07,ODD.y+y,.028,.028,.02,c);d.s('seed',a-.002,.08,ODD.y+y+.005,.01,.01,.006,'#ffffff')}
  d.s('seed',-.52,.075,ODD.y+.38,.045,.045,.03,'#f26a1f')                                  // the spinner bead in the first O
  d.pl('obplate',640,100,(a,w,h)=>header(a,w,h,'LETTER SLIDERS','#7a2f84','#efe6d0','#1a9c8c','ODDBEAN LEARNING GOODS'),0,.05,ODD.y-.14,.7,.11)
 }
}

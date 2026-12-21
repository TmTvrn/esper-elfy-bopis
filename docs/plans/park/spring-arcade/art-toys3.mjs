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
// from the master with the skull and lightning wing marks. The pot and pack labels below stay drawn in code.
// Product labels: a goo pot top and the blister card art.
function ncFace(a,W,H){
 a.fillStyle='#34156b';a.beginPath();a.arc(W/2,H*.5,W*.47,0,tau);a.fill()
 a.strokeStyle='#ccff39';a.lineWidth=H*.016;a.stroke()
 for(let i=0;i<2;i++){
  star(a,W*.5,H*.52,W*(i?.333:.4),W*(i?.243:.284),13,PI/2)
  a.fillStyle=i?'#a433cc':'#611281';a.fill()
 }
 a.fillStyle='#d9ff2a';a.beginPath();a.arc(W*.793,H*.236,H*.059,0,tau);a.fill()
 for(const [dx,dy,r] of [[-.12,.5,.07],[.12,.5,.07],[0,.42,.1]]){a.fillStyle='#d8ff3c';a.beginPath();a.arc(W*(.5+dx),H*dy,H*r,0,tau);a.fill();a.fillStyle='#14101e';a.fillRect(W*(.5+dx)-1.5,H*dy-H*r*.7,3,H*r*1.4)}
 a.strokeStyle='#b6f23a';a.lineWidth=H*.025;for(const s of [-1,1]){a.beginPath();a.moveTo(W*(.5+s*.1),H*.34);a.quadraticCurveTo(W*(.5+s*.2),H*.14,W*(.5+s*.3),H*.12);a.stroke()}
 a.fillStyle='#260c39';a.fillRect(0,H*.77,W,H*.22)
}
function ncCard(a,W,H){      // the master's blister card: plum card, lime keyline, crescent, stars, dripping title, clear moth blister, lime MOTHGOO
 a.fillStyle='#2a0b52';rr(a,0,0,W,H,H*.04);a.fill();a.strokeStyle='#b6f23a';a.lineWidth=H*.012;rr(a,H*.02,H*.02,W-H*.04,H-H*.04,H*.03);a.stroke()
 a.fillStyle='#d8ff6a';for(const [x,y] of [[.15,.2],[.85,.17],[.8,.34],[.18,.35]])star(a,W*x,H*y,H*.018,H*.006,4),a.fill()
 a.strokeStyle='rgba(220,200,255,.7)';a.lineWidth=H*.008;a.beginPath();a.moveTo(W*.3,H*.3);a.bezierCurveTo(W*.1,H*.3,W*.02,H*.5,W*.06,H*.68);a.bezierCurveTo(W*.1,H*.8,W*.3,H*.82,W*.5,H*.78);a.bezierCurveTo(W*.7,H*.82,W*.9,H*.8,W*.94,H*.68);a.bezierCurveTo(W*.98,H*.5,W*.9,H*.3,W*.7,H*.3);a.bezierCurveTo(W*.6,H*.34,W*.4,H*.34,W*.3,H*.3);a.stroke()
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
 const geoCone=new T.ConeGeometry(1,1,16,1,true)
 const glow=(c,o=.3)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide})
 let G
 const lvl=k=>{G=ctx.group(k);return G}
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
  const d=disp(-28,34,'E',F0)
  const ink='#120820',grape='#5d1c88',uv='#c46aff',acid='#c8ff07',lemon='#faff53',pearl='#fffde9',gold='#ff932d'
  const sides=[-1,1]
  // Local metres (across, up, out). Bake the blacklight and tinted reflection bands into
  // indexed facets. The wet shells and soft light have their own shared passes.
  const batch=()=>({p:[],c:[],i:[]}),solid=batch(),glass=batch(),light=batch(),colors=new Map()
  function vertex(b,[x,y,z],c){
   if(!colors.has(c))colors.set(c,new T.Color(c))
   const shade=colors.get(c)
   b.c.push(shade.r,shade.g,shade.b)
   return b.p.push(x,y,z)/3-1
  }
  function face(points,c,b=solid){
   const ids=points.map((p,i)=>vertex(b,p,Array.isArray(c)?c[i]:c))
   for(let i=2;i<ids.length;i++)b.i.push(ids[0],ids[i-1],ids[i])
  }
  function join(b,a,r){
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    b.i.push(a[i],a[j],r[j],a[i],r[j],r[i])
   }
  }
  const circle=(n,f)=>Array.from({length:n},(_,i)=>f(cos(tau*i/n),sin(tau*i/n),i))
  const paint=(x,y,z,w,h,c,flat=false,b=light)=>{
   const center=vertex(b,[x,y,z],c)
   const ring=circle(12,(u,v)=>vertex(b,flat?[x+w*u,y,z+h*v]:[x+w*u,y+h*v,z],0))
   for(let i=0;i<12;i++)b.i.push(center,ring[i],ring[(i+1)%12])
  }
  // Rounded cabochons with a dark equator, one reflected stripe and a bright crown.
  function gem(x,y,z,w,h,t,c,edge=ink,n=7,b=solid){
   const rim=circle(n,(u,v)=>vertex(b,[x+w*u,y+h*v,z],edge))
   const cap=circle(n,(u,v)=>vertex(b,[x+w*.66*u,y+h*.66*v,z+t*.74],v>.7&&u<0?pearl:c))
   join(b,rim,cap)
   const top=vertex(b,[x,y,z+t],c),back=vertex(b,[x,y,z-t*.62],edge)
   for(let i=0;i<n;i++)b.i.push(cap[i],cap[(i+1)%n],top,rim[(i+1)%n],rim[i],back)
  }
  const spot=(x,y,z,w,h,c,n=7)=>face(circle(n,(u,v)=>[x+u*w,y+v*h,z]),c)
  const panel=(x,y,z,w,h,a,b=a)=>face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],[a,a,b,b])
  const box=(x,y,z,w,h,t,c)=>d.b(x,z,y,w,t,h,c,true)
  const starLamp=(x,y,z,r,c)=>{
   for(const s of sides)face([[x,y+r*s,z],[x-r*.18,y,z],[x,y-r*.16*s,z],[x+r*.18,y,z]],c)
   face([[x-r,y,z],[x,y+r*.18,z],[x+r,y,z],[x,y-r*.18,z]],c)
   paint(x,y,z+.002,r*2.7,r*2.7,'#8c4027')
  }
  // An enamel pipe, cable or riveted rim swept along the panel, with a single shared
  // section at each bend. Variable radius lets the same extrusion form tensioned drops.
  function pipe(path,z,r,c,n=7,b=solid){
   let prev
   path.forEach(([x,y,m=1],i)=>{
    const p=path[Math.max(0,i-1)],q=path[Math.min(path.length-1,i+1)],a=Math.atan2(q[1]-p[1],q[0]-p[0])
    const ring=circle(n,(u,v,k)=>vertex(b,[x-sin(a)*r*m*u,y+cos(a)*r*m*u,z+r*m*v],Array.isArray(c)?c[k%c.length]:c))
    if(prev)join(b,prev,ring)
    prev=ring
   })
  }
  function lathe(x,y,z,profile,n=9,b=solid){
   let prev
   for(const [dy,r,c] of profile){
    const ring=circle(n,(u,v,k)=>vertex(b,[x+r*u,y+dy,z+r*v],Array.isArray(c)?c[k%c.length]:c))
    if(prev)join(b,prev,ring)
    prev=ring
   }
  }
  function petal(x,y,z,X,Y,w,base,mid,tip){
   const a=Math.atan2(Y-y,X-x),u=w*sin(a),v=-w*cos(a)
   const p=[x,y,z],q=[X,Y,z+w*.22],m=[x*.49+X*.51,y*.49+Y*.51,z+w*.84]
   for(const s of sides){
    const e=[x*.53+X*.47+s*u,y*.53+Y*.47+s*v,z+w*.12]
    face([p,e,m],[base,s<0?base:mid,mid])
    face([q,e,m],[tip,s<0?base:mid,mid])
    face([p,e,q],[base,base,tip])
   }
  }
  function drip(x,y,z,r,h){
   lathe(x,y,z,[[0,r*1.42,'#628804'],[-h*.27,r*.42,'#99c800'],[-h*.67,r*.49,acid],[-h+r*.2,r,'#bcf504'],[-h-r*.58,r*.72,lemon],[-h-r*.82,0,acid]],7)
   spot(x-r*.25,y-h+r*.13,z+r,r*.23,r*.35,pearl,5)
  }
  function bubble(x,y,z,r,c='#c4ef32'){
   gem(x,y,z,r,r,r*.43,'#215381',c,10,glass)
   const arc=(a,len,radius,thickness,col)=>pipe(Array.from({length:7},(_,i)=>[x+radius*cos(a+i*len/6),y+radius*sin(a+i*len/6),i===0||i===6?.18:1]),z+.26*r,thickness,col,4)
   arc(3.2,2.78,r*.95,r*.036,c)
   arc(.36,2.28,r*.95,r*.029,'#5bcce0')
   arc(1.68,.83,r*.79,r*.055,'#d9fffb')
   spot(x+r*.41,y-r*.54,z+.42*r,r*.11,r*.07,lemon,5)
   spot(x-r*.62,y+r*.24,z+.42*r,r*.053,r*.07,pearl,4)
  }

  // The three-metre cabinet and original B1 marks retain their dimensions and datum.
  box(0,.03,.019,3,3.02,.045,'#260e43')
  panel(0,.09,.044,2.98,2.9,'#140827','#401256')
  for(const s of sides){
   box(1.5*s,.05,.052,.045,2.96,.07,'#451368')
   panel(1.482*s,.25,.09,.009,2.7,'#5f347b','#d952ee')
   for(const y of [.115,3.025])gem(1.438*s,y,.107,.032,.032,.022,gold,'#512112')
  }
  for(const y of [.035,2.99])box(0,y,.06,3.06,y<1?.13:.071,.09,'#661580')
  panel(0,2.965,.107,3.033,.04,'#89c70a',acid)
  box(0,1.965,.075,1.94,.97,.02,'#2a0b52')
  d.pl2(mgLogo,0,.09,2.45,1.9,1.9*252/512)
  for(const [x,y,r] of [[-1.15,2.73,.05],[-1.05,2.31,.028],[1.08,2.56,.044],[1.29,2.75,.026],[1.18,2.25,.029]])starLamp(x,y,.105,r,'#ffdd9b')
  box(0,-.077,.233,1.1,.697,.483,'#2e104d')
  box(0,.62,.27,1.16,.072,.46,'#571565')
  panel(0,.627,.503,1.16,.064,'#5d1763','#cb45df')
  panel(0,.12,.512,1.04,.05,'#94ca06',lemon)
  panel(0,.225,.486,1,.27,'#852da2','#cc50c9')
  panel(0,.235,.49,.98,.25,ink)
  d.pl2(mgWord,0,.495,.36,.9,.9*55/256)
  for(const s of sides)gem(s*.539,.665,.506,.025,.026,.019,gold,'#61172e')
  paint(0,1.37,.05,.975,.72,'#7115ec')
  paint(0,1.61,.051,.64,.36,'#7018ea')
  paint(0,.695,.34,.53,.145,'#7537be',true)
  paint(0,.696,.36,.22,.115,'#b9981c',true)

  // B1 silhouette: separated hindwing and curled forewing, two banks of luminous
  // windows, viscous lower edge and the opposite skull / bolt marks. No hero blister.
  for(const s of sides){
   const side=pts=>pts.map(([x,y,r])=>[s*x,y,r])
   const wing=(outline,cx,cy,z,center)=>{
    const pts=outline.map(([x,y,c])=>[x*s,y,z,c])
    for(let i=0;i<pts.length;i++){
     const a=pts[i],b=pts[(i+1)%pts.length]
     face([a,b,[s*cx,cy,z+.047]],[a[3],b[3],center])
     face([a,b,[s*cx,cy,z-.058]],[grape,grape,ink])
     face([[a[0]+s*.024,a[1]-.054,.054],[b[0]+s*.024,b[1]-.054,.054],[s*cx,cy,.054]],'#220938')
    }
    pipe(side([...outline,outline[0]].map(([x,y])=>[x,y])),z,.009,['#61186e',uv,'#dd75fa','#551260'],5)
   }
   wing([[.063,1.444,grape],[.307,1.38,grape],[.468,1.279,uv],[.572,1.157,grape],[.608,1.008,grape],[.596,.907,grape],[.554,.847,acid],[.51,.898,grape],[.446,.823,acid],[.324,.897,grape],[.267,.867,acid],[.183,.975,grape],[.08,1.215,grape]],.365,1.078,.193,'#190721')
   wing([[.079,1.48,grape],[.243,1.455,grape],[.4,1.361,grape],[.527,1.235,uv],[.574,1.129,grape],[.476,1.162,grape],[.356,1.117,grape],[.277,1.151,grape],[.207,1.237,grape]],.333,1.296,.25,'#1a061e')
   for(const path of [[[.088,1.447],[.169,1.269],[.234,1.103],[.391,.893]],[[.246,1.115],[.341,1.024],[.433,1.044],[.529,1.064],[.59,.996]]])pipe(side(path),.246,.012,[ink,'#a23bcb',grape,'#270c41'],5)
   pipe(side([[.228,1.454,.12],[.341,1.399],[.427,1.327,.17]]),.269,.007,'#ffd4fc',4)
   for(let row=0;row<2;row++)for(let k=0;k<4;k++){
    const x=.298+row*.039+k*.054,y=1.149-row*.108+k*.011
    petal(x*s,y,.256,(x+.029+.008*k)*s,y-.077+.011*Math.abs(k-1.8),.023,'#718908',acid,lemon)
   }
   for(const [x,y,r,h] of [[.553,.867,.02,.054],[.443,.86,.03,.102],[.267,.89,.019,.054]])drip(x*s,y,.207,r,h)
   for(const [x,y,r] of [[.435,1.231,.013],[.35,.934,.012],[.517,.939,.016],[.3,1.341,.009],[.55,.978,.008]])gem(s*x,y,.301,r,r,.006,'#531576','#ece7a1',6)
   // The soft, jointed legs bend forward over the luminous belly.
   for(const [y,x] of [[1.221,.108],[1.049,.149]]){
    pipe(side([[x-.04,y+.032],[x,y+.01],[x+.015,y-.027],[x-.004,y-.067],[x+.031,y-.106],[x+.025,y-.142]]),.37,.017,['#928312','#fffba3','#d9ea49','#6c9516'],6)
    gem((x+.025)*s,y-.142,.37,.022,.024,.019,acid,'#7a941a')
   }
  }
  gem(-.362,1.274,.307,.064,.061,.014,acid,'#aacc02',10)
  for(const s of sides)spot(-.362+s*.026,1.274,.324,.019,.023,ink)
  for(const x of [-.391,-.362,-.333])pipe([[x,1.243],[x-.009,x===-.362?1.183:1.196]],.314,.009,acid,5)
  face([[.395,1.361,.309],[.306,1.261,.309],[.39,1.274,.309]],[lemon,acid,lemon])
  face([[.324,1.189,.31],[.416,1.293,.31],[.349,1.283,.31]],[lemon,acid,acid])
  for(const [i,w] of [.154,.163,.151,.12,.081,.044].entries()){
   const y=1.208-.074*i
   gem(0,y,.292,w,.087,.078,i<2?'#dace58':lemon,i<3?'#79671b':'#9fbc00',12)
   gem(0,y,.295,w+.008,.092,.087,lemon,'#fffdd9',10,glass)
   const x=w*(i%2?.36:-.34)
   gem(x,y-.02,.371,.013,.012,.006,'#c2ca2d','#ffffbe',6)
  }
  paint(0,.917,.4,.225,.183,'#6f8e00')
  // Three layers of pointed locks plus paired combs and a bent lure.
  for(const s of sides){
   const comb=[[.079,1.531],[.135,1.65],[.226,1.735],[.316,1.767],[.413,1.754]]
   pipe(comb.map(([x,y])=>[s*x,y]),.307,.011,['#75800a',lemon,'#bcef32','#4b5312'])
   for(let k=0;k<10;k++){
    const t=(k+.4)/10,x=.119+.287*t,y=1.622+.302*t-.169*t*t
    petal(x*s,y,.304,(x+.026)*s,y+.069-.043*t,.012,'#623a57','#c1db1c',lemon)
    petal(x*s,y,.305,(x+.075-.037*t)*s,y-.039,.014,'#492457','#8fbb04',acid)
   }
   for(const [X,Y,w] of [[.279,1.514,.046],[.327,1.44,.05],[.294,1.365,.059],[.234,1.312,.055],[.144,1.266,.062],[.055,1.239,.059]])
    petal(s*.049,1.472,.351,s*X,Y,w,'#3d0752','#8a19aa','#ff6be8')
   for(const [X,Y] of [[.211,1.57],[.246,1.491],[.215,1.394],[.168,1.33],[.098,1.292]])
    petal(.028*s,1.482,.392,X*s,Y,.048,'#280339','#ad1cc6','#ff84ec')
  }
  petal(0,1.429,.397,0,1.226,.082,'#450968','#ca34da','#ff8ded')
  petal(-.073,1.499,.382,.042,1.617,.064,'#4c086a','#b128ba','#ff9aec')
  pipe([[.406,1.756],[.446,1.731],[.458,1.689],[.447,1.655]],.312,.009,acid)
  gem(.447,1.607,.314,.06,.065,.052,lemon,'#70a900',10)
  paint(.447,1.61,.371,.109,.118,'#929200')
  for(const [x,y,r] of [[-.114,1.457,.051],[.114,1.457,.051],[0,1.504,.068]]){
   gem(x,y,.412,r*1.26,r*1.34,.036,'#2c083c','#68188b',10)
   gem(x,y,.447,r,r*1.087,.034,lemon,'#94d900',12)
   spot(x,y,.483,r*.191,r*.861,ink,8)
   spot(x-r*.22,y+r*.52,.486,r*.157,r*.205,pearl)
  }

  // Hand-sized stock. The pull tabs, lid flutes, fill lines and hooks are actual
  // profiles so the silhouettes also hold up when approaching down the aisle.
  // Four instanced planes share the original two logo maps and both printed stocks.
  function printsOf(mat,count){
   const marks=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,count)
   marks.position.copy(V(-28,F0,34))
   marks.rotation.y=E
   G.add(marks)
   let index=0
   return (x,y,z,w,h)=>marks.setMatrixAt(index++,new T.Matrix4().makeScale(w,h,1).setPosition(x,y,z))
  }
  const potFace=printsOf(canvasMat('ncface',192,192,ncFace),6),card=printsOf(canvasMat('nccard',192,288,ncCard),6)
  const title=printsOf(new T.MeshBasicMaterial({map:texture(mgLogo)}),6),word=printsOf(new T.MeshBasicMaterial({map:texture(mgWord)}),12)
  const flavors=['#9be916','#ab2bd9','#ff7318','#1aeccc','#f5dcff','#ff2786']
  for(const [row,y] of [1.3,.85].entries()){
   box(-1.1,y,.2,.8,.03,.3,grape)
   panel(-1.1,y,.356,.8,.035,'#97cc0a',acid)
   box(-1.1,y-.028,.177,.64,.022,.073,'#ffb231')
   paint(-1.1,y-.05,.059,.44,.151,'#a63815')
   for(const s of sides)gem(-1.1+.37*s,y+.016,.364,.014,.014,.008,gold,ink)
   for(let i=0;i<3;i++){
    const j=row*3+i,x=-1.35+i*.25,h=y+.032,z=.22,c=flavors[j],cap=i===0?'#88d913':'#bc40de'
    paint(x,h+.001,z,.122,.112,'#33104e',true)
    lathe(x,h,z,[[0,.068,ink],[.022,.094,grape],[.111,.094,c],[.139,.092,c],[.145,.091,pearl],[.15,0,c]],10)
    lathe(x,h,z,[[.005,.085,uv],[.025,.104,pearl],[.144,.104,pearl],[.172,.07,uv]],10,glass)
    lathe(x,h,z,[[.157,.072,ink],[.178,.082,grape],[.209,.082,[cap,grape]],[.217,.07,cap],[.218,0,cap]],14)
    pipe([[x+.073,h+.163],[x+.098,h+.152],[x+.106,h+.119],[x+.095,h+.111]],z,.007,lemon,5)
    if(j===1)starLamp(x,h+.239,z,.031,'#ffcd13')
    if(j===5)lathe(x,h,z,[[.21,.055,uv],[.246,.02,'#ff87ec'],[.255,0,grape]])
    if(j===0||j===3)gem(x,h+.22,z,.025,.018,.024,acid,ink)
    for(let k=0;k<3;k++){
     const xp=x-.068+k*.065,yp=h+.113+.013*(k%2)
     if(j===1)starLamp(xp,yp,z+.084,.011,lemon)
     else gem(xp,yp,z+.089,.01,.012,.007,j===4?ink:c,pearl,5)
    }
    if(j===3||j===5)pipe([[x-.08,h+.102],[x-.019,h+.137],[x+.044,h+.119],[x+.081,h+.131]],z+.093,.005,j===3?acid:grape,4)
    potFace(x,h+.069,z+.105,.138,.132)
    word(x,h+.019,z+.108,.123,.123*55/256)
   }
  }
  for(const [row,y] of [1.45,.95].entries()){
   box(1.1,y+.167,.066,.83,.029,.025,'#774481')
   for(let i=0;i<3;i++){
    const x=.83+i*.27,h=y+.03,z=.141,c=['#af33e0','#1fff8a','#ff9416','#ff3ab7','#1fd8fa','#ffee0c'][i+row*3]
    box(x,h-.18,z-.009,.238,.36,.014,'#451662')
    card(x,h,z,.24,.36)
    title(x,h+.101,z+.004,.166,.166*252/512)
    word(x,h-.138,z+.004,.199,.199*55/256)
    spot(x,h+.156,z+.002,.03,.01,ink)
    box(x,h+.151,.132,.016,.014,.128,'#b788c6')
    pipe([[x,h+.152],[x+.009,h+.179]],.196,.008,['#743c48',pearl,gold],5)
    gem(x+.009,h+.179,.196,.011,.01,.01,gold,ink,5)
    for(const s of sides){
     gem(x+.047*s,h-.018,.172,.051,.06,.018,c,ink)
     for(let k=0;k<3;k++)petal(x+.024*s,h,.192,x+(.042+.021*k)*s,h-.054+.011*k,.009,c,lemon,c)
     spot(x+.074*s,h+.015,.193,.008,.009,lemon,5)
    }
    gem(x,h-.019,.198,.021,.055,.012,lemon,c)
    gem(x,h+.024,.205,.031,.023,.013,c,grape)
    for(const s of [-1,0,1])spot(x+s*.015,h+(s?.024:.033),.219,.005,.007,lemon,5)
    gem(x,h-.018,.164,.112,.093,.076,'#b4cdff','#deabff',10,glass)
    pipe([[x-.104,h-.022,.15],[x-.097,h+.013],[x-.079,h+.032],[x-.048,h+.041,.16]],.223,.004,pearl,4)
   }
  }
  for(const [x,y,z,name,key] of [[-1.1,1.674,.33,'GLOW GOO POTS','ncshelfl'],[1.1,1.9,.118,'WING PACKS','ncshelfr']]){
   box(x,y-.067,(.05+z)/2,.803,.13,z-.055,'#38104a')
   d.pl(key,512,80,(a,w,h)=>header(a,w,h,name,acid,ink,'#ad4fbd'),x,z,y,.8,.12)
   for(const s of sides)gem(x+.377*s,y,z+.007,.014,.017,.009,gold,ink,6)
  }

  // Two glazed hatchery bays on the S3 screen. Everything below head height
  // is low relief against the wall. The orange crew pad stays in its original bounds.
  const blue=['#07172f','#153f65','#5894bb','#235474','#101732','#3e2852','#181328','#161c2b']
  const plum=['#400d5b','#9e2dc9','#ea77d9','#7e229d','#351035','#3c0d47','#311b3a','#55265d']
  const brass=['#5c1b23','#e8781b','#fff698','#f75418','#972724','#4b1718','#451323','#723528']
  function wheel(x,y,z,r){
   const ring=circle(16,(u,v)=>[x+r*u,y+r*v])
   pipe([...ring,ring[0]],z,r*.138,plum,8)
   for(let i=0;i<3;i++){
    const a=tau*i/3+.38
    pipe([[x,y],[x+r*cos(a),y+r*sin(a)]],z,.027,plum,8)
   }
   gem(x,y,z,r*.3,r*.3,.043,grape,ink)
   gem(x,y,z+.041,r*.137,r*.137,.023,gold,'#7b3909')
  }
  for(const s of sides){
   const X=x=>s*x,flip=pts=>pts.map(([x,y,r])=>[X(x),y,r])
   for(let i=0;i<3;i++){
    const x=X(2.045+i*1.04)
    panel(x,-.075,.012,1.028,3.86,'#14142e','#153d50')
    panel(x,2.989,.019,1.017,.023,'#081728')
   }
   const rim=flip([[1.923,.129],[1.798,.629],[1.611,.819],[1.611,2.096],[2.157,2.655],[3.716,2.81],[4.517,2.187],[4.517,.13],[1.923,.129]])
   for(let i=1;i<rim.length;i++){
    const a=rim[i-1],b=rim[i]
    face([[a[0],a[1],.026],[b[0],b[1],.026],[X(3.07),1.42,.026]],[a[1]<.75?'#437314':'#0e3f46',b[1]<.75?'#437314':'#0e3f46','#060d28'])
   }
   pipe(rim,.069,.064,blue,8)
   pipe(rim,.105,.042,plum,8)
   for(const [x,y] of rim)gem(x,y,.152,.023,.024,.015,gold,'#45203e')
   pipe(flip([[3.86,.133],[3.702,.873],[3.835,1.493],[3.683,2.789]]),.072,.043,blue,8)
   box(X(3.048),-.068,.055,3.05,.196,.105,'#3d145e')
   panel(X(3.048),.077,.116,3.05,.047,'#722692','#ce7aef')
   for(let k=0;k<6;k++)gem(X(1.73+k*.51),.03,.133,.03,.029,.015,gold,ink)
   paint(X(2.914),.267,.04,1.11,.514,'#769513')
   for(const [x,y,h] of [[2.391,2.641,.226],[2.58,2.663,.119],[3.506,2.754,.352],[4.22,2.36,.239]])drip(X(x),y,.092,.033,h)
   // Suspended cage worklight and its baked radial throw
   const x=X(1.931),y=s<0?2.811:2.981
   box(x,y,.115,.042,.396,.063,'#182037')
   lathe(x,y,.194,[[-.115,.137,ink],[-.098,.17,gold],[-.065,.174,'#ffce47'],[.047,.172,'#ffecab'],[.075,.199,'#883a22'],[.119,.135,'#20223d']],10)
   for(const dx of [-.122,0,.122])pipe([[x+dx*.83,y-.1],[x+dx,y-.033],[x+dx*.89,y+.071]],.373,.009,'#711e0f',5)
   box(x,y-.034,.378,.339,.014,.014,'#692128')
   paint(x,y,.384,.393,.306,'#9b4a0d')
   paint(x,y-.126,.042,.601,.743,'#7c3c0e')
   pipe(flip([[.041,3.722],[.315,3.403],[.576,3.356],[.991,3.56],[1.487,3.517],[1.976,3.311],[2.489,3.261],[2.956,3.398],[3.642,3.286],[4.532,3.614]]),.148,.111,s===1?plum:blue,8)
   for(const x of [.441,1.376,2.253,3.694])pipe(flip([[x,3.42-.133*(x>2)],[x+.036,3.429-.133*(x>2)]]),.148,.146,brass,8)
  }
  // Pressure nozzle with one drawn-out drop, a rising chain and a low agitator.
  pipe([[-4.553,3.084],[-3.75,3.21],[-3.433,3.152],[-3.184,3.003],[-3.065,2.77]],.237,.174,plum,8)
  lathe(-3.06,2.683,.223,[[0,.162,ink],[.047,.226,brass],[.102,.214,blue],[.164,.201,blue],[.197,.235,brass],[.249,.193,blue]],12)
  drip(-3.06,2.69,.224,.083,.371)
  wheel(-2.667,.494,.143,.325)
  for(const [x,y,r] of [[-2.474,.5,.117],[-2.291,.738,.16],[-2.098,1.063,.201],[-1.955,1.369,.086],[-2.237,1.567,.079],[-3.095,.647,.078],[-3.252,.882,.164],[-3.516,1.199,.238],[-3.32,1.622,.112],[-3.647,1.963,.287],[-4.073,.34,.116],[-2.743,1.694,.451]])bubble(x,y,.146,r)
  // The right-hand return is clear over a narrow ribbon of flowing goo.
  const ret=[[2.145,3.668],[2.343,3.288],[2.392,2.93],[2.413,2.666],[2.527,2.432],[2.723,2.286],[3.089,2.192],[3.436,1.994],[3.963,1.635],[4.517,1.555]]
  pipe(ret,.194,.155,['#beeccc','#43a8da','#abdeba','#76daba'],8,glass)
  pipe(ret.map(([x,y])=>[x+.015,y-.06]),.2,.064,['#547a18','#96ce04','#a7e912','#43842b'],7)
  for(const o of [-1,1])pipe(ret.map(([x,y],i)=>[x+o*Math.max(0,.14-i*.022),y+o*Math.min(.14,i*.024)]),.209,.012,'#84bac4',4)
  for(const [x,y,r] of [[2.4,2.764,.075],[2.461,2.548,.048],[2.745,2.289,.094],[2.933,2.218,.055],[3.328,.348,.127],[2.643,.327,.076],[3.032,.636,.093]])bubble(x,y,.257,r)
  for(const [x,y] of [[2.379,3.051],[2.398,2.884],[4.245,1.603]])pipe([[x,y],[x+.005,y-.074]],.2,.193,brass,8)
  wheel(3.33,2.052,.365,.292)
  drip(2.723,2.191,.216,.028,.201)
  box(3.006,.909,.147,2.187,.22,.231,'#251a3c')
  box(3.006,1.115,.149,2.27,.061,.248,'#91228e')
  for(let j=0;j<7;j++){
   const x=1.976+j*.292
   face([[x,.925,.266],[x+.126,.925,.266],[x+.249,1.107,.266],[x+.122,1.107,.266]],['#ad4522','#ad4522',gold,gold])
  }
  for(const [x,h] of [[2.523,.327],[2.678,.128],[3.565,.166]])drip(x,1.175,.283,.03,h)

  function glop(x,y,r,c,edge,flip=1){
   const z=.234
   spot(x,y-.019,.096,r*1.17,r*.93,'#08142b')
   gem(x,y,z,r,r*.84,.076,c,edge,10)
   for(const [u,v] of [[-.94,-.27],[.91,-.27],[-.74,.34],[.69,.43],[-.31,.82],[.18,.84]]){
    const X=x+u*r*1.22,Y=y+v*r*1.22*flip
    pipe([[x+u*r*.66,y+v*r*.61*flip],[X,Y]],z+.016,r*.119,[edge,c,c,edge],5)
    gem(X,Y,z+.021,r*.17,r*.171,.028,c,edge,6)
   }
   for(const s of flip<0?[0]:sides){
    const X=x+s*r*.41,Y=y+(flip<0?-.331:.657)*r
    gem(X,Y,z+.068,r*.296,r*.309,.037,'#ecffb8',edge,8)
    spot(X-s*r*.063,Y,z+.108,r*.13,r*.16,ink)
    spot(X-s*r*.063-r*.048,Y+r*.07,z+.109,r*.043,r*.043,pearl,4)
   }
   spot(x,y-.18*r*flip,z+.084,.61*r,.34*r,ink,10)
   for(const u of [-.39,-.115,.164,.372]){
    const X=x+r*u,Y=y+r*(.113-u*u)*flip
    face([[X-r*.081,Y,z+.09],[X+r*.081,Y,z+.09],[X,Y-r*.165*flip,z+.09]],pearl)
   }
  }
  glop(-2.743,1.69,.226,'#fd8218','#a73518',-1)
  starLamp(-2.67,1.157,.256,.124,'#eb67ff')
  glop(2.373,1.363,.211,'#12ebba','#00685f')
  glop(3.478,1.305,.161,'#fd44b0','#9f137e')
  pipe([[2.45,1.319,1.8],[2.77,1.239,.88],[2.989,1.225,.69],[3.392,1.284,1.5]],.329,.024,['#649202',acid,lemon,'#86b208'])
  // A matte ledge at the foot of the screen, a dry tile apron and the original
  // 2.4 x 1.8 m orange crew marking (-26.8,32). All inlays remain below 0.13 m.
  const tile=(x,z,w,h,y,c)=>face([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],c)
  for(let i=-4;i<4;i++)for(let j=0;j<3;j++){
   const x=1.14*i,z=j*.857
   tile(x,z,1.14,.857,.001,'#130f29')
   tile(x+.007,z+.011,1.126,.835,.003,['#282643','#302e57','#494266','#333157'])
   tile(x+.013,z+.821,1.113,.009,.004,'#7c759e')
   tile(x+.035,z+.037,.041,.036,.005,'#9781a5')
  }
  tile(-4.56,.856,9.12,.056,.006,'#0e1527')
  tile(-4.56,.865,9.12,.013,.007,'#8387ac')
  for(const x of [-3.141,-1.12,0,1.063,2.686])paint(x,.009,.514,.666,.502,Math.abs(x)>2?'#3e661e':x===0?'#685e0a':'#8822ab',true)
  tile(-2,1.2,1.8,2.4,.038,'#693235')
  tile(-1.966,1.234,1.732,2.332,.04,'#ffc322')
  tile(-1.942,1.258,1.684,2.284,.041,'#fb751d')
  for(let i=0;i<8;i++){
   const x=-1.906+i*.187
   for(let j=0;j<3;j++){
    const z=1.308+j*.748
    face([[x,.043,z],[x+.052,.043,z],[x+.306,.043,z+.624],[x+.254,.043,z+.624]],['#b44518','#ff9733','#ffc263','#af3d11'])
   }
  }
  for(const [a,dd,sp] of [[.9,2.2,.5],[.55,1.95,-.3],[.5,1.7,.4],[.2,1.5,-.4],[.25,1.25,.3],[0,1.05,-.2]])
   d.fl('ncprints',256,128,prints,a,dd,.012,.4,.22,sp+PI/2)

  for(const [b,name,opts] of [[solid,'Hatchery',{}],[glass,'Gel shells',{transparent:true,opacity:.19,depthWrite:false}],[light,'Blacklight',{transparent:true,blending:T.AdditiveBlending,depthWrite:false}]]){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
   geo.setIndex(b.i)
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,...opts})
   mat.forceSinglePass=true
   const mesh=new T.Mesh(geo,mat)
   mesh.name='Mothgoo · '+name
   mesh.position.copy(V(-28,F0,34))
   mesh.rotation.y=E
   G.add(mesh)
  }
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

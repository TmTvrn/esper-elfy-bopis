// Art Room (#45) seat: art-toys3. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Products #286-287 Nightcrawler Club, #291-293 Peppermoon, #294-295 Archways, #298-300 Doodlevolt, #304-305 Ghoul Patrol,
// #306 Pop Ops Cloud Stack, #307 Pop Ops Rock Drop and #315-316 Oddbean Learning Goods.
// Groups are named by level: toys30 (y 0), toys31 (y 6, unused), toys32 (y 12.08). Rough blockout: flat colours, primitives and
// canvas plates drawn in code (no source image is copied). Presentation only: no layout.json item, stock row or schedule row is touched.
// Original names and art only: no humans, no Earth animals, no real marks, the Esper Elfy logo stays out.
import {thin} from '../../core/thin-mesh.mjs'
import * as T from 'three'
import {V,ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import mgLogo from '../../../assets/logos/mothgoo-logo.png?inline'
import mgWord from '../../../assets/logos/mothgoo-word.png?inline'
import gpHead from '../../../assets/logos/ghoulpatrol-header.jpg?inline'      // N42, Neon study, O ring recentred to 65%/72%
import dvLid from '../../../assets/logos/doodlevolt-lid.jpg?inline'           // N43, 2.44:1
import pmHead from '../../../assets/logos/peppermoon-header.jpg?inline'
import {roundedRectPath} from '../../core/canvas.mjs'       // N51, 2:1
import {requestRedraw} from '../../core/redraw.mjs'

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
 if(!texes.has(url)){const t=loader.load(url,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;texes.set(url,t)}
 return texes.get(url)
}
const FONT='"Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif'
const BLACK='"Arial Black","Trebuchet MS",Verdana,sans-serif'
const SERIF='Georgia,"Times New Roman",serif'

function star(a,cx,cy,r,r2,pts=5,rot=-PI/2){a.beginPath();for(let i=0;i<pts*2;i++){const rad=i%2?r2:r,an=rot+i*PI/pts;a.lineTo(cx+rad*cos(an),cy+rad*sin(an))};a.closePath()}
function bolt(a,x,y,s,c,o='#14101e'){a.beginPath();a.moveTo(x+.1*s,y-.5*s);a.lineTo(x-.28*s,y+.06*s);a.lineTo(x-.02*s,y+.06*s);a.lineTo(x-.14*s,y+.52*s);a.lineTo(x+.3*s,y-.1*s);a.lineTo(x+.04*s,y-.1*s);a.closePath();a.fillStyle=c;a.fill();if(o){a.lineWidth=s*.07;a.strokeStyle=o;a.lineJoin='round';a.stroke()}}

// ---- Nightcrawler Club (#286-287, B1 master): the logo and MOTHGOO lettering are cropped runtime PNGs (see build()); the creature is rebuilt
// from the master with the skull and lightning wing marks. The pot and pack labels below stay drawn in code.
// Product labels: a goo pot top and the blister card art.
function ncFace(a,W,H){
 const g=a.createRadialGradient(W*.5,H*.46,W*.08,W*.5,H*.5,W*.48)
 g.addColorStop(0,'#531ea3');g.addColorStop(.72,'#34156b');g.addColorStop(1,'#1e0a42')
 a.fillStyle=g;a.beginPath();a.arc(W/2,H*.5,W*.47,0,tau);a.fill()
 a.strokeStyle='#d4ff3b';a.lineWidth=H*.022;a.stroke()
 for(let i=0;i<3;i++){
  star(a,W*.5,H*.52,W*(i===0?.41:i===1?.34:.26),W*(i===0?.29:i===1?.24:.18),13,PI/2+i*.11)
  a.fillStyle=i===0?'#591178':i===1?'#a329cc':'#df5ff0';a.fill()
 }
 a.strokeStyle='#c2ff2e';a.lineWidth=H*.028;a.lineCap='round'
 for(const s of [-1,1]){a.beginPath();a.moveTo(W*(.5+s*.09),H*.35);a.quadraticCurveTo(W*(.5+s*.21),H*.14,W*(.5+s*.32),H*.14);a.stroke()}
 a.fillStyle='#eeff66';a.beginPath();a.arc(W*.8,H*.24,H*.068,0,tau);a.fill()
 a.fillStyle='#fffef0';a.beginPath();a.arc(W*.78,H*.22,H*.022,0,tau);a.fill()
 for(const [dx,dy,r] of [[-.13,.51,.076],[.13,.51,.076],[0,.42,.106]]){
  a.fillStyle='#1d0730';a.beginPath();a.arc(W*(.5+dx),H*dy,H*(r+.016),0,tau);a.fill()
  a.fillStyle='#e5ff3b';a.beginPath();a.arc(W*(.5+dx),H*dy,H*r,0,tau);a.fill()
  a.fillStyle='#14101e';a.beginPath();a.ellipse(W*(.5+dx),H*dy,H*r*.2,H*r*.72,0,0,tau);a.fill()
  a.fillStyle='#fffef2';a.beginPath();a.arc(W*(.5+dx)-H*r*.34,H*dy-H*r*.34,H*r*.22,0,tau);a.fill()
 }
 a.fillStyle='#210838';a.fillRect(0,H*.76,W,H*.24)
 a.strokeStyle='#9fe81e';a.lineWidth=H*.014;a.beginPath();a.moveTo(W*.08,H*.76);a.lineTo(W*.92,H*.76);a.stroke()
}
function ncCard(a,W,H){      // the master's blister card: plum card, lime keyline, crescent, stars, dripping title, clear moth blister, lime MOTHGOO
 const g=a.createLinearGradient(0,0,0,H)
 g.addColorStop(0,'#210844');g.addColorStop(.5,'#371066');g.addColorStop(1,'#1c0638')
 a.fillStyle=g;roundedRectPath(a,0,0,W,H,H*.045);a.fill()
 a.strokeStyle='#c2ff2e';a.lineWidth=H*.015;roundedRectPath(a,H*.02,H*.02,W-H*.04,H-H*.04,H*.035);a.stroke()
 a.strokeStyle='rgba(232,140,255,.45)';a.lineWidth=H*.006;roundedRectPath(a,H*.042,H*.042,W-H*.084,H-H*.084,H*.024);a.stroke()
 a.fillStyle='#e6ff66';for(const [x,y,r] of [[.14,.2,.02],[.86,.18,.018],[.82,.34,.016],[.17,.35,.015],[.14,.83,.014],[.86,.83,.014]])star(a,W*x,H*y,H*r,H*r*.32,4),a.fill()
 // subtle skull dot & lightning micro-emblems at top corners
 a.fillStyle='#c8ff28';a.beginPath();a.arc(W*.13,H*.095,H*.018,0,tau);a.fill()
 bolt(a,W*.87,H*.095,H*.046,'#e8ff42',null)
 a.fillStyle='rgba(20,6,38,.78)';roundedRectPath(a,W*.1,H*.84,W*.8,H*.11,H*.02);a.fill()
 a.strokeStyle='rgba(235,215,255,.82)';a.lineWidth=H*.01;a.beginPath();a.moveTo(W*.3,H*.3);a.bezierCurveTo(W*.1,H*.3,W*.02,H*.5,W*.06,H*.68);a.bezierCurveTo(W*.1,H*.8,W*.3,H*.82,W*.5,H*.78);a.bezierCurveTo(W*.7,H*.82,W*.9,H*.8,W*.94,H*.68);a.bezierCurveTo(W*.98,H*.5,W*.9,H*.3,W*.7,H*.3);a.bezierCurveTo(W*.6,H*.34,W*.4,H*.34,W*.3,H*.3);a.stroke()
}
// Footprints for the floor trail: crisp paired glowing lime slime rings.
function prints(a,W,H){
 a.clearRect(0,0,W,H)
 for(const [x,y,rx,ry] of [[.3,.54,.175,.31],[.71,.46,.155,.28]]){
  a.strokeStyle='rgba(162,255,34,.32)';a.lineWidth=H*.21;a.beginPath();a.ellipse(W*x,H*y,W*rx,H*ry,0,0,tau);a.stroke()
  a.strokeStyle='#b8ff1a';a.lineWidth=H*.115;a.beginPath();a.ellipse(W*x,H*y,W*rx,H*ry,0,0,tau);a.stroke()
  a.strokeStyle='#faff96';a.lineWidth=H*.042;a.beginPath();a.ellipse(W*x,H*y,W*rx,H*ry,0,0,tau);a.stroke()
 }
}

// ---- Peppermoon (#292 logo: cream script on plum, navy moon disc, crimson poppy, stars) -------------------------------
function pmLogo(a,W,H){
 a.clearRect(0,0,W,H)
 a.fillStyle='#4a1f4a';roundedRectPath(a,W*.03,H*.2,W*.94,H*.62,H*.1);a.fill()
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
 a.fillStyle='#2b2f38';roundedRectPath(a,0,0,W,H,H*.2);a.fill()
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round';a.font=`900 ${H*.66}px ${BLACK}`
 a.strokeStyle='#14161c';a.lineWidth=H*.16;a.strokeText('ARCHWAYS',W/2,H*.52,W*.92);a.fillStyle='#a8dd2a';a.fillText('ARCHWAYS',W/2,H*.52,W*.92)
 a.fillStyle='rgba(255,255,255,.28)';a.fillRect(W*.06,H*.26,W*.88,H*.04)
}
function awTag(a,W,H){a.fillStyle='#e8e4d8';roundedRectPath(a,0,0,W,H,H*.2);a.fill();a.fillStyle='#2b2f38';a.font=`900 ${H*.3}px ${FONT}`;a.textAlign='center';a.textBaseline='middle';a.fillText('ROLLER BOT',W/2,H*.35,W*.9);a.font=`700 ${H*.2}px ${FONT}`;a.fillStyle='#e8751a';a.fillText('follows the path',W/2,H*.7,W*.9)}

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
 a.fillStyle='#16224a';roundedRectPath(a,W*.2,H*.66,W*.6,H*.24,H*.05);a.fill();a.strokeStyle='#8f98ab';a.lineWidth=H*.025;a.stroke()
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
 a.fillStyle='#16224a';roundedRectPath(a,0,0,W,H,H*.12);a.fill();a.strokeStyle='#e03030';a.lineWidth=H*.05;a.stroke()
 a.fillStyle='#efe4cc';a.textAlign='center';a.textBaseline='middle';a.font=`900 ${H*.28}px ${BLACK}`;a.fillText('WORKING SAMPLE',W/2,H*.3,W*.9)
 a.font=`700 ${H*.17}px ${FONT}`;a.fillStyle='#ffd23a';a.fillText('1 CRANK THE STACK DOWN   2 PRESS THE STAR',W/2,H*.6,W*.94)
 a.fillStyle='#8f98ab';a.fillText('STAND CLEAR, IT POPS UP',W/2,H*.83,W*.9)
}

// ---- Oddbean Learning Goods (#315): cream tray, each letter a different tactile slider ------------------------------
function obPanel(a,W,H){
 a.fillStyle='#efe6d0';roundedRectPath(a,0,0,W,H,H*.05);a.fill();a.strokeStyle='#d8cdb0';a.lineWidth=H*.02;a.stroke()
 a.fillStyle='#f6efdc';roundedRectPath(a,W*.04,H*.2,W*.92,H*.44,H*.04);a.fill()
 const L=[['O','#7a2f84'],['d','#1a9c8c'],['d','#f26a1f'],['b','#2a5ad6'],['e','#f5c21a'],['a','#d83a62'],['n','#1a9c8c']]
 a.textAlign='center';a.textBaseline='alphabetic';a.lineJoin='round';a.font=`900 ${H*.4}px ${FONT}`
 L.forEach(([c,col],i)=>{const x=W*(.13+i*.123);a.strokeStyle='rgba(0,0,0,.25)';a.lineWidth=H*.04;a.strokeText(c,x+3,H*.6+3);a.fillStyle=col;a.fillText(c,x,H*.6);a.strokeStyle='rgba(255,255,255,.4)';a.lineWidth=H*.01;a.strokeText(c,x-2,H*.585)})
 // slider slots and beads
 for(const [x,c] of [[.1,'#f5c21a'],[.23,'#f26a1f'],[.36,'#d83a62'],[.49,'#2a5ad6'],[.62,'#d83a62'],[.75,'#f26a1f'],[.88,'#f5c21a']]){a.fillStyle='rgba(0,0,0,.18)';roundedRectPath(a,W*x-4,H*.26,8,H*.3,4);a.fill();a.fillStyle=c;a.beginPath();a.arc(W*x,H*(.32+((x*13)%.1)*2),H*.04,0,tau);a.fill()}
 a.fillStyle='#f6efdc';roundedRectPath(a,W*.05,H*.72,W*.9,H*.2,H*.1);a.fill();a.strokeStyle='#d8cdb0';a.stroke()
 const cols=['#7a2f84','#1a9c8c','#f26a1f','#2a5ad6','#f5c21a','#d83a62']
 a.font=`900 ${H*.11}px ${FONT}`;a.textBaseline='middle';a.textAlign='left'
 const str='LEARNING GOODS';let tw=0;const ws=[...str].map(c=>a.measureText(c).width+H*.012);tw=ws.reduce((u,v)=>u+v,0);let x=W*.5-tw/2+W*.03;[...str].forEach((c,k)=>{a.fillStyle=cols[k%6];a.fillText(c,x,H*.82);x+=ws[k]})
 a.fillStyle='#1a9c8c';a.beginPath();a.arc(W*.1,H*.82,H*.05,0,tau);a.fill();a.fillStyle='#f26a1f';a.beginPath();a.arc(W*.1,H*.82,H*.028,0,tau);a.fill()
 a.fillStyle='#7a2f84';a.beginPath();a.arc(W*.9,H*.82,H*.045,0,tau);a.fill();a.fillStyle='#f5c21a';a.beginPath();a.arc(W*.9,H*.82,H*.022,0,tau);a.fill()
}

// ---- small plates and headers -----------------------------------------------------------------------------------------
function header(a,W,H,txt,fg,bg,rim,sub){
 a.fillStyle=bg;roundedRectPath(a,0,0,W,H,H*.18);a.fill();a.lineWidth=H*.07;a.strokeStyle=rim;a.stroke()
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
  const ink='#120820',grape='#5d1c88',uv='#c46aff',orchid='#ef78ff',acid='#c8ff07',lemon='#faff53',teal='#12eab8',pearl='#fffde9',gold='#ff932d'
  const sides=[-1,1]
  // Local metres (across, up, out). Hand-authored vertex-color gradients and rim highlights
  // batch into 4 shared geometries (+1 draw call for translucent slime glaze).
  const batch=()=>({p:[],c:[],i:[]}),solid=batch(),glass=batch(),slime=batch(),light=batch(),colors=new Map()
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
  const flatSpot=(x,y,z,rx,rz,cIn,cOut=cIn,n=14,b=solid)=>{
   const ctr=vertex(b,[x,y,z],cIn)
   const ring=circle(n,(u,v)=>vertex(b,[x+rx*u,y,z+rz*v],cOut))
   for(let i=0;i<n;i++)b.i.push(ctr,ring[i],ring[(i+1)%n])
  }
  function ring2d(x,y,z,rx,ry,w,cIn,cOut=cIn,flat=false,n=14,b=solid){
   const inner=circle(n,(u,v)=>vertex(b,flat?[x+(rx-w)*u,y,z+(ry-w)*v]:[x+(rx-w)*u,y+(ry-w)*v,z],cIn))
   const outer=circle(n,(u,v)=>vertex(b,flat?[x+rx*u,y,z+ry*v]:[x+rx*u,y+ry*v,z],cOut))
   join(b,inner,outer)
  }
  // Rounded faceted cabochons with dark equator, specular band and bright crown.
  function gem(x,y,z,w,h,t,c,edge=ink,n=7,b=solid){
   const rim=circle(n,(u,v)=>vertex(b,[x+w*u,y+h*v,z],edge))
   const cap=circle(n,(u,v)=>vertex(b,[x+w*.66*u,y+h*.66*v,z+t*.74],v>.65&&u<.1?pearl:c))
   join(b,rim,cap)
   const top=vertex(b,[x,y,z+t],c),back=vertex(b,[x,y,z-t*.62],edge)
   for(let i=0;i<n;i++)b.i.push(cap[i],cap[(i+1)%n],top,rim[(i+1)%n],rim[i],back)
  }
  const spot=(x,y,z,w,h,c,n=7,b=solid)=>face(circle(n,(u,v)=>[x+u*w,y+v*h,z]),c,b)
  const panel=(x,y,z,w,h,a,bCol=a,b=solid)=>face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],[a,a,bCol,bCol],b)
  const box=(x,y,z,w,h,t,c)=>d.b(x,z,y,w,t,h,c,true)
  const starLamp=(x,y,z,r,c,glowC='#8c4027')=>{
   for(const s of sides)face([[x,y+r*s,z],[x-r*.19,y,z],[x,y-r*.17*s,z],[x+r*.19,y,z]],c)
   face([[x-r,y,z],[x,y+r*.19,z],[x+r,y,z],[x,y-r*.19,z]],c)
   spot(x,y,z+.001,r*.14,r*.14,pearl,5)
   paint(x,y,z+.002,r*2.8,r*2.8,glowC)
  }
  // Swept faceted pipes, ribs, and tensioned slime strands with variable radius.
  function pipe(path,z,r,c,n=7,b=solid){
   let prev
   path.forEach(([x,y,m=1],i)=>{
    const p=path[Math.max(0,i-1)],q=path[Math.min(path.length-1,i+1)],a=Math.atan2(q[1]-p[1],q[0]-p[0])
    const ring=circle(n,(u,v,k)=>vertex(b,[x-sin(a)*r*m*u,y+cos(a)*r*m*u,z+r*m*v],Array.isArray(c)?c[k%c.length]:c))
    if(prev)join(b,prev,ring)
    prev=ring
   })
  }
  const blue=['#07172f','#153f65','#5894bb','#235474','#101732','#3e2852','#181328','#161c2b']
  const plum=['#400d5b','#9e2dc9','#ea77d9','#7e229d','#351035','#3c0d47','#311b3a','#55265d']
  const brass=['#5c1b23','#e8781b','#fff698','#f75418','#972724','#4b1718','#451323','#723528']
  const mag=['#4a0b68','#c420e6','#ff88f6','#9d1ac9','#380950','#6b148f','#ff5ce6','#7d18ab']
  function flange(x,y,z,r,ang,col=brass,studs=6){
   const dx=cos(ang),dy=sin(ang)
   pipe([[x-dx*.03,y-dy*.03,.95],[x-dx*.018,y-dy*.018,1.08],[x+dx*.018,y+dy*.018,1.08],[x+dx*.03,y+dy*.03,.95]],z,r,col,10)
   for(let k=0;k<studs;k++){
    const a=tau*k/studs,u=cos(a),v=sin(a)
    if(v>-.22)gem(x-dy*r*.96*u,y+dx*r*.96*u,z+r*.96*v,.015,.015,.013,'#ffd15c','#5a210c',5)
   }
  }
  function lathe(x,y,z,profile,n=9,b=solid){
   let prev
   for(const [dy,r,c] of profile){
    const ring=circle(n,(u,v,k)=>vertex(b,[x+r*u,y+dy,z+r*v],Array.isArray(c)?c[k%c.length]:c))
    if(prev)join(b,prev,ring)
    prev=ring
   }
  }
  function petal(x,y,z,X,Y,w,base,mid,tip,lift=.84,b=solid){
   const a=Math.atan2(Y-y,X-x),u=w*sin(a),v=-w*cos(a)
   const p=[x,y,z],q=[X,Y,z+w*.22],m=[x*.49+X*.51,y*.49+Y*.51,z+w*lift]
   for(const s of sides){
    const e=[x*.53+X*.47+s*u,y*.53+Y*.47+s*v,z+w*.12]
    face([p,e,m],[base,s<0?base:mid,mid],b)
    face([q,e,m],[tip,s<0?base:mid,mid],b)
    face([p,e,q],[base,base,tip],b)
   }
  }
  function drip(x,y,z,r,h,cTop='#5b8a04',cMid=acid,cTip=lemon){
   lathe(x,y,z,[[0,r*1.48,cTop],[-h*.26,r*.44,'#93d200'],[-h*.66,r*.52,cMid],[-h+r*.22,r*1.04,'#c6ff12'],[-h-r*.58,r*.74,cTip],[-h-r*.86,0,cMid]],7)
   lathe(x,y,z,[[-h*.2,r*.54,cMid],[-h+r*.2,r*1.16,cTip],[-h-r*.62,r*.82,pearl],[-h-r*.9,0,cMid]],7,slime)
   spot(x-r*.26,y-h+r*.14,z+r*1.04,r*.24,r*.38,pearl,5)
  }
  function bubble(x,y,z,r,c='#c4ef32',core='#174f6c'){
   gem(x,y,z,r,r,r*.45,core,c,10,glass)
   const arc=(a,len,radius,thickness,col,b=solid)=>pipe(Array.from({length:7},(_,i)=>[x+radius*cos(a+i*len/6),y+radius*sin(a+i*len/6),i===0||i===6?.16:1]),z+.27*r,thickness,col,4,b)
   arc(3.15,2.85,r*.95,r*.04,c)
   arc(.32,2.35,r*.95,r*.032,'#5ce2f0')
   arc(1.62,.92,r*.78,r*.062,'#e8fffd')
   arc(4.2,1.3,r*.72,r*.085,c,slime)
   spot(x+r*.41,y-r*.52,z+.44*r,r*.12,r*.075,lemon,5)
   spot(x-r*.58,y+r*.28,z+.44*r,r*.065,r*.085,pearl,4)
  }

  // ---- Central Display Cabinet, Nightcrawler Club Sign & Glowing Teal/Lime Pedestal ----
  box(0,.03,.019,3,3.02,.045,'#260e43')
  panel(0,.09,.044,2.98,2.9,'#110623','#461360')
  panel(0,.7,.046,1.36,1.32,'#0c041a','#24083e')
  for(const s of sides){
   box(1.5*s,.05,.052,.055,2.96,.08,'#451368')
   panel(1.478*s,.22,.094,.014,2.72,'#6b2c99','#eb66ff')
   for(const y of [.115,.98,1.98,3.025])gem(1.438*s,y,.109,.032,.032,.022,gold,'#512112',6)
  }
  for(const y of [.035,2.99])box(0,y,.06,3.08,y<1?.13:.075,.095,'#661580')
  panel(0,2.965,.11,3.05,.044,'#8ed60a',lemon)
  paint(0,2.99,.115,1.52,.11,'#5e8a05')
  for(const x of [-1.2,-.75,.75,1.2])gem(x,.1,.112,.022,.022,.015,gold,ink,6)
  // Cropped runtime Nightcrawler Club logo (preserved intact) + star lamps
  box(0,1.965,.075,1.94,.97,.02,'#2a0b52')
  paint(0,2.45,.052,1.35,.55,'#6a15c4')
  d.pl2(mgLogo,0,.09,2.45,1.9,1.9*252/512)
  for(const [x,y,r,c] of [[-1.16,2.74,.052,'#ffdd9b'],[-1.06,2.31,.031,'#ffe4b5'],[-1.29,2.49,.028,'#ff9ee6'],[1.08,2.56,.048,'#ffdd9b'],[1.29,2.76,.03,'#fff2a6'],[1.19,2.24,.032,'#ff9ee6'],[-1.03,2.08,.025,lemon],[1.03,2.08,.025,lemon]])
   starLamp(x,y,.106,r,c)
  // Pedestal preserving MOTHGOO wordmark (mgWord) intact + glowing teal/lime slime pool & drips
  box(0,-.077,.233,1.1,.697,.483,'#2e104d')
  box(0,.62,.27,1.18,.072,.47,'#571565')
  panel(0,.627,.507,1.18,.066,'#641672','#de58f5')
  panel(0,.615,.505,1.14,.014,'#ff9d3b','#ffd468')
  panel(0,.12,.512,1.04,.054,'#8ed606',lemon)
  paint(0,.145,.516,.56,.085,'#699a04')
  panel(0,.225,.486,1,.27,'#852da2','#d95be0')
  panel(0,.235,.49,.98,.25,ink)
  d.pl2(mgWord,0,.495,.36,.9,.9*55/256)
  for(const s of sides){
   gem(s*.548,.665,.51,.026,.026,.02,gold,'#61172e',6)
   gem(s*.52,.145,.515,.017,.017,.012,gold,ink,6)
  }
  // Glowing teal-to-acid-lime slime puddle atop the pedestal + drips flanking MOTHGOO
  flatSpot(0,.695,.30,.51,.175,teal,'#0a6d62',16)
  flatSpot(0,.697,.31,.38,.13,acid,teal,14)
  flatSpot(0,.699,.32,.22,.085,lemon,acid,12)
  flatSpot(0,.701,.31,.45,.155,acid,teal,14,slime)
  ring2d(0,.696,.30,.52,.18,.038,acid,'#10a888',true,16,slime)
  for(const [x,r,h] of [[-.52,.024,.18],[-.45,.018,.085],[.45,.019,.095],[.52,.026,.19]])drip(x,.688,.51,r,h)
  for(const s of sides)drip(s*.58,.685,.34,.022,.16)
  paint(0,1.37,.05,1.02,.76,'#7415f0')
  paint(0,1.58,.051,.68,.4,'#601ad8')
  paint(0,.98,.052,.64,.36,'#1a7a5c')
  paint(0,.704,.34,.56,.165,'#19b88e',true)
  paint(0,.706,.35,.32,.125,'#b8d818',true)

  // ---- Centerpiece MOTHGOO Hero Sculpt: layered faceted wings, glowing skull & bolt runes,
  //      lush 3-tier violet ruff, 3 neon-yellow eyes, feathery antennae & cascading lime slime ----
  for(const s of sides){
   const side=pts=>pts.map(([x,y,r])=>[s*x,y,r])
   const wing=(outline,ridge,z,cIn,cMid,cRim)=>{
    const pts=outline.map(([x,y,c])=>[x*s,y,z,c])
    const r0=[s*ridge[0],ridge[1],z+.068],r1=[s*ridge[2],ridge[3],z+.044]
    for(let i=0;i<pts.length;i++){
     const a=pts[i],b=pts[(i+1)%pts.length]
     const apex=a[1]+b[1]>2*(ridge[1]-.06)?r0:r1
     face([a,b,apex],[a[3],b[3],cIn])
     face([a,b,[s*ridge[0],ridge[1],z-.058]],[grape,grape,ink])
     face([[a[0]+s*.03,a[1]-.06,.052],[b[0]+s*.03,b[1]-.06,.052],[s*ridge[0],ridge[1]-.04,.052]],'#18052b')
    }
    pipe(side([...outline,outline[0]].map(([x,y])=>[x,y])),z+.006,.012,['#59156e',uv,orchid,'#551260'],6)
    pipe(side([[ridge[0],ridge[1]],[ridge[2],ridge[3]]]),z+.052,.011,[cMid,cRim,uv,grape],5)
   }
   // Hindwing (lower lush purple fan with neon acid-lime scalloped drip rim)
   wing([[.06,1.45,grape],[.31,1.385,grape],[.485,1.285,uv],[.60,1.155,orchid],[.64,1.00,uv],[.618,.892,acid],[.562,.828,acid],[.502,.888,grape],[.436,.805,acid],[.335,.884,grape],[.262,.845,acid],[.178,.965,grape],[.078,1.22,grape]],[.33,1.14,.42,.97],.195,'#160524','#7d24ad',orchid)
   // Forewing (sweeping arched upper wing with crisp beveled violet planes)
   wing([[.075,1.495,grape],[.255,1.468,uv],[.425,1.375,orchid],[.555,1.245,orchid],[.612,1.12,uv],[.495,1.158,grape],[.368,1.11,grape],[.28,1.148,grape],[.205,1.24,grape]],[.32,1.32,.45,1.22],.258,'#1b0628','#9329cc','#ffa8ff')
   // Sculpted curved wing veins + bright upper edge highlight
   for(const path of [[[.085,1.455],[.172,1.275],[.245,1.105],[.405,.885]],[[.242,1.125],[.352,1.032],[.452,1.05],[.555,1.068],[.622,.992]],[[.12,1.44],[.27,1.36],[.42,1.255],[.57,1.145]]])
    pipe(side(path),.258,.013,[ink,'#b644e0',uv,'#2b0d48'],5)
   pipe(side([[.21,1.47,.14],[.34,1.415],[.45,1.335],[.54,1.24,.18]]),.28,.009,'#ffe0ff',4)
   // Sweeping crescent fan of 5 luminous lime-to-lemon teardrop wing windows
   for(let k=0;k<5;k++){
    const x=.26+k*.074,y=1.125-.035*Math.abs(k-2)
    const tx=x+.038+.012*k,ty=y-.115+.016*Math.abs(k-2)
    petal(x*s,y,.266,tx*s,ty,.032,'#5e8a06',acid,lemon,.75)
    petal(x*s,y-.012,.282,(x*.25+tx*.75)*s,(y*.25+ty*.75),.016,acid,lemon,pearl,.6,slime)
    paint(s*(x+tx)/2,(y+ty)/2,.29,.055,.075,'#5e8204')
   }
   // Continuous acid-lime slime fringe + 5 varied-length thick dripping goo tendrils cascading toward pedestal
   pipe(side([[.615,.90,.85],[.562,.84,1.15],[.502,.885,.72],[.436,.818,1.22],[.335,.885,.78],[.262,.855,1.05]]),.222,.018,['#6d9e04',acid,lemon,'#a2e008'],6)
   for(const [x,y,r,h] of [[.60,.89,.018,.085],[.558,.845,.026,.115],[.438,.825,.033,.132],[.338,.88,.017,.075],[.264,.865,.023,.105]])
    drip(x*s,y,.222,r,h)
   // Trapped translucent gel bubbles inside wing membrane
   for(const [x,y,r] of [[.46,1.23,.017],[.36,.94,.015],[.535,.95,.02],[.305,1.35,.012],[.565,1.01,.011],[.24,1.04,.013]]){
    gem(s*x,y,.305,r,r,.008,'#4f147a',acid,6)
    gem(s*x,y,.308,r*1.15,r*1.15,.01,lemon,pearl,6,glass)
   }
   // Curled translucent lime-gold gel legs hugging the luminous belly
   for(const [y,x] of [[1.225,.11],[1.055,.152]]){
    pipe(side([[x-.042,y+.034],[x,y+.012],[x+.018,y-.028],[x-.003,y-.068],[x+.034,y-.108],[x+.028,y-.146]]),.375,.018,['#8c8210','#fffca8','#d8f03e','#659812'],6)
    gem((x+.028)*s,y-.146,.375,.024,.025,.02,acid,'#709412',7)
   }
  }
  // Dark folds behind the luminous fringe separate the lower wings
  // from the bright belly. Turn each ridge out toward the hem.
  for(const s of sides)for(let j=0;j<3;j++){
   const x=.26+.146*j,y=j===1?.819:.854
   petal(s*.23,1.105,.232,s*x,y,.056,'#130624','#3d1268','#c564f4',.83)
   pipe([[s*.23,1.105],[s*(x*.66+.078),.953],[s*x,y]],.246,.007,[grape,orchid,uv,grape],5)
  }
  // Viewer-left forewing: bold faceted glowing acid-lime SKULL rune
  gem(-.362,1.268,.308,.086,.086,.01,'#18052a','#531582',10)
  gem(-.362,1.284,.317,.065,.054,.017,lemon,acid,10)
  face([[-.406,1.262,.325],[-.318,1.262,.325],[-.328,1.218,.324],[-.396,1.218,.324]],[acid,acid,lemon,lemon])
  for(const tx of [-.386,-.362,-.338])face([[tx-.009,1.224,.326],[tx+.009,1.224,.326],[tx+.007,1.194,.324],[tx-.007,1.194,.324]],[acid,acid,lemon,lemon])
  for(const s of sides)spot(-.362+s*.025,1.28,.336,.018,.022,ink,7)
  face([[-.362,1.258,.336],[-.372,1.239,.336],[-.352,1.239,.336]],ink)
  paint(-.362,1.268,.339,.14,.14,'#5a8c06')
  // Viewer-right forewing: bold beveled glowing acid-lime LIGHTNING BOLT rune
  gem(.362,1.268,.308,.082,.094,.01,'#18052a','#531582',10)
  face([[.408,1.372,.32],[.302,1.264,.32],[.364,1.27,.336]],[lemon,acid,pearl])
  face([[.408,1.372,.32],[.364,1.27,.336],[.404,1.286,.32]],[lemon,pearl,acid])
  face([[.416,1.284,.32],[.356,1.264,.336],[.316,1.174,.32]],[acid,pearl,lemon])
  face([[.356,1.264,.336],[.346,1.252,.32],[.316,1.174,.32]],[pearl,acid,lemon])
  paint(.362,1.272,.339,.13,.15,'#649604')
  // Plump segmented glowing custard-yellow & lime gummy abdomen + trapped bubbles + central drop
  for(const [i,w] of [.158,.168,.156,.126,.086,.048].entries()){
   const y=1.212-.076*i
   gem(0,y,.294,w,.09,.082,i<2?'#e2d84a':lemon,i<3?'#7a6b14':'#96c800',12)
   gem(0,y,.298,w+.011,.096,.092,lemon,'#fffee0',10,slime)
   const bx=w*(i%2?.36:-.34)
   gem(bx,y-.018,.378,.015,.014,.008,lemon,pearl,6)
   if(i%2===0)spot(-bx*.7,y+.012,.384,.01,.014,pearl,5)
  }
  drip(0,.815,.302,.028,.098)
  paint(0,.94,.41,.18,.17,'#486005')
  // Lush 3-tier faceted violet/plum/magenta furry petal ruff + feathery comb antennae + lantern
  for(const s of sides){
   const comb=[[.076,1.536],[.136,1.662],[.232,1.752],[.328,1.788],[.43,1.772]]
   pipe(comb.map(([x,y])=>[s*x,y]),.31,.013,['#6d8806',lemon,'#c8ff28','#485e0e'],6)
   for(let k=0;k<12;k++){
    const t=(k+.35)/12,x=.112+.308*t,y=1.622+.325*t-.182*t*t
    petal(x*s,y,.308,(x+.03)*s,y+.082-.048*t,.015,'#5c3556','#c4e616',lemon,.75)
    petal(x*s,y,.309,(x+.082-.04*t)*s,y-.045,.016,'#462054','#92c904',acid,.75)
   }
   for(const [X,Y,w] of [[.298,1.538,.052],[.348,1.448,.055],[.312,1.362,.064],[.248,1.304,.06],[.152,1.258,.066],[.058,1.232,.062]])
    petal(s*.048,1.474,.348,s*X,Y,w,'#320548','#7e16a3','#f062e8')
   for(const [X,Y] of [[.228,1.585],[.262,1.498],[.228,1.396],[.176,1.326],[.102,1.286]])
    petal(.028*s,1.484,.394,X*s,Y,.052,'#260338','#b51fd1','#ff8af0')
   for(const [X,Y] of [[.17,1.57],[.188,1.47],[.148,1.375]])
    petal(.022*s,1.49,.422,X*s,Y,.034,'#530c7a','#d846ec','#ffb5f8')
  }
  petal(0,1.434,.406,0,1.216,.088,'#450968','#cc36de','#ff99f2')
  petal(-.076,1.505,.388,.044,1.628,.068,'#4c086a','#b62ac4','#ffa4f2')
  // Curling right-antenna glowing orb lantern
  pipe([[.422,1.774],[.464,1.746],[.476,1.698],[.462,1.66]],.316,.01,acid,5)
  gem(.462,1.608,.318,.066,.07,.058,lemon,'#75b300',10)
  gem(.462,1.608,.322,.075,.079,.065,acid,pearl,10,slime)
  spot(.442,1.632,.384,.018,.024,pearl,5)
  drip(.462,1.55,.32,.014,.045)
  paint(.462,1.61,.382,.145,.155,'#98b800')
  // Three bright neon-yellow eyes with hooded plum bezels, black vertical slits & dual catchlights
  for(const [x,y,r] of [[-.118,1.46,.054],[.118,1.46,.054],[0,1.512,.073]]){
   gem(x,y,.414,r*1.29,r*1.36,.038,'#280638','#8b22b8',10)
   gem(x,y,.45,r,r*1.09,.036,lemon,'#8ee000',12)
   spot(x,y,.488,r*.32,r*.76,ink,8)
   spot(x-r*.24,y+r*.5,.491,r*.17,r*.22,pearl,5)
   spot(x+r*.22,y-r*.36,.491,r*.09,r*.09,pearl,4)
   paint(x,y,.494,r*1.33,r*1.42,'#2e3900')
  }

  // ---- GLOW GOO POTS (left shelves) & WING PACKS (right hanging blisters) ----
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
  const flavors=['#a2f218','#9e2ae8','#ff8514','#14f2dc','#ebd2ff','#ff2492']
  const lidCols=['#92e612','#6e1ca8','#ff9d1a','#16c9b8','#9a36d6','#d91c86']
  for(const [row,y] of [1.3,.85].entries()){
   box(-1.1,y,.2,.8,.032,.3,grape)
   panel(-1.1,y,.356,.8,.038,'#95d60a',lemon)
   box(-1.1,y-.028,.177,.64,.022,.073,'#ffbe3b')
   paint(-1.1,y-.055,.062,.48,.165,'#b84214')
   for(const s of sides)gem(-1.1+.37*s,y+.017,.365,.015,.015,.009,gold,ink,6)
   for(let i=0;i<3;i++){
    const j=row*3+i,x=-1.35+i*.25,h=y+.034,z=.22,c=flavors[j],cap=lidCols[j]
    paint(x,h+.002,z,.13,.118,c,true)
    // Glowing inner goo cylinder with bright meniscus fill line
    lathe(x,h,z,[[0,.07,ink],[.022,.094,grape],[.045,.095,c],[.114,.095,c],[.14,.093,c],[.148,.091,pearl],[.152,0,c]],10)
    // Faceted outer glass jar shell + crisp left specular reflection streak
    lathe(x,h,z,[[.004,.086,uv],[.026,.106,pearl],[.145,.106,pearl],[.174,.072,uv]],10,glass)
    pipe([[x-.076,h+.03],[x-.084,h+.085],[x-.076,h+.138]],z+.068,.006,pearl,4,slime)
    // Corrugated screw lid (alternating fluted ribs) + side pull-tab + distinct toppers
    lathe(x,h,z,[[.156,.073,ink],[.174,.084,'#2b0d42'],[.21,.084,[cap,'#381054']], [.219,.072,cap],[.221,0,cap]],16)
    pipe([[x+.074,h+.165],[x+.1,h+.153],[x+.108,h+.12],[x+.096,h+.111]],z,.007,lemon,5)
    if(j===1)starLamp(x,h+.244,z,.034,'#ffd826','#a65810')
    if(j===5)lathe(x,h,z,[[.214,.056,uv],[.248,.024,'#ff87ec'],[.262,0,pearl]])
    if(j===0||j===3)gem(x,h+.224,z,.028,.02,.026,j===0?acid:teal,ink,7)
    if(j===2||j===4)gem(x,h+.224,z,.032,.015,.03,j===2?'#ffbe2e':orchid,grape,8)
    // Trapped floating bubbles/stars/swirls inside each pot
    for(let k=0;k<3;k++){
     const xp=x-.068+k*.066,yp=h+.112+.014*(k%2)
     if(j===1)starLamp(xp,yp,z+.086,.012,lemon,'#8a4810')
     else gem(xp,yp,z+.091,.011,.013,.008,j===4?ink:c,pearl,5)
    }
    if(j===3||j===5)pipe([[x-.082,h+.102],[x-.018,h+.138],[x+.045,h+.119],[x+.082,h+.132]],z+.095,.006,j===3?acid:grape,4)
    potFace(x,h+.069,z+.108,.138,.132)
    word(x,h+.019,z+.111,.123,.123*55/256)
   }
  }
  // WING PACKS: hanging blister cards on metallic peg hooks with faceted wing domes
  for(const [row,y] of [1.45,.95].entries()){
   box(1.1,y+.167,.066,.84,.032,.028,'#7c428c')
   paint(1.1,y-.175,.06,.45,.12,'#9c3a12')
   for(let i=0;i<3;i++){
    const x=.83+i*.27,h=y+.03,z=.141,c=['#b836f0','#1fff8a','#ff9a16','#ff3ab7','#1fe2ff','#ffee0c'][i+row*3]
    panel(x+.012,h-.192,.056,.246,.366,'#0c0318')
    box(x,h-.18,z-.009,.238,.36,.014,'#451662')
    card(x,h,z,.24,.36)
    title(x,h+.101,z+.004,.166,.166*252/512)
    word(x,h-.138,z+.004,.199,.199*55/256)
    spot(x,h+.156,z+.002,.03,.01,ink)
    box(x,h+.151,.132,.016,.014,.128,'#c89ad6')
    pipe([[x,h+.152],[x+.01,h+.182]],.198,.009,['#7a424c',pearl,gold],5)
    gem(x+.01,h+.182,.198,.012,.011,.011,gold,ink,5)
    // Folded miniature Mothgoo collectible inside clear faceted wing blister
    for(const s of sides){
     gem(x+.049*s,h-.018,.173,.054,.063,.02,c,ink,8)
     for(let k=0;k<3;k++)petal(x+.024*s,h,.194,x+(.044+.022*k)*s,h-.056+.012*k,.01,c,lemon,c)
     spot(x+.074*s,h+.015,.195,.009,.01,lemon,5)
    }
    gem(x,h-.02,.2,.022,.058,.014,lemon,c,8)
    gem(x,h+.025,.207,.033,.025,.015,c,grape,8)
    for(const s of [-1,0,1])spot(x+s*.015,h+(s?.025:.034),.222,.0055,.0075,lemon,5)
    gem(x,h-.018,.165,.115,.096,.08,'#bcd4ff','#e6b8ff',10,glass)
    pipe([[x-.106,h-.022,.15],[x-.098,h+.015],[x-.08,h+.034],[x-.048,h+.044,.16]],.227,.005,pearl,4)
    pipe([[x+.078,h-.058,.15],[x+.096,h-.032],[x+.098,h+.002,.15]],.22,.004,'#e8d4ff',4,slime)
   }
  }
  // Preserved GLOW GOO POTS and WING PACKS signage bars + backlit rim accent
  for(const [x,y,z,name,key] of [[-1.1,1.674,.33,'GLOW GOO POTS','ncshelfl'],[1.1,1.9,.118,'WING PACKS','ncshelfr']]){
   box(x,y-.067,(.05+z)/2,.806,.132,z-.055,'#38104a')
   panel(x,y-.072,z-.004,.82,.142,'#6b1d8c','#d255e8')
   d.pl(key,512,80,(a,w,h)=>header(a,w,h,name,acid,ink,'#ad4fbd'),x,z,y,.8,.12)
   for(const s of sides)gem(x+.377*s,y,z+.007,.015,.017,.01,gold,ink,6)
  }

  // ---- Flanking Hatchery Architecture, Industrial Goo Pipework, Valve Wheel & Worklamps ----
  function wheel(x,y,z,r,col=plum,spokes=4,glowC=null){
   const ring=circle(16,(u,v)=>[x+r*u,y+r*v])
   pipe([...ring,ring[0]],z,r*.145,col,8)
   for(let i=0;i<spokes;i++){
    const a=tau*i/spokes+.38
    pipe([[x,y],[x+r*cos(a),y+r*sin(a)]],z,.03,col,8)
   }
   gem(x,y,z,r*.31,r*.31,.046,grape,ink,8)
   gem(x,y,z+.044,r*.145,r*.145,.026,gold,'#7b3909',7)
   if(glowC)paint(x,y,z-.02,r*1.55,r*1.55,glowC)
  }
  for(const s of sides){
   const X=x=>s*x,flip=pts=>pts.map(([x,y,r])=>[X(x),y,r])
   for(let i=0;i<3;i++){
    const x=X(2.045+i*1.04)
    panel(x,-.075,.012,1.028,3.86,'#111734','#174258')
    panel(x,2.989,.019,1.017,.025,'#081728')
    for(const ry of [.35,1.55,2.75])gem(x+X(.47),ry,.024,.014,.014,.009,'#4b6c88',ink,5)
   }
   // Deeply recessed chamfered octagonal specimen bay / burst-pipe alcove frame
   const rim=flip([[1.923,.129],[1.798,.629],[1.611,.819],[1.611,2.096],[2.157,2.655],[3.716,2.81],[4.517,2.187],[4.517,.13],[1.923,.129]])
   const inner=flip([[2.0,.2],[1.88,.66],[1.7,.85],[1.7,2.04],[2.2,2.56],[3.66,2.71],[4.42,2.14],[4.42,.2],[2.0,.2]])
   for(let i=1;i<rim.length;i++){
    const a=rim[i-1],b=rim[i],ai=inner[i-1],bi=inner[i]
    // Deep recessed emerald-lime vat backdrop
    face([[ai[0],ai[1],.022],[bi[0],bi[1],.022],[X(3.07),1.42,.022]],[ai[1]<.85?'#4ea812':'#0b494e',bi[1]<.85?'#4ea812':'#0b494e','#061028'])
    // Beveled dark-steel inner reveal walls stepping from frame back to vat
    face([[a[0],a[1],.105],[b[0],b[1],.105],[bi[0],bi[1],.024],[ai[0],ai[1],.024]],['#1c3f58','#1c3f58','#091b2e','#091b2e'])
   }
   pipe(rim,.069,.068,blue,8)
   pipe(rim,.11,.045,plum,8)
   for(const [x,y] of rim)gem(x,y,.158,.025,.025,.016,gold,'#45203e',6)
   pipe(flip([[3.86,.133],[3.702,.873],[3.835,1.493],[3.683,2.789]]),.072,.046,blue,8)
   // Vertical outer framing industrial pipe down both flanks
   pipe(flip([[4.46,.15],[4.46,1.25],[4.42,2.3],[4.46,3.65]]),.14,.092,s<0?blue:plum,8)
   for(const fy of [1.15,2.35])flange(X(4.45),fy,.14,.118,PI/2,brass,6)
   // Base rail with brass bolts + glowing lower slime wash
   box(X(3.048),-.068,.055,3.05,.196,.105,'#3d145e')
   panel(X(3.048),.077,.116,3.05,.049,'#722692','#d984f5')
   for(let k=0;k<6;k++)gem(X(1.73+k*.51),.03,.134,.031,.03,.016,gold,ink,6)
   paint(X(2.914),.32,.04,1.22,.62,'#6ea810')
   paint(X(3.05),1.28,.038,.95,1.02,'#0d5e48')
   // Thick neon-lime slime curtains dripping inside upper bay rims
   for(const [x,y,r,h] of [[2.22,2.6,.028,.18],[2.39,2.64,.036,.26],[2.58,2.665,.026,.14],[3.18,2.73,.03,.21],[3.51,2.755,.038,.36],[3.98,2.54,.028,.19],[4.22,2.36,.035,.25]])
    drip(X(x),y,.094,r,h)
   // Suspended caged amber worklamp + warm golden radial throw
   const x=X(1.931),y=s<0?2.811:2.981
   box(x,y,.115,.046,.396,.068,'#182037')
   lathe(x,y,.196,[[-.118,.14,ink],[-.1,.175,gold],[-.065,.178,'#ffd44d'],[.048,.176,'#fff1b5'],[.078,.208,'#923e22'],[.124,.14,'#20223d']],10)
   for(const dx of [-.14,-.07,0,.07,.14])pipe([[x+dx*.82,y-.105],[x+dx,y-.032],[x+dx*.88,y+.074]],.378,.009,'#631a0d',5)
   box(x,y-.034,.382,.348,.016,.016,'#692128')
   paint(x,y,.39,.44,.34,'#ab530f')
   paint(x,y-.14,.042,.66,.82,'#88420e')
   // Chunky double-layered overhead industrial pipes (midnight-blue & neon-purple) + riveted brass flanges
   pipe(flip([[.041,3.722],[.315,3.403],[.576,3.356],[.991,3.56],[1.487,3.517],[1.976,3.311],[2.489,3.261],[2.956,3.398],[3.642,3.286],[4.532,3.614]]),.155,.124,s===1?plum:blue,8)
   pipe(flip([[.68,3.76],[1.22,3.62],[1.78,3.68],[2.42,3.58],[3.18,3.68],[4.1,3.54]]),.08,.098,s===1?blue:plum,8)
   for(const [fx,fy,fa] of [[.44,3.39,.05],[1.38,3.53,-.06],[2.25,3.28,-.08],[3.69,3.31,.25]])flange(X(fx),fy,.155,.156,s<0?PI-fa:fa,brass,6)
  }

  // ---- Left Glowing Specimen Porthole Bay: pressure nozzle, churning vat, bubbles & grinning orange-gold critter ----
  pipe([[-4.553,3.084],[-3.75,3.22],[-3.43,3.16],[-3.18,3.01],[-3.06,2.76]],.245,.186,plum,8)
  flange(-3.65,3.2,.245,.22,-.1,brass,6)
  lathe(-3.06,2.675,.23,[[0,.168,ink],[.048,.238,brass],[.105,.222,blue],[.168,.208,blue],[.202,.245,brass],[.255,.2,blue]],12)
  // Oversized stretching neon-lime drop emerging from pressure nozzle
  drip(-3.06,2.685,.23,.094,.41)
  paint(-3.06,2.34,.25,.24,.32,'#6e9e06')
  // Churning bottom emerald-lime slime pool & submerged bronze agitator wheel
  wheel(-2.667,.485,.142,.335,brass,6,'#52880a')
  for(const [bx,by,br] of [[-2.95,.22,.14],[-2.68,.24,.17],[-2.38,.21,.15],[-2.14,.18,.11],[-3.26,.19,.12],[-3.62,.2,.14]]){
   gem(bx,by,.16,br,br*.62,.05,acid,'#427a06',8)
   gem(bx,by+.02,.18,br*.7,br*.42,.04,lemon,acid,7,slime)
  }
  paint(-2.85,.32,.19,.88,.34,'#78b808')
  // Rising chain of glowing translucent bubbles + giant specimen bubble
  for(const [x,y,r] of [[-2.474,.5,.122],[-2.291,.738,.168],[-2.098,1.063,.21],[-1.955,1.369,.09],[-2.237,1.567,.085],[-3.095,.647,.082],[-3.252,.882,.172],[-3.516,1.199,.248],[-3.32,1.622,.118],[-3.647,1.963,.295],[-4.073,.34,.122],[-4.12,1.48,.16],[-3.92,2.18,.095],[-2.12,1.88,.11],[-2.743,1.694,.47]])
   bubble(x,y,.15,r)
  // Subtle diagonal glass specular reflection stripes across the left specimen glazing
  for(const ox of [-3.9,-2.55])face([[ox,.4,.21],[ox+.22,.4,.21],[ox+.95,2.42,.21],[ox+.73,2.42,.21]],['#6cf2ff','#6cf2ff','#d8fffe','#d8fffe'],glass)

  // ---- Right Burst-Pipe Alcove: clear goo return pipe, glowing magenta valve wheel, hazard trough & ruptured flange ----
  const ret=[[2.145,3.668],[2.343,3.288],[2.392,2.93],[2.413,2.666],[2.527,2.432],[2.723,2.286],[3.089,2.192],[3.436,1.994],[3.963,1.635],[4.517,1.555]]
  pipe(ret,.196,.162,['#beeccc','#43a8da','#abdeba','#76daba'],8,glass)
  pipe(ret.map(([x,y])=>[x+.014,y-.058]),.202,.072,['#4e8810','#9ae204','#c4ff1c','#3e8a26'],7)
  pipe(ret.map(([x,y])=>[x+.012,y-.048]),.21,.086,[acid,lemon,teal,acid],7,slime)
  for(const o of [-1,1])pipe(ret.map(([x,y],i)=>[x+o*Math.max(0,.148-i*.022),y+o*Math.min(.148,i*.024)]),.214,.013,'#92d4de',4)
  for(const [x,y,r] of [[2.4,2.764,.08],[2.461,2.548,.052],[2.745,2.289,.1],[2.933,2.218,.06],[3.328,.348,.135],[2.643,.327,.082],[3.032,.636,.1],[3.82,.42,.11],[2.26,.54,.075]])
   bubble(x,y,.258,r)
  for(const [fx,fy,fa] of [[2.38,3.04,-1.45],[2.41,2.82,-1.35],[4.24,1.6,-.2]])flange(fx,fy,.2,.202,fa,brass,6)
  // Glowing magenta industrial valve wheel on the right return pipe
  wheel(3.33,2.052,.372,.308,mag,4,'#9a14c8')
  drip(2.723,2.191,.22,.034,.24)
  drip(3.05,2.15,.22,.024,.15)
  // Hazard-striped catch trough + overflowing slime skirt & drips
  box(3.006,.909,.147,2.187,.22,.231,'#251a3c')
  box(3.006,1.115,.149,2.27,.064,.252,'#9b2498')
  for(let j=0;j<7;j++){
   const x=1.976+j*.292
   face([[x,.925,.268],[x+.128,.925,.268],[x+.252,1.107,.268],[x+.124,1.107,.268]],['#b8481c','#b8481c','#ffbe2e','#ffbe2e'])
  }
  // Glossy slime puddle cresting over the trough lip
  pipe([[2.14,1.18,1],[2.45,1.185,1.25],[2.85,1.175,.85],[3.28,1.185,1.1],[3.66,1.18,1]],.275,.024,['#6a9e04',acid,lemon,'#a6e610'],6)
  for(const [x,r,h] of [[2.22,.024,.19],[2.52,.034,.35],[2.68,.022,.14],[3.26,.024,.17],[3.57,.032,.21]])drip(x,1.178,.285,r,h)
  // Ruptured steel & brass pipe flange bursting out of the right alcove wall behind the tiny purple pal
  pipe([[4.46,1.44],[4.02,1.40],[3.82,1.38]],.175,.148,blue,8)
  flange(3.88,1.385,.175,.186,.08,brass,6)
  spot(3.8,1.38,.182,.135,.135,'#1e062c',8)
  for(let k=0;k<6;k++){
   const a=tau*k/6+.25
   petal(3.82+.1*cos(a),1.38+.1*sin(a),.19,3.82+.22*cos(a),1.38+.22*sin(a),.032,'#264c72','#6ea4c8',gold,.6)
  }
  paint(3.78,1.36,.22,.34,.34,'#a82096')
  // Bubbling lower emerald-lime slime mounds in right alcove vat
  for(const [bx,by,br] of [[2.45,.2,.14],[2.88,.22,.18],[3.38,.2,.16],[3.88,.22,.14]]){
   gem(bx,by,.16,br,br*.62,.05,acid,'#3c7a08',8)
   gem(bx,by+.02,.18,br*.72,br*.42,.04,lemon,acid,7,slime)
  }

  // ---- Sculpted Playful Slime Critters (Left orange-gold bubble critter + Right acid-green monster & tiny purple pal) ----
  function glop(x,y,r,c,edge,hi,twoEye=true,gaze=0){
   const z=.236
   spot(x,y-.022,.096,r*1.2,r*.95,'#08142b')
   gem(x,y,z,r,r*.88,.09,c,edge,10)
   gem(x,y+.02*r,z+.012,r*1.04,r*.92,.096,hi,c,10,slime)
   // Specular gel dome highlight
   spot(x-r*.34,y+r*.36,z+.094,r*.18,r*.12,pearl,5)
   // Knobby waving arms, horn-legs & stubby slime feet
   const limbs=twoEye
    ?[[-.96,-.25],[.94,-.25],[-.76,.36],[.72,.44],[-.34,.84],[.2,.86]]
    :[[-.98,.12],[.98,.12],[-.7,-.48],[.7,-.48],[-.38,.86],[0,.98],[.38,.86]]
   for(const [u,v] of limbs){
    const X=x+u*r*1.24,Y=y+v*r*1.24
    pipe([[x+u*r*.64,y+v*r*.6],[X,Y]],z+.018,r*.122,[edge,c,hi,edge],5)
    gem(X,Y,z+.024,r*.18,r*.18,.032,hi,edge,6)
   }
   // Expressive wide pop-out eyes
   for(const s of twoEye?sides:[0]){
    const X=x+s*r*.42,Y=y+(twoEye?.64:.1)*r
    gem(X,Y,z+.072,r*(twoEye?.31:.35),r*(twoEye?.32:.35),.044,'#f2ffcf',edge,9)
    spot(X+gaze*r*.07-s*r*.04,Y,z+.118,r*.14,r*.17,ink,8)
    spot(X+gaze*r*.07-s*r*.04-r*.05,Y+r*.075,z+.12,r*.052,r*.052,pearl,4)
   }
   // Wide cheeky toothy grin (cleanly below eyes, upper & lower white teeth)
   const my=y-(twoEye?.15:.36)*r
   spot(x,my,z+.088,.62*r,.32*r,ink,10)
   for(const u of [-.4,-.13,.13,.4]){
    const X=x+r*u,Y=my+r*(.26-u*u*.85)
    face([[X-r*.078,Y,z+.095],[X+r*.078,Y,z+.095],[X,Y-r*.16,z+.095]],pearl)
   }
   for(const u of [-.24,0,.24]){
    const X=x+r*u,Y=my-r*(.25-u*u*.6)
    face([[X-r*.064,Y,z+.095],[X+r*.064,Y,z+.095],[X,Y+r*.12,z+.095]],pearl)
   }
  }
  // Left bay: grinning bubbling orange-and-gold slime critter + dangling neon-pink star charm
  glop(-2.743,1.69,.235,'#ff8518','#a8360e','#ffd44a',false,0)
  pipe([[-2.68,1.34],[-2.665,1.22]],.245,.006,'#ffb8ff',4)
  starLamp(-2.665,1.155,.258,.132,'#ff66f4','#a620b8')
  // Right alcove: cheeky grinning acid-green slime monster + tiny purple/magenta slime pal + stretchy slime tug-of-war
  glop(2.365,1.368,.22,'#1ee896','#04744e','#baff36',true,1)
  glop(3.485,1.308,.168,'#f238c4','#7d0f94','#ffa4f4',true,-1)
  pipe([[2.46,1.322,1.85],[2.74,1.245,.92],[2.98,1.222,.72],[3.18,1.248,.96],[3.39,1.288,1.55]],.334,.026,['#649802',acid,lemon,'#88bc08'],6)
  pipe([[2.46,1.325,1.95],[2.74,1.248,1.02],[2.98,1.226,.82],[3.39,1.292,1.62]],.342,.022,[lemon,pearl,acid],5,slime)
  drip(2.96,1.225,.338,.018,.11)

  // ---- Dry Guest Slate Floor, Orange Entry Mat (preserved) & Glowing Lime Slime-Ring Decals ----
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
  for(const [x,c] of [[-3.141,'#427a18'],[-1.12,'#8822ab'],[0,'#6e8c08'],[1.063,'#8822ab'],[2.686,'#427a18']])
   paint(x,.009,.514,.72,.52,c,true)
  // Preserved 2.4 x 1.8 m orange entry mat + corner brass rivets
  tile(-2,1.2,1.8,2.4,.038,'#693235')
  tile(-1.966,1.234,1.732,2.332,.04,'#ffc322')
  tile(-1.942,1.258,1.684,2.284,.041,'#fb751d')
  for(const rx of [-1.954,-.246])for(const rz of [1.246,2.4,3.554])flatSpot(rx,.043,rz,.018,.018,pearl,'#b86e14',6)
  for(let i=0;i<8;i++){
   const x=-1.906+i*.187
   for(let j=0;j<3;j++){
    const z=1.308+j*.748
    face([[x,.043,z],[x+.052,.043,z],[x+.306,.043,z+.624],[x+.254,.043,z+.624]],['#b44518','#ff9733','#ffc263','#af3d11'])
   }
  }
  // Crisp glowing paired lime slime-ring decals + flush neon floor glow halos
  for(const [a,dd,sp] of [[.9,2.2,.5],[.55,1.95,-.3],[.5,1.7,.4],[.2,1.5,-.4],[.25,1.25,.3],[0,1.05,-.2]]){
   paint(a,.01,dd,.26,.19,'#4b8006',true)
   d.fl('ncprints',256,128,prints,a,dd,.012,.4,.22,sp+PI/2)
  }

  for(const [b,name,opts] of [[solid,'Hatchery',{}],[glass,'Gel shells',{transparent:true,opacity:.22,depthWrite:false}],[slime,'Slime glaze',{transparent:true,opacity:.42,depthWrite:false}],[light,'Blacklight',{transparent:true,blending:T.AdditiveBlending,depthWrite:false}]]){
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
 // #304 GHOUL PATROL · Night Sweep (Pass 2). The open east end of Relay Works looks
 // through to Game Night. All projecting sculpture lives high above the clear aisle.
 {
  const ink='#100b24',black='#080619',plum='#361249',grape='#7536a0',violet='#542492',orchid='#d668fb',pink='#ff3981',
        lime='#c4ff1c',mint='#83ffbd',aqua='#38f2ff',cyan='#1fd5ff',ice='#efffff',lemon='#ffe24d',gold='#ffb833',
        tangerine='#ff721d',blue='#3953ae',cobalt='#2452d6',navy='#182450'
  const two=[-1,1],loop=(n,f)=>Array.from({length:n},(_,i)=>f(cos(tau*i/n),sin(tau*i/n),i))
  // Metres right, up, out. Small turns and tilts are folded directly into
  // five static passes (0 extra draw calls). The cabinet angles slightly toward
  // a player arriving from the main aisle while protecting the open door & route.
  const bin=()=>({p:[],c:[],i:[],uv:[]}),shell=bin(),glass=bin(),flare=bin(),art=bin(),logos=bin()
  const shades=new Map()
  let transform=p=>p
  function place(x,y,z,spin,tilt,yaw,size,fn){
   const base=transform
   transform=([u,v,w])=>{
    const X=u*cos(spin)-v*sin(spin),Y=u*sin(spin)+v*cos(spin),Z=Y*sin(tilt)+w*cos(tilt)
    return base([x+size*(X*cos(yaw)+Z*sin(yaw)),y+size*(Y*cos(tilt)-w*sin(tilt)),z+size*(Z*cos(yaw)-X*sin(yaw))])
   }
   fn()
   transform=base
  }
  function vert(b,p,c,k=1,a=1){
   if(!shades.has(c))shades.set(c,new T.Color(c))
   const s=shades.get(c)
   b.c.push(s.r*k,s.g*k,s.b*k)
   if(b===glass||b===flare)b.c.push(a)
   return b.p.push(...transform(p))/3-1
  }
  function face(ps,c,b=shell,k=1,a=1){
   const v=ps.map((p,i)=>vert(b,p,Array.isArray(c)?c[i]:c,Array.isArray(k)?k[i]:k,Array.isArray(a)?a[i]:a))
   for(let i=2;i<v.length;i++)b.i.push(v[0],v[i-1],v[i])
  }
  function strip(b,a,r){
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    b.i.push(a[i],a[j],r[j],a[i],r[j],r[i])
   }
  }
  const cut=(w,h,r)=>r?[[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]]:[[-w,-h],[w,-h],[w,h],[-w,h]]
  function slab(x,y,z,w,h,d,c,r=0,b=shell,a=1){
   const q=cut(w/2,h/2,r),f=q.map(([u,v])=>[x+u,y+v,z+d/2]),back=f.map(([x,y,z])=>[x,y,z-d])
   face(f,c,b,f.map(p=>1+(p[1]-y)*.56/h),a)
   face(back,c,b,.47,a)
   f.forEach((p,i)=>{
    const j=(i+1)%q.length
    face([p,f[j],back[j],back[i]],c,b,.53+.41*(p[1]+f[j][1]-2*y)/h,a)
   })
  }
  const label=(x,y,z,w,h,c,r=0,b=shell,a=1)=>face(cut(w/2,h/2,r).map(([u,v])=>[x+u,y+v,z]),c,b,1,a)
  const disc=(x,y,z,w,h,c,n=8,b=shell,a=1)=>face(loop(n,(u,v)=>[x+w*u,y+h*v,z]),c,b,1,a)
  function glowAt(x,y,z,w,h,c,a=.38,floor=false,b=flare){
   const m=vert(b,[x,y,z],c,1,a)
   const r=loop(12,(u,v)=>vert(b,[x+w*u,y+(floor?0:h*v),z+(floor?h*v:0)],c,1,0))
   r.forEach((k,i)=>b.i.push(m,k,r[(i+1)%12]))
  }
  // A loft follows a bent centreline. Each knot can pinch, flare, or flatten
  // the profile, and its paint graduates into the next knot.
  function loft(path,c,n=8,b=shell,a=1){
   let last,normal
   const pts=path.map(p=>new T.Vector3(...p.slice(0,3)))
   path.forEach(([, , ,r,tint=c,h=r],i)=>{
    const tangent=pts[Math.min(i+1,path.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize()
    normal??=Math.abs(tangent.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)
    const cross=new T.Vector3().crossVectors(tangent,normal).normalize()
    normal=new T.Vector3().crossVectors(cross,tangent)
    const ring=loop(n,(u,v,j)=>{
     const dir=normal.clone().multiplyScalar(u).addScaledVector(cross,v)
     const pos=pts[i].clone().addScaledVector(normal,u*r).addScaledVector(cross,v*h)
     return vert(b,pos.toArray(),tint,.81+.42*dir.y+.22*dir.z-.12*dir.x+(j===1?.15:0),a)
    })
    if(last)strip(b,last,ring)
    if((i===0||i===path.length-1)&&r>0)for(let j=2;j<n;j++)b.i.push(ring[0],ring[j-1],ring[j])
    last=ring
   })
  }
  function jewel(x,y,z,w,h,d,c,n=8,b=shell,a=1){
   loft([[x,y,z-d*.87,h*.48,c,w*.48],[x,y,z,h,c,w],[x,y,z+d*.76,h*.7,c,w*.7],[x,y,z+d,h*.27,c,w*.27]],c,n,b,a)
  }
  const wire=(pts,r,c,n=6,b=shell,a=1)=>loft(pts.map(p=>[...p,r]),c,n,b,a)
  function rivet(x,y,z,r=.018,c=gold){
   disc(x,y,z,r*1.28,r*1.28,ink,6)
   jewel(x,y,z+.003,r,r,r*.55,c,6)
   disc(x-r*.28,y+r*.28,z+r*.62,r*.28,r*.28,ice,5)
  }
  function gear3d(x,y,z,rOut,rIn,teeth,d,col,rimCol=gold){
   const n=teeth*2
   const ring=Array.from({length:n*2},(_,i)=>{
    const k=i>>1,rad=k%2?rOut:rIn
    const an=tau*(k+(i%2?.72:.14))/n
    return [x+rad*cos(an),y+rad*sin(an)]
   })
   const f=ring.map(([u,v])=>[u,v,z+d/2]),bk=ring.map(([u,v])=>[u,v,z-d/2])
   f.forEach((p,i)=>{
    const j=(i+1)%f.length
    face([p,f[j],bk[j],bk[i]],i%4<2?rimCol:col,shell,.85)
    face([[x,y,z+d/2],p,f[j]],[rimCol,col,col])
    face([[x,y,z-d/2],bk[j],bk[i]],col,shell,.58)
   })
   disc(x,y,z+d/2+.003,rIn*.66,rIn*.66,rimCol,12)
   disc(x,y,z+d/2+.006,rIn*.42,rIn*.42,navy,10)
   disc(x,y,z+d/2+.008,rIn*.28,rIn*.28,ink,10)
   disc(x,y,z-d/2-.003,rIn*.42,rIn*.42,navy,10)
  }
  // Crop the supplied header to the lobes of the original mould. A real
  // wheel in its open O catches the light independently of the print.
  const mould=[[.03,.40],[.06,.25],[.14,.21],[.18,.14],[.28,.012],[.34,.02],[.38,.12],[.49,.11],[.56,.085],[.66,.15],[.72,.15],[.78,.065],[.855,.09],[.90,.235],[.96,.25],[1,.45],[.927,.565],[.92,.72],[.96,.845],[.92,.95],[.76,.945],[.69,.97],[.54,.92],[.42,.96],[.31,.92],[.19,.98],[.11,.92],[.065,.75],[.083,.57]]
  function print(x,y,z,w,h,rect=null,r=.04){
   const b=rect?art:logos
   const v=vert(b,[x,y,z],ice)
   const uv=(u,v)=>rect?b.uv.push((rect[0]+rect[2]*u)/512,1-(rect[1]+rect[3]*v)/256):b.uv.push(u,1-v)
   uv(.5,.5)
   const contour=rect?cut(.5,.5,r).map(([u,v])=>[u+.5,v+.5]):mould
   const ring=contour.map(([u,v])=>{uv(u,v);return vert(b,[x+(u-.5)*w,y+(.5-v)*h,z],ice)})
   ring.forEach((k,i)=>b.i.push(v,k,ring[(i+1)%ring.length]))
  }
  // Three crisp handheld pixel worlds share a single 512 x 256 print with the main CRT.
  const monitor=[2,2,300,190],title=[2,198,300,54],levels=[[308,2,201,79],[308,87,201,79],[308,172,201,79]]
  const pixel=canvasMat('gpTransit',512,256,a=>{
   const rect=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(x,y,w,h)}
   const oval=(x,y,w,h,c)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,0,0,tau);a.fill()}
   const line=(p,c,w)=>{a.beginPath();p.forEach(([x,y])=>a.lineTo(x,y));a.strokeStyle=c;a.lineWidth=w;a.stroke()}
   const stars=(x,y,w,h)=>{for(let j=0;j<54;j++)rect(x+(j*73)%w,y+(j*39)%h,j%3?2:3,2,j%7===0?aqua:j%5?'#7658cd':'#fac9ff')}
   rect(0,0,512,256,black)
   const sky=a.createLinearGradient(0,0,0,194)
   sky.addColorStop(0,'#0e0c42');sky.addColorStop(.45,'#070426');sky.addColorStop(1,'#3a1968')
   rect(0,0,304,194,sky);stars(2,2,295,180)
   // Subtle retro scanlines & recessed indigo framing glow
   for(let y=4;y<192;y+=6)rect(2,y,300,1,'rgba(56,242,255,.06)')
   // Stacked luminous oval monorail platforms & glowing cyan signal pylons
   for(const [x,y,w] of [[104,42,78],[30,80,92],[229,78,79],[140,112,91],[228,157,72],[64,163,81]]){
    rect(x-5,y,10,195-y,'#3c1b75');rect(x-4,y,2,195-y,'#9d5be0');rect(x+2,y,2,195-y,'#21104a')
    oval(x,y+6,w,14,'#5c25ba');oval(x,y+2,w,14,'#e43dfc');oval(x,y,w,14,'#42249b')
    oval(x,y-2,w*.84,10,'#1e0c56');oval(x,y-1,w*.68,7,'#2c1670')
    oval(x,y+14,4,4,'#fff2ff')
    rect(x-1,y-24,3,22,'#48abff');rect(x-5,y-27,11,6,aqua);rect(x-2,y-31,5,11,ice)
   }
   // Highlighted green target platform reticle where the searchlight catches the ribbon ghost
   oval(72,159,42,8,'rgba(196,255,28,.35)');oval(72,159,28,5,lime);oval(72,159,18,3,'#eaffb8')
   // Stepped neon-purple & cyan transit tracks
   for(const p of [[[0,60],[57,60],[83,69],[112,69],[132,78],[310,78]],[[305,99],[275,111],[235,111],[211,119],[111,119],[65,128],[0,128]],[[301,145],[245,145],[206,154],[177,154],[122,171],[0,171]]]){
    line(p,'#a35fff',7);line(p,'#2e114b',4);line(p,aqua,1.5)
   }
   // Two-car orange monorail capsule with glowing cyan windows & motion streak
   rect(277,58,24,4,'rgba(255,184,51,.55)');rect(281,64,18,3,'rgba(56,242,255,.5)')
   for(const x of [192,237]){
    rect(x,52,40,20,'#ff5421');rect(x+5,47,30,27,tangerine);rect(x+4,51,32,12,lemon)
    for(const j of [7,21]){rect(x+j,52,12,9,'#2c0b46');rect(x+j+2,54,8,5,aqua)}
    rect(x+3,66,34,3,ice);rect(x+6,47,29,3,'#ffe970')
   }
   rect(188,57,5,6,ice)
   // Three hanging capture specimen canisters at upper right (with tiny glowing ghost silhouettes!)
   for(let i=0;i<3;i++){
    const x=215+24*i
    rect(x+2,8,12,6,blue);rect(x,14,16,19,[mint,pink,lemon][i]);rect(x+3,17,10,13,'#160b36')
    rect(x+5,20,6,7,ice);rect(x+6,22,1,2,ink);rect(x+9,22,1,2,ink)
   }
   // Cute 3-eyed yellow stock robot sprite with antenna & handheld scanner pad
   rect(240,108,4,10,aqua);rect(239,105,6,5,lemon)
   for(const x of [228,252]){rect(x,141,6,10,lemon);rect(x-4,149,13,5,tangerine)}
   rect(221,121,43,20,tangerine);rect(225,118,35,26,lemon);rect(225,124,35,14,navy)
   for(const x of [229,240,251])rect(x,128,5,6,'#55ffff')
   rect(210,129,11,9,aqua);rect(212,131,7,5,lime)
   line([[7,36],[28,15],[83,15]],aqua,3);line([[267,180],[282,166],[292,144]],'#f1b2ff',3)
   // Crisp backlit NIGHT SWEEP stencil plate
   rect(0,197,305,58,lime)
   a.strokeStyle=ink;a.lineWidth=4;a.strokeRect(5,202,295,48)
   for(const [rx,ry] of [[12,209],[293,209],[12,243],[293,243]])rect(rx-2,ry-2,4,4,ink)
   a.fillStyle=ink;a.font='italic 900 42px '+BLACK;a.textAlign='center';a.textBaseline='middle';a.fillText('NIGHT SWEEP',152,226,266)
   // Three distinct handheld pixel worlds matching 07.png
   levels.forEach(([x,y,w,h],i)=>{
    a.save();a.translate(x,y);rect(0,0,w,h,['#1b145c','#161f5e','#380e62'][i]);stars(0,0,w-5,h-5)
    if(i===0){
     // Stage 0: Golden haunted clocktower citadel + cyan crescent moon
     oval(34,20,10,10,aqua);oval(38,18,8,8,'#1b145c')
     for(let k=0;k<4;k++){
      rect(34+17*k,66-14*k,132-34*k,6,gold)
      rect(44+17*k,54-14*k,112-34*k,12,k%2?'#6b38b5':'#4b2490')
      for(const wx of [68,96,124])if(wx>44+17*k&&wx<146-17*k)rect(wx,57-14*k,7,7,lemon)
     }
     rect(95,8,10,16,lemon);rect(92,16,16,5,gold)
    }
    if(i===1){
     // Stage 1: Neon cyan/magenta ghost corridor & skyline arches
     for(let k=0;k<11;k++){
      const hh=16+(k*13)%44
      rect(12+k*16,72-hh,12,hh,k%3?aqua:pink);rect(15+k*16,75-hh,6,hh-4,'#3e1b85')
     }
     oval(100,44,32,22,'rgba(56,242,255,.35)');oval(100,44,18,12,mint);rect(95,41,3,5,ink);rect(103,41,3,5,ink)
    }
    if(i===2){
     // Stage 2: Cosmic saucer transit rings + vertical lime tractor beam & floating ghost
     for(let k=0;k<3;k++){
      oval(99,62-18*k,84-k*18,10,k===1?aqua:'#ff64de');oval(99,62-18*k,75-k*18,7,'#26094d')
     }
     a.fillStyle='rgba(196,255,28,.45)';a.beginPath();a.moveTo(99,14);a.lineTo(66,74);a.lineTo(132,74);a.closePath();a.fill()
     rect(95,8,10,10,lemon);oval(99,50,14,10,ice);rect(94,47,3,4,ink);rect(102,47,3,4,ink)
    }
    a.restore()
   })
  },false)
  pixel.map.magFilter=T.NearestFilter
  function eye(x,y,z,r,teeth=18){
   disc(x,y,z,r*1.16,r*1.16,'#8f2811',teeth)
   loft([[x,y,z,r,tangerine],[x,y,z+r*.32,r,'#ff8e21'],[x,y,z+r*.42,r*.76,gold]],tangerine,teeth)
   for(let j=0;j<teeth;j++){
    const t=tau*j/teeth
    face([[.80,-.10,.42],[1.11,-.10,.26],[1.11,.10,.26],[.80,.10,.42]].map(([u,v,d])=>[x+r*(u*cos(t)-v*sin(t)),y+r*(u*sin(t)+v*cos(t)),z+r*d]),j%2?tangerine:'#ffcf4d')
   }
   jewel(x,y,z+r*.4,.74*r,.74*r,.44*r,'#fff6de',10)
   disc(x-r*.14,y-r*.12,z+r*.85,r*.49,r*.49,'#75ec18',12)
   disc(x-r*.18,y-r*.16,z+r*.87,r*.30,r*.30,black,10)
   disc(x-r*.31,y+r*.04,z+r*.89,r*.13,r*.13,ice,6)
   disc(x-r*.05,y-r*.26,z+r*.89,r*.06,r*.06,mint,5)
   if(teeth>=20)glowAt(x-r*.14,y-r*.12,z+r*.90,r*.92,r*.92,lime,.28)
  }
  function sprite(x,y,z,s){
   place(x,y,z,0,0,0,s,()=>{
    loft([[-.22,-.10,0,.005],[-.13,-.052,0,.032],[-.065,-.062,0,.048],[0,0,0,.072],[.030,.056,0,.056],[.039,.074,0,.025]],'#f4ffde',8)
    loft([[-.20,-.09,0,.012],[-.06,-.06,0,.060],[0,0,0,.088],[.035,.066,0,.042]],mint,8,glass,.26)
    for(const u of [-.011,.036])disc(u,.022+u*.2,.072,.011,.022,plum,6)
    glowAt(-.025,0,.080,.24,.18,lime,.48)
   })
  }
  function hunt(x,y,z,size,large){
   place(x,y,z,0,0,0,size,()=>{
    print(0,0,0,1.15,.795,monitor,.10)
    // Convex smoked-glass CRT highlight bands on the main playfield
    if(large){
     face([[-.52,.36,.018],[-.34,.36,.018],[-.52,.10,.018]],[ice,aqua,aqua],glass,1,[.18,.08,.05])
     face([[.38,-.34,.018],[.52,-.34,.018],[.52,-.12,.018]],[orchid,ice,orchid],glass,1,[.07,.16,.07])
    }
    print(0,.732,.045,1.43,.757)
    print(0,large?-.404:-.462,.055,.78,.134,title,.13)
    const ex=.226,ey=.567
    eye(ex,ey,.052,.114,large?24:10)
    // Crisp multi-layered volumetric lime targeting beam sweeping down-left onto the ghost
    face([[ex-.024,ey-.022,.154],[-.56,-.31,.028],[-.10,-.31,.028]],['#a6ff12','#ceff09','#d8ff24'],glass,1,[.36,.44,.42])
    face([[ex-.024,ey-.022,.156],[-.44,-.308,.030],[-.16,-.308,.030]],lime,flare,.86,.44)
    if(large){
     // Crisp bright lime beam rim rays & elliptical platform spotlight pool
     face([[ex-.024,ey-.022,.157],[-.555,-.31,.031],[-.51,-.31,.031]],[ice,lime,lime],flare,1,.52)
     face([[ex-.024,ey-.022,.157],[-.14,-.31,.031],[-.10,-.31,.031]],[ice,lime,lime],flare,1,.46)
     disc(-.29,-.24,.031,.23,.065,lime,12,glass,.44)
     disc(-.29,-.24,.033,.15,.040,ice,10,flare,.50)
     glowAt(-.29,-.19,.036,.34,.25,lime,.48)
    }else{
     glowAt(-.305,-.178,.033,.29,.235,lime,.40)
    }
    sprite(-.26,-.164,.044,1.08)
   })
  }
  // ===================================================================================
  // HERO GHOUL PATROL ARCADE DEMO KIOSK
  // Deeply stepped violet/indigo cabinet with beveled neon-aqua side trim, backlit
  // marquee, volumetric targeting beam, twin joysticks + rotary dial & glowing buttons.
  // ===================================================================================
  place(.015,0,.17,0,0,.18,1,()=>{
   for(const side of two){
    slab(side*.49,.088,.048,.264,.176,.785,ink,.025)
    slab(side*.49,.107,.439,.256,.116,.028,'#514065',.016)
    // Beveled neon-aqua outer foot corner trim
    slab(side*.626,.095,.18,.024,.12,.48,aqua,.008)
    label(side*.49,.168,.455,.19,.018,aqua)
   }
   slab(0,.437,0,1.39,.608,.686,plum,.065)
   slab(0,.4,.345,1.26,.49,.065,ink,.059)
   for(const side of two){
    slab(side*.647,.4,.345,.086,.504,.14,grape,.031)
    // Vertical beveled neon-aqua side trim rails flanking the lower waist
    slab(side*.698,.405,.355,.026,.47,.075,aqua,.008)
    glowAt(side*.705,.405,.40,.06,.24,aqua,.22)
    label(side*.459,.429,.385,.18,.395,black,.04)
    for(let i=0;i<4;i++){
     slab(side*.459,.302+.087*i,.401,.135,.047,.046,grape,.012)
     label(side*.459,.302+.087*i,.426,.11,.012,orchid)
    }
   }
   // Lit cartridge/return pocket with parted purple rubber flaps & 3-eyed lilac imp stowaway
   slab(0,.44,.395,.67,.353,.05,grape,.05)
   label(0,.44,.422,.611,.291,black,.03)
   glowAt(0,.43,.43,.34,.20,pink,.30)
   jewel(0,.410,.447,.175,.140,.076,'#9c62e8')
   // Imp forehead ridge & tiny peeking fingers on lower rubber flap
   jewel(0,.495,.46,.078,.038,.034,orchid,6)
   for(const s of two)for(let f=0;f<2;f++)jewel(s*(.125+f*.032),.345,.538,.018,.022,.020,orchid,6)
   for(const u of [-1,0,1]){
    const y=.425-.019*Math.abs(u)
    disc(u*.094,y,.535,.044,.052,plum);disc(u*.094,y,.538,.033,.041,'#ff7b58')
    disc(u*.094,y,.540,.015,.023,lemon);disc(u*.094-.009,y+.012,.542,.007,.009,ice,5)
    glowAt(u*.094,y,.543,.11,.118,pink,.48)
   }
   for(const s of two)face([[-.3,.44+s*.137,.43],[.3,.44+s*.137,.43],[.24,.44+s*.091,.536],[0,.44+s*.073,.536],[-.245,.44+s*.087,.536]],['#4a2157',grape,'#572174',orchid,plum])
   // Sculpted upper hood with stepped violet/indigo cheeks & beveled neon-aqua trim
   slab(0,1.415,-.037,1.43,1.45,.678,ink,.176)
   slab(0,1.411,.303,1.42,1.193,.081,grape,.153)
   slab(0,1.422,.342,1.29,.953,.063,'#9954bd',.146)
   slab(0,1.422,.367,1.225,.883,.068,black,.126)
   // Glowing neon-aqua inner screen rim & beveled upper cheek accent rails
   for(const s of two){
    slab(s*.605,1.422,.404,.022,.74,.018,aqua,.006)
    slab(s*.716,1.41,.298,.034,1.02,.072,aqua,.012)
    slab(s*.726,1.41,.325,.018,.94,.026,ice,.005)
    glowAt(s*.735,1.41,.345,.075,.52,aqua,.24)
    // Stepped shoulder armor gussets & corner hex bolts
    slab(s*.685,1.89,.24,.095,.16,.18,violet,.025)
    rivet(s*.66,1.92,.335,.018,gold)
   }
   // Backlit NIGHT SWEEP stencil housing with aqua corner pips
   slab(0,1.018,.401,.855,.186,.10,plum,.064)
   slab(0,1.018,.446,.825,.156,.024,ink,.052)
   for(const s of two)rivet(s*.402,1.018,.460,.014,aqua)
   glowAt(0,1.018,.468,.46,.13,lime,.26)
   // Twin shoulder speaker grilles with neon-aqua & lime outer rings + corner bolts
   for(const s of two){
    for(const [r,c,z] of [[.182,aqua,.338],[.170,lime,.346],[.156,grape,.365],[.130,plum,.368],[.112,'#674c85',.37]])disc(.573*s,1.84,z,r,r,c,8)
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<6)disc(.573*s+.033*i,1.84+.032*j,.375,.011,.012,black,5)
    for(const y of [.967,1.65]){disc(.566*s,y,.407,.036,.036,plum);disc(.566*s,y,.409,.022,.022,'#d694ea',6);rivet(.566*s,y,.410,.011,aqua)}
    place(.72*s,1.375,-.01,0,0,s*PI/2,1,()=>{
     label(0,0,0,.53,.902,plum,.094)
     // Side vertical neon-aqua framing strips flanking the angled violet gills
     for(const sx of [-.275,.275])slab(sx,0,.012,.028,.86,.028,aqua,.008)
     for(let i=0;i<6;i++){
      const y=.32-i*.116
      face([[-.22,y,0],[.22,y,0],[.20,y-.077,.052],[-.20,y-.077,.052]],['#d756ef',grape,plum,grape])
      label(0,y-.068,.053,.36,.012,orchid)
     }
     for(const h of [-.56,-1.04])label(0,h,-.003,.61,.042,lime)
    })
   }
   place(0,1.44,-.383,0,0,PI,1,()=>{
    label(0,0,0,1.21,1.14,plum,.12);print(0,.225,.003,1.08,.59);eye(.17,.096,.006,.083,12)
    for(let i=0;i<5;i++)label(0,-.19-.065*i,.01,.87,.029,ink)
   })
   // Scalloped backlit GHOUL PATROL marquee header with stepped 3D purple/aqua rim & aura
   const rim=mould.map(([u,v])=>[(u-.5)*1.51,2.154+(.5-v)*.808,.442])
   const back=rim.map(([x,y])=>[x,y,.148])
   rim.forEach((p,i)=>{
    const j=(i+1)%rim.length
    face([[0,2.154,.442],p,rim[j]],'#b538c8')
    face([[0,2.154,.148],back[i],back[j]],plum)
    face([p,rim[j],back[j],back[i]],[orchid,grape,ink,plum])
   })
   wire([...rim,rim[0]],.016,aqua,5)
   glowAt(0,2.16,.43,.92,.54,orchid,.36)
   glowAt(0,2.16,.13,.88,.48,grape,.28)
   hunt(0,1.422,.405,1,true)
   // Tilted cantilevered control deck: rotary eyeball scanner + TWIN chunky joysticks + 3 glowing buttons
   place(0,.718,.457,0,-1.31,0,1,()=>{
    slab(0,0,0,1.52,.539,.173,ink,.062);slab(0,0,.094,1.427,.486,.043,'#534479',.045)
    for(const s of two){
     slab(.708*s,0,.078,.093,.545,.14,grape,.034)
     slab(.756*s,0,.084,.022,.50,.055,aqua,.008)
     label(.537*s,-.254,.095,.19,.024,lime)
     glowAt(.537*s,-.254,.10,.13,.04,lime,.26)
    }
    // Glowing neon-aqua front trim bar along the deck nose
    label(0,-.262,.092,.64,.022,aqua)
    glowAt(0,-.262,.098,.36,.04,aqua,.28)
    // Broad glowing orange rotary scanner eyeball dial on the left
    disc(-.41,-.020,.121,.220,.218,aqua,18)
    disc(-.41,-.020,.123,.202,.200,black,16)
    eye(-.41,-.020,.131,.152,24)
    // TWIN chunky arcade joysticks (primary orchid ball-top + companion neon-aqua ball-top)
    for(const [jx,jy,ballC,shaftC,bootC,tiers] of [[-.04,-.052,orchid,'#b294dc',grape,4],[.165,.058,aqua,'#96ecff',violet,3]]){
     disc(jx,jy,.120,.112,.112,black,12)
     for(let k=0;k<tiers;k++)loft([[jx,jy,.122+k*.021,.098-.015*k],[jx,jy,.145+k*.021,.068-.013*k]],k%2?bootC:ink,10)
     wire([[jx,jy,.122+tiers*.021],[jx,jy,.195+tiers*.014]],.023,shaftC,8)
     jewel(jx,jy,.210+tiers*.014,.068,.068,.068,ballC,10)
     disc(jx-.022,jy+.022,.272+tiers*.014,.020,.020,ice,6)
     glowAt(jx,jy,.220+tiers*.014,.13,.13,ballC,.28)
    }
    // Three glowing convex arcade action buttons (hot pink, lemon, electric lime)
    for(const [u,v,c] of [[.345,-.052,pink],[.508,-.018,lemon],[.430,.105,lime]]){
     disc(u,v,.121,.090,.089,ink,12)
     disc(u,v,.124,.078,.078,navy,10)
     jewel(u,v,.146,.070,.070,.048,c,10)
     disc(u-.020,v+.020,.194,.018,.018,ice,6)
     glowAt(u,v,.182,.14,.14,c,.34)
    }
    glowAt(-.38,.037,.24,.44,.24,lime,.28)
   })
  })

  // ===================================================================================
  // PLAYFUL GLOWING TRANSLUCENT-MINT/LIME HOLOGRAPHIC GHOST
  // Leaping dynamically out of the upper-left suction collar (strictly y >= 1.94m, clear of floor & door!)
  // ===================================================================================
  // Flanged metallic-violet suction collar with neon-aqua ring, golden rivets & glowing plasma lip
  loft([[-.49,1.939,.46,.192,plum],[-.634,2.02,.532,.250,grape],[-.674,2.061,.546,.264,orchid],[-.688,2.075,.556,.220,aqua],[-.694,2.082,.560,.195,ink]],grape,12)
  glowAt(-.685,2.07,.565,.30,.30,lime,.36)
  for(let k=0;k<6;k++){
   const an=tau*k/6
   rivet(-.645+.235*cos(an)*.35,2.03+.235*sin(an),.545+.235*cos(an)*.85,.014,gold)
  }
  // Sweeping S-curve comet tail: solid mint core + inflated translucent mint/lime holographic outer shell!
  const tailPts=[[-.669,2.05,.56,.118,'#00bf9a'],[-.79,2.24,.657,.152,mint],[-.988,2.367,.827,.126,'#45f0bf'],[-1.14,2.375,.949,.164,'#25d4a8'],[-1.32,2.403,1.178,.244,mint],[-1.469,2.585,1.29,.322,'#b8ffd4']]
  loft(tailPts,mint,10)
  loft(tailPts.map(([x,y,z,r],i)=>[x,y,z,r*1.26,i%2?lime:mint]),mint,10,glass,.26)
  for(const [gx,gy,gz,gr] of [[-.84,2.28,.72,.28],[-1.12,2.39,.96,.34],[-1.36,2.47,1.20,.42]])
   glowAt(gx,gy,gz,gr,gr,lime,.22)
  // Coiled hot-pink energy tether + sparkling holographic voxel crumbs spilling into the collar
  const tether=Array.from({length:27},(_,j)=>[-.718-j*.015+.052*cos(j*1.07),2.008+j*.01+.056*sin(j*1.07),.625+j*.012])
  wire(tether,.015,pink,5)
  for(let i=0;i<16;i++){
   const vx=-.56-.50*Math.abs(sin(i*1.92)),vy=2.06+.52*Math.abs(sin(i*.61)),vz=.46+.28*cos(i),vs=.030+(i%3)*.017
   const vc=[mint,lime,aqua,orchid][i%4]
   slab(vx,vy,vz,vs,vs*1.15,vs,vc)
   if(i%3===0)glowAt(vx,vy,vz+.025,vs*2.4,vs*2.4,vc,.28)
  }
  // Faceted GameCube-era holographic ghost head, 3 glowing eye sockets, scooped mouth & forked reaching arms
  place(-1.53,2.736,1.395,.54,.28,1.025,1,()=>{
   const headPts=[[0,-.56,-.34,.188,'#26c8a2',.212],[0,-.42,-.147,.312,mint,.310],[0,-.23,-.063,.462,'#88ffb8',.386],[0,.064,-.043,.498,'#c2ffe0',.406],[0,.30,-.025,.428,'#e8fff4',.356],[0,.47,-.015,.272,ice,.224],[0,.53,0,.110,ice,.108]]
   loft(headPts,ice,10)
   // Translucent glowing mint-to-lime holographic aura shell enveloping the head
   loft(headPts.map(([x,y,z,r,c,h],i)=>[x,y,z,r*1.17,i<3?lime:mint,h*1.17]),mint,10,glass,.24)
   // Three staggered plum eye wells with turquoise bevels, glowing hot-apricot pupils & pink glints
   for(const [x,y,w,h] of [[-.201,.151,.102,.184],[.181,.16,.116,.172],[-.014,-.026,.080,.142]]){
    jewel(x,y,.324,w*1.23,h*1.16,.054,'#5ed4b0')
    jewel(x,y,.352,w,h,.062,'#300d38')
    disc(x+.012,y-.045,.418,.036,.046,'#ff8437')
    disc(x+.019,y-.039,.421,.018,.028,'#fff8a8')
    disc(x-.018,y+.035,.422,.011,.014,ice,5)
    glowAt(x+.012,y-.045,.425,.135,.15,pink,.34)
   }
   // Expressive scooped mouth cavern with glowing lime inner rim & ice-mint lower lip
   jewel(.013,-.301,.262,.310,.178,.089,'#3dd496')
   jewel(.015,-.291,.288,.258,.140,.085,'#05573c')
   glowAt(.015,-.291,.36,.22,.11,lime,.26)
   wire([[-.224,-.34,.323],[-.114,-.408,.348],[.058,-.428,.338],[.218,-.368,.320]],.031,'#d4ffd2')
   // Dynamic 3-pronged forked ghostly arms reaching playfully outward & toward the cabinet hood
   for(const s of two){
    const armPts=[[s*.263,-.325,-.061,.130],[s*.491,-.341,.018,.080],[s*.640,-.170,.126,.120],[s*.792,-.224,.225,.084],[s*.805,-.435,.290,.018]]
    loft(armPts,'#b5ffbe',7)
    loft(armPts.map(([x,y,z,r])=>[x,y,z,r*1.22]),lime,7,glass,.22)
    loft([[s*.667,-.23,.155,.058],[s*.63,-.322,.222,.048],[s*.668,-.398,.268,.012]],mint,6)
    loft([[s*.735,-.20,.195,.046],[s*.845,-.27,.248,.038],[s*.915,-.35,.282,.010]],lime,6)
   }
   glowAt(0,0,-.37,1.24,1.06,mint,.38)
   glowAt(0,.08,.12,.85,.72,lime,.18)
  })

  // ===================================================================================
  // RIGHT-HAND 3-TIER RETAIL CONTROLLER & FIGURE RACK (G1/E)
  // Backlit royal-blue/violet frame with warm golden edge trim, 3 chunky handhelds,
  // boxed Ghoul Patrol blister packs + glowing transparent dome pods, & starter kits!
  // ===================================================================================
  // Top-row colorways: 0 Yellow/Teal, 1 Cobalt/Orange-Berry, 2 Translucent Lime/Violet
  const padColors=[['#ffc928','#10b8a8','#ff5e3a'],['#2569fc','#ff5e34',lime],['#14c27a',grape,lemon]]
  function controller(x,y,z,i,full){
   const [left,right,button]=padColors[i]
   place(x,y,z,full?0:.255,full?-.192:0,0,full?1:.843,()=>{
    if(i===1){
     // Split snap-together Cobalt + Orange/Raspberry pad with golden center locking clasp
     slab(-.134,0,0,.258,.256,.104,left,.050)
     slab(.134,0,0,.258,.256,.104,right,.050)
     slab(.134,-.086,.012,.22,.072,.088,pink,.024)
     slab(0,0,.008,.044,.260,.096,gold,.012)
     for(let k=0;k<3;k++)slab(0,.083-.077*k,.056,.048,.035,.018,lemon,.006)
     // Top shoulder triggers
     slab(-.17,.132,-.005,.12,.028,.062,aqua,.010)
     slab(.17,.132,-.005,.12,.028,.062,lemon,.010)
    }else if(i===0){
     // Chunky Yellow/Teal octagonal tactile handheld with contoured teal grips & bumpers
     slab(0,0,0,.538,.270,.096,left,.082)
     for(const s of two){
      slab(s*.215,-.006,.008,.138,.224,.098,right,.054)
      slab(s*.185,.134,-.005,.118,.026,.060,right,.010)
     }
     label(0,.128,.048,.16,.018,gold)
    }else{
     // Translucent Lime/Violet ghost-eared handheld with outer holographic glaze shell!
     slab(0,0,0,.538,.270,.094,left,.060)
     slab(0,0,0,.564,.292,.110,lime,.068,glass,.26)
     for(const s of two){
      slab(s*.208,-.024,.008,.154,.244,.096,right,.062)
      slab(s*.185,.136,-.005,.11,.026,.058,orchid,.010)
     }
    }
    // Recessed screen bezel with crisp pixel stage & inner aqua/gold highlight
    slab(0,.025,.056,.286,.188,.044,i===2?'#24104d':navy,.028)
    label(0,.025,.079,.256,.158,i===0?aqua:i===1?gold:lime,.020)
    print(0,.023,.081,.236,.140,levels[i],.073)
    // Tactile raised + D-pad on left grip
    const cross=i===1?lemon:i===2?orchid:'#1e1446'
    disc(-.204,-.003,.061,.064,.064,ink,10)
    for(const [w,h] of [[.100,.034],[.034,.100]])slab(-.204,-.003,.070,w,h,.032,cross,.005)
    disc(-.204,-.003,.088,.014,.014,ink,6)
    // 4 glossy domed action buttons on right grip
    const btnAlts=[['#ff5e3a','#10b8a8',lemon,'#ff5e3a'],[lime,lemon,pink,aqua],[lemon,pink,aqua,lime]][i]
    loop(4,(u,v,k)=>{
     const bx=.204+.039*u,by=.004+.038*v
     disc(bx,by,.062,.026,.026,ink)
     if(full){
      jewel(bx,by,.076,.022,.022,.020,btnAlts[k],6)
      disc(bx-.006,by+.006,.096,.006,.006,ice,4)
     }else disc(bx,by,.077,.021,.021,btnAlts[k])
    })
    // Ribbed center thumb roller wheel + dual speaker dot grids
    slab(0,-.102,.064,.160,.054,.032,ink,.014)
    for(let k=-3;k<=3;k++)label(k*.016,-.101,.083,.013,.040,i===1?orchid:k%2?lemon:tangerine)
    if(full)for(const s of two)for(let k=0;k<4;k++)disc(s*(.124+.014*(k%2)),-.076-.014*(k>>1),.061,.0055,.0055,ink,5)
    // Pad 2 signature sculpted glowing mint-white mini-ghost lobes gripping the shoulders
    if(i===2)for(const s of two){
     place(.196*s,.116,.062,s*-.34,0,0,.54,()=>{
      loft([[.12*s,-.185,0,.006],[s*.103,-.105,0,.045],[s*.03,-.099,0,.044],[0,0,0,.116],[0,.068,0,.086],[0,.102,0,.036]],'#d2ffde',7)
      loft([[s*.103,-.105,0,.056],[0,0,0,.134],[0,.095,0,.046]],lime,7,glass,.22)
      for(const t of two)disc(.039*t,.008,.124,.020,.040,plum)
      glowAt(0,.02,.11,.16,.16,mint,.24)
     })
    }
   })
  }
  function capsule(x,y,z,r,h){
   loft([[x,y,z,r],[x,y+h-r,z,r],[x,y+h-.42*r,z,.84*r],[x,y+h-.11*r,z,.49*r],[x,y+h,z,.14*r]],'#c4d0ff',12,glass,.22)
   // Crisp curved glass highlight streak + golden dome top finial cap
   wire([[x-r*.78,y+.048,z+r*.60],[x-r*.78,y+h-r,z+r*.60],[x-r*.60,y+h-r*.48,z+r*.58],[x-r*.40,y+h-r*.25,z+r*.44]],r*.042,ice,5)
   wire([[x+r*.66,y+.07,z+r*.68],[x+r*.66,y+h-r*1.1,z+r*.68]],r*.022,aqua,4,glass,.45)
   jewel(x,y+h+.004,z,r*.18,r*.10,r*.18,gold,8)
   glowAt(x,y+h-.010,z+.062,r*.88,r*.42,'#ffb84d',.62)
  }
  place(2.2,0,.65,0,0,0,1,()=>{
   // Bold backlit royal-blue/violet rear casework panels with luminous vertical gradient!
   slab(0,.955,-.254,1.91,1.789,.048,'#1d2466')
   slab(0,.928,-.059,1.92,1.55,.131,'#291e56')
   for(const [y0,y1,cBot,cTop] of [[.28,.88,'#1c2a7d','#4b229a'],[.90,1.34,'#223594','#632bb8'],[1.36,1.82,'#2640ad','#7a38cc']]){
    face([[-.90,y0,.010],[.90,y0,.010],[.90,y1,.010],[-.90,y1,.010]],[cBot,cBot,cTop,cTop])
    glowAt(0,(y0+y1)/2,.024,.92,(y1-y0)*.62,'#5e46ff',.18)
   }
   slab(0,.189,-.179,2.031,.27,.506,navy,.034)
   label(0,.28,.078,1.92,.018,gold)
   // Stepped electric royal-blue cheeks with sky-cyan inner bevels, hazard stripes & bolts
   for(const s of two){
    slab(s*.956,.974,-.214,.106,1.836,.68,cobalt,.043)
    slab(s*.968,.66,.079,.094,1.206,.252,blue,.041)
    slab(s*.918,.974,.115,.018,1.76,.024,'#60b4ff',.006)
    for(const h of [.179,.867,1.345,1.824])rivet(s*.969,h,h>1.3?.134:.210,.022,gold)
    // Crisp diagonal yellow/black hazard chevrons on lower cheek fronts
    for(let k=0;k<3;k++){
     const x=s*.966,y=.96+k*.088
     face([[x-.042,y,.208],[x+.042,y+.046,.208],[x+.042,y+.090,.208],[x-.042,y+.044,.208]],k%2?gold:lemon)
    }
    place(1.015*s,1,-.285,0,0,s*PI/2,1,()=>{
     label(0,0,.001,.556,1.48,navy,.082)
     print(0,.25,.004,.501,.33)
     eye(.078,.178,.009,.045,10)
     for(let i=0;i<3;i++)label(0,-.43+i*.083,.004,.398,.038,blue)
    })
   }
   // Top cornice header beam with warm golden-amber front molding strip
   slab(0,1.851,-.184,2.012,.096,.606,cobalt,.038)
   slab(0,1.856,.116,1.96,.024,.024,gold,.008)
   // Three bold coral-red shelves trimmed with warm golden edge piping
   for(const h of [.283,.905,1.358]){
    const edge=.203-h*.051
    slab(0,h-.028,edge-.265,1.918,.056,.533,'#c83245')
    slab(0,h-.024,edge,1.874,.054,.032,'#ff6953')
    slab(0,h+.002,edge+.016,1.86,.016,.014,gold,.004)
    label(0,h-.036,edge+.018,1.85,.010,lemon)
   }
   // Top row (3 chunky controllers on glowing cradles) + Bottom row (3 angled starter kits)
   for(let i=0;i<3;i++){
    const x=(i-1)*.595,[a,b]=padColors[i]
    // Recessed warm amber overhead task lamps under top canopy & shelf 2
    for(const h of [1.788,1.292]){
     slab(x,h,.049,.138,.036,.132,ink,.016)
     label(x,h-.014,.118,.104,.018,'#fff4b8')
     glowAt(x,h-.028,.134,.18,.12,'#ff9b30',.64)
    }
    // Glowing charging cradle with lime/aqua status bar & golden charging contacts
    slab(x,1.397,.065,.415,.072,.202,ink,.027)
    slab(x,1.434,.04,.34,.014,.09,navy,.005)
    for(const px of [-.04,.04])label(x+px,1.442,.085,.020,.014,gold)
    label(x,1.396,.168,.096,.014,i===1?aqua:lime)
    glowAt(x,1.397,.172,.12,.036,i===1?aqua:lime,.42)
    controller(x,1.572,.072,i,true)
    // Bottom row: subtly angled/stepped boxed controller starter kits with clear window glaze
    place(x,.538,.018,0,0,(i-1)*-.065,1,()=>{
     const boxSide=[grape,cobalt,'#128c64'][i]
     const boxFace=[violet,navy,'#184a54'][i]
     slab(0,0,0,.562,.504,.212,boxSide,.012)
     slab(0,.264,-.003,.214,.076,.046,cobalt,.023)
     label(0,.270,.022,.124,.026,ink,.009)
     label(0,-.004,.108,.514,.476,boxFace,.040)
     for(const s of two)for(let k=0;k<3;k++){
      const u=s*.254,y=-.008+s*(.026+k*.067)
      face([[u,y,.110],[u-s*.140,y+s*.114,.110],[u-s*.086,y+s*.114,.110],[u,y+s*.046,.110]],k===1?a:b)
     }
     controller(0,-.017,.138,i,false)
     // Translucent die-cut box window glaze with diagonal gloss glint
     label(0,-.022,.162,.42,.29,'#c8e2ff',.032,glass,.14)
     face([[-.18,.11,.165],[-.08,.11,.165],[-.18,-.06,.165]],[ice,aqua,aqua],glass,1,[.22,.08,.06])
     print(-.149,.174,.168,.268,.15);eye(-.107,.142,.170,.022,8)
     sprite(.214,-.172,.138,.365)
     label(0,-.233,.122,.32,.015,gold)
    })
    if(i!==2)slab(x+.299,.363,.111,.015,.156,.176,'#ff5f55')
   }
   // Middle row left: 3 boxed Ghoul Patrol Night Sweep blister packs with clear faceted blister domes!
   for(let i=0;i<3;i++){
    const x=-.744+.328*i
    slab(x,1.093,.055,.305,.380,.086,'#9935ac',.019)
    slab(x,1.278,.046,.128,.056,.025,grape,.016)
    label(x,1.287,.063,.086,.018,ink,.006)
    label(x,1.093,.102,.287,.363,black,.014)
    label(x,1.038,.105,.248,.176,grape,.028)
    hunt(x,1.039,.107,.197,false)
    // Clear protective blister dome over the mini game unit + specular streak
    slab(x,1.040,.122,.238,.205,.038,'#d4e4ff',.032,glass,.16)
    face([[x-.10,1.13,.144],[x-.04,1.13,.144],[x-.10,1.01,.144]],[ice,aqua,aqua],glass,1,[.24,.10,.05])
    slab(x+.158,.941,.099,.015,.080,.146,'#ff6056')
   }
   // Middle row right: 2 glowing transparent dome pods housing cute orange & periwinkle mini-ghouls!
   for(const i of [0,1]){
    const x=.335+i*.372
    loft([[x,.908,.04,.168,navy],[x,.956,.04,.156,grape],[x,.968,.04,.136,ink]],navy,12)
    // Hazard-striped gold & black pedestal band + glowing aqua/lime underlight ring inside pod!
    for(let k=-2;k<=2;k++)label(x+k*.056,.934,.206,.028,.034,k%2?ink:gold)
    disc(x,.970,.046,.124,.124,i?aqua:lime,12,glass,.42)
    glowAt(x,.974,.056,.14,.14,i?aqua:lime,.42,true)
    capsule(x,.96,.046,.157,.334)
    if(!i){
     // Cute orange trumpet-snout mini-ghoul figurine
     loft([[x,.965,.05,.092],[x,1.029,.05,.036],[x,1.103,.05,.048],[x,1.152,.05,.080]],'#ff8335',10)
     jewel(x,1.152,.055,.093,.086,.090,'#ff6335',10)
     loft([[x-.022,1.121,.107,.040],[x-.064,1.108,.16,.024],[x-.089,1.112,.190,.058]],'#ff9134',8)
     disc(x-.094,1.111,.202,.030,.046,'#8c1a16',8)
     for(const s of two){
      disc(x+s*.034,1.162,.145,.018,.026,plum)
      disc(x+s*.034-.005,1.168,.148,.006,.008,ice,5)
      label(x+s*.034,1.179,.146,.045,.018,lemon)
     }
    }else{
     // Cute periwinkle hollow figure-8 loop mini-ghoul figurine
     const c='#a894ff'
     loft([[x-.084,.965,.063,.024],[x+.042,.993,.106,.042],[x+.070,1.039,.086,.038],[x+.048,1.078,.063,.032],[x-.056,1.095,.086,.042],[x-.080,1.132,.122,.032],[x-.036,1.168,.098,.028],[x+.028,1.160,.074,.074],[x+.040,1.204,.071,.036]],c,9)
     for(const s of two){
      disc(x+.028+.026*s,1.160,.156,.015,.030,plum)
      disc(x+.023+.026*s,1.168,.159,.005,.008,ice,5)
     }
    }
   }
   // Glowing sculpted Gear Icon Panel above the rack (framing existing badge at local (0, 2.52, -.30) cleanly!)
   slab(0,2.14,-.30,.14,.54,.08,navy,.018)
   for(const s of two){
    slab(s*.185,2.94,-.30,.038,.48,.046,plum,.008)
    // Chamfered glowing orange/gold outer perimeter rails clearing the existing 0.50 m badge
    slab(s*.276,2.52,-.30,.048,.585,.118,tangerine,.014)
    slab(0,2.52+s*.276,-.30,.585,.048,.118,tangerine,.014)
    slab(s*.276,2.52,-.238,.020,.54,.014,gold,.006)
    slab(0,2.52+s*.276,-.238,.54,.020,.014,gold,.006)
    for(const t of two)rivet(s*.232,2.52+t*.232,-.236,.018,lemon)
   }
   // Sculpted 3D 8-tooth glowing orange gear standing proud on both front & rear faces + warm halo
   gear3d(0,2.52,-.236,.205,.142,8,.028,tangerine,gold)
   gear3d(0,2.52,-.364,.205,.142,8,.028,tangerine,gold)
   glowAt(0,2.52,-.218,.34,.34,'#ff9422',.36)
  })

  // ===================================================================================
  // OVERHEAD INDUSTRIAL PIPING, WARM AMBER SOFFITS & CORRIDOR ATMOSPHERE
  // Chunky riveted violet/lime ceiling conduits with glowing green slime-energy cuffs.
  // ===================================================================================
  slab(1.19,3.204,-.037,5.11,.198,1.561,'#812a65',.063)
  for(let k=0;k<7;k++){
   const x=-.976+k*.722
   slab(x,3.126,.731,.694,.129,.084,'#9f3065',.031)
   slab(x,3.104,-.032,.044,.040,1.372,plum)
   rivet(x,3.126,.778,.015,gold)
  }
  // Warm amber & buttery-peach glowing ceiling strip soffits
  for(const z of [-.672,.02,.591]){
   slab(1.21,3.087,z,4.983,.046,.144,'#f78449')
   slab(1.21,3.064,z,4.920,.026,.106,'#fff79a')
   glowAt(1.21,3.040,z,3.45,.38,'#ff9438',.52,true)
  }
  const pipes=[[[.996,3.075,.415],[.996,2.874,.415],[1.089,2.803,.415],[1.529,2.803,.415],[1.64,2.709,.415],[1.739,2.623,.415],[2.54,2.623,.415],[2.628,2.729,.415],[2.628,2.857,.415],[2.729,2.946,.415],[3.308,2.946,.415],[3.411,3.042,.415],[3.411,3.177,.415]],
   [[-.218,3.084,.762],[-.218,2.901,.762],[-.311,2.807,.762],[-.726,2.807,.762],[-.821,2.712,.762],[-.821,2.461,.762]]]
  pipes.forEach((path,j)=>{
   // Clear faceted ectoplasm glass conduit + churning acid-lime inner flow + dual glass highlights
   wire(path,.106,'#a488ff',8,glass,.38)
   wire(path.map(([x,y,z],i)=>[x,y-.016+.026*cos(i*1.64),z]),.036,lime,7)
   wire(path.map(([x,y,z])=>[x,y+.052,z+.084]),.010,'#b8ffff',5)
   wire(path.map(([x,y,z])=>[x,y-.072,z+.068]),.010,orchid,5)
   // Chunky riveted violet/grape mechanical collar cuffs with glowing neon-lime energy rings & slime drips!
   for(const i of j?[0,2,3,5]:[0,2,3,6,8,10]){
    const [x,y,z]=path[i]
    const dx=i===0||i===5||i===8?0:.052,dy=dx?0:.050
    wire([[x-dx,y-dy,z],[x+dx,y+dy,z]],.132,grape,10)
    wire([[x-dx*1.12,y-dy*1.12,z],[x-dx*.62,y-dy*.62,z]],.138,lime,10)
    wire([[x+dx*.62,y+dy*.62,z],[x+dx*1.12,y+dy*1.12,z]],.138,'#d995ff',10)
    glowAt(x,y,z+.11,.18,.18,lime,.28)
    for(const rs of two)rivet(x+rs*(dx?.02:.09),y+rs*(dy?.02:.09),z+.130,.011,gold)
    if(i===3||i===6||i===10||i===5)
     loft([[x+.067,y-.035,z+.025,.034],[x+.062,y-.172,z+.024,.010],[x+.062,y-.200,z+.024,.020],[x+.062,y-.222,z+.024,.003]],lime,6)
   }
  })
  // Cute surprised mini-ghost squished inside the upper right glass pipe elbow!
  sprite(2.98,2.947,.457,1.02)
  // Hanging sealed ghost specimen lantern between kiosk & gear panel
  wire([[.969,2.806,.415],[.829,2.767,.415],[.829,2.584,.415]],.028,ink)
  for(const y of [2.163,2.563]){
   wire([[.829,y-.030,.415],[.829,y+.030,.415]],.186,grape,10)
   wire([[.829,y+(y<2.3?.024:-.034),.415],[.829,y+(y<2.3?.036:-.022),.415]],.192,lime,10)
   for(const rs of [-1,0,1])rivet(.829+rs*.11,y,.600,.011,gold)
  }
  capsule(.829,2.176,.415,.156,.388)
  sprite(.854,2.313,.398,.88)
  wire([[.874,2.328,.429],[.909,2.413,.429],[.833,2.488,.431],[.86,2.535,.436]],.020,mint)
  glowAt(.829,2.337,.574,.31,.36,lime,.46)

  // ===================================================================================
  // CLEAN WALKABLE CONTROLLER AISLE FLOOR & SUBTLE PURPLE/AQUA FLOOR REFLECTIONS
  // 100% flat flush inlay (y <= 0.018m) — zero obstacles, door & passage wide open!
  // ===================================================================================
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const x=-3.628+1.548*i,z=.086+.954*j
   const [c0,c1,c2,c3]=(i+j)%2?['#5d679a','#605497','#734881','#545590']:['#545984','#55519b','#475ca3','#566bb7']
   face(cut(.771,.474,.031).map(([u,v])=>[x+u,.002,z+v]),[c0,c1,c1,c2,c2,c3,c3,c0])
  }
  for(let i=0;i<25;i++){
   const t=.38+i*.105
   face(cut(.066,.025,0).map(([u,v])=>[.21+(1.81+v)*cos(t)+u*sin(t),.007,(1.673+v)*sin(t)-u*cos(t)]),i%4?'#fb9bab':lemon)
  }
  for(const [x,z,w,h] of [[0,.206,1.53,.962],[2.2,.45,1.58,.815]]){
   glowAt(x,.011,z,w,h,black,.95,true,glass)
   glowAt(x,.012,z,w*.83,h*.72,black,.91,true,glass)
  }
  // Subtle purple, neon-aqua, lime, pink & warm-amber floor reflections along the clear controller aisle
  for(const [x,z,w,h,c,op] of [
   [-.373,1.12,.56,1.26,lime,.44],
   [.629,.72,.38,1.02,orchid,.38],
   [1.15,1.35,.72,.92,aqua,.30],
   [1.771,.98,.74,.82,pink,.40],
   [2.986,.858,.54,.76,tangerine,.38],
   [-.85,1.65,.78,.86,violet,.34],
   [-2.36,1.22,1.28,.58,'#39cfe0',.42]
  ]){
   glowAt(x,.016,z,w,h,c,op,true)
   glowAt(x,.017,z,w*.38,h*.82,c,op*.66,true)
  }
  function finish(b,name,material){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
   else g.setAttribute('color',new T.Float32BufferAttribute(b.c,b===shell?3:4))
   g.setIndex(b.i)
   const obj=new T.Mesh(g,material)
   obj.name='Night Sweep · '+name;if(b===shell)thin(obj)
   obj.position.copy(V(GHOUL.x,F0,GHOUL.z));obj.rotation.y=W
   G.add(obj)
  }
  const surface={vertexColors:true,side:T.DoubleSide}
  finish(shell,'casework and moulded vinyl',new T.MeshBasicMaterial(surface))
  finish(glass,'glass, scanner and contact shade',new T.MeshBasicMaterial({...surface,transparent:true,depthWrite:false,forceSinglePass:true}))
  finish(flare,'reflections',new T.MeshBasicMaterial({...surface,transparent:true,depthWrite:false,forceSinglePass:true,blending:T.AdditiveBlending}))
  finish(art,'pixel worlds',pixel)
  finish(logos,'printed marquees',new T.MeshBasicMaterial({map:texture(gpHead),side:T.DoubleSide}))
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

// Art Room (#45) seat: art-curio. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Curio and charm products plus the park store product lines, one feature display in each line's home zone.
//
//  OPAL ATELIER (A1, level 2, floor y 12.08, x 26..40, z 23..35). The room opens to the south, so every display faces south.
//    Charm row (z 31.3, faces south, between the knit-rail island z 28.55..29.45 and the north charm run z 34.05):
//      Charmstorm Studio (#37) x 27.55..30.95  |  blinkcase bag and charms (#40) x 31.3..33.5  |  then the jewelry court: Aster (behind-left), the Core Pulse
//      counter x 34.3..36.0 and the Calyx Orbit dais from x 36.1 (jewelry3 seat: the wands came in; Static Bloom, the ear cuffs, moved to the south-east pocket, see below)
//    Scent row (z 25.5, faces south, 1.9 m behind the frontage, 1.6 m from the east run at x 38.8):
//      Chrome Fang (#43) x 27.0..28.8 | Odd Orchid pair (#123) x 29.1..30.9 | Velvet Chainsaw (#48) x 31.2..33.2 | Velvet Comet (#41) x 33.5..35.3
//      | Static Bloom ear cuffs (#39) x 35.4..37.6, z 24.95..26.05, FACING NORTH to the main aisle, back to back with Bad Apple (jewelry3 seat)
//      (atelier seat: Bad Apple left the scent row for the frontage accessory corner, so the three right-hand pieces slid one slot west)
//      The two velvet cases are neighbours on purpose: Steven asked to explore the Chainsaw case alongside the earlier purse.
//    Bohemian Blends lettering (#79): a two-faced hanging plate over the knit-rail island, centre (33, 29), with the #207 hang tag under it (atelier seat).
//    Basement UFO saucer jacket form (#201-203): plinth against the west end of the knit-rail island, centre (27.95, 29.0).
//    Bad Apple accessories (#44, #198-200): frontage corner, centre (36.5, 24.2), x 35.5..37.5, z 23.7..24.7. Blinkcase gel-phone platform (#204-206) is on the blinkcase plinth.
//  GOO SLUICE (S3, level 0, x -40..-28, z 18..42): Mondomold feature island on the west wall of the outfall room, x -39.82..-37.74, z 36.9..39.3, facing east (goo2 seat; spiral press retired).
//  GRIN THEATRE (L1): Split Grins Glow Fangs mascot logo on the entrance header block above the name sign, centre (-30, 59.7).
// Aisles: both Opal Atelier rows leave at least 1.2 m to the island, the north run and the east run (1.4 m to the east run at the scent row); the west end of the charm
// row keeps a 1.5 m gap and the east end meets the jewelry court, so shoppers can still reach the north run.
// Not placed on purpose: Rare Candy Spark Twist (#52) is a snack/drink product and belongs in Pantry Row (see applied/curio.md).
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
import basementLockup from './logos/basement-ufo-lockup.jpg?inline'
import blinkInsert from './logos/blinkcase-insert.jpg?inline'
import badAppleArch from './logos/prevf4-badapple-arch.png?inline'
import charmInset from './logos/prevn37-charmstorm-inset.jpg?inline'
const PI=Math.PI
// Preview toggles (claude/art-preview): set false to restore the original blockout.
const PREV_F4=true    // F4 Bad Apple print in the arch (false = the old pending-face panel)
const PREV_N37=true   // N37 r2 Charmstorm Studio inset print (false = the old canvas lettering)
let GROUP='curio2'   // Opal Atelier content is level 2; the Goo Sluice block switches to curio0 and the Grin logo to curio1 (viewer deck cut uses the suffix)

// ---- canvas plates: cached multi-colour lettering, drawn on transparent canvases -------------------------------------
const mats=new Map()
function canvasMat(key,cw,ch,draw){
 if(!mats.has(key)){
  const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
  draw(cv.getContext('2d'),cw,ch)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  mats.set(key,new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,side:T.DoubleSide}))
 }
 return mats.get(key)
}
const FONT='"Arial Rounded MT Bold","Trebuchet MS",Verdana,Arial,sans-serif'
// a tiny seeded generator so the confetti and fuzz are the same on every build
function rng(seed){let s=seed;return()=>((s=(s*16807)%2147483647)/2147483647)}
function round(a,x,y,w,h,r){a.beginPath();a.moveTo(x+r,y);a.arcTo(x+w,y,x+w,y+h,r);a.arcTo(x+w,y+h,x,y+h,r);a.arcTo(x,y+h,x,y,r);a.arcTo(x,y,x+w,y,r);a.closePath()}

// #37 CHARMSTORM: ten letter charms on a pink cord, each a different finish (confetti, fuzz, gel, chrome, glitter, studs,
// a bead stack with a heart, a star, a green check, polka dots).
function charmstormLetters(a,cw,ch){
 const word='CHARMSTORM',n=10,sw=cw/n,rnd=rng(37)
 for(let i=0;i<n;i++){
  const c=document.createElement('canvas');c.width=sw;c.height=ch;const b=c.getContext('2d')
  b.font=`900 ${ch*.8}px ${FONT}`;b.textAlign='center';b.textBaseline='middle';b.lineJoin='round'
  const cx=sw/2,cy=ch*.56
  const fill=['#f06bb0','#9a5fe0','#3ad6d0','#c9d2e4','#ffd21a','#ff5aa8','#ff9a3c','#ff5aa8','#7ee02a','#ffd21a'][i]
  if(i===6){                                    // T = bead stack with a heart
   for(const [y,col] of [[.2,'#3ad6d0'],[.42,'#ff9a3c'],[.64,'#3ad6d0'],[.84,'#ff9a3c']]){b.fillStyle=col;round(b,sw*.2,ch*y,sw*.6,ch*.17,ch*.07);b.fill()}
   b.fillStyle='#ff2f8a';b.beginPath();b.arc(cx-sw*.07,ch*.5,sw*.1,0,PI*2);b.arc(cx+sw*.07,ch*.5,sw*.1,0,PI*2);b.fill()
   b.beginPath();b.moveTo(cx-sw*.16,ch*.53);b.lineTo(cx+sw*.16,ch*.53);b.lineTo(cx,ch*.7);b.fill()
  }else{
   b.strokeStyle='#ffffff';b.lineWidth=ch*.08;b.strokeText(word[i],cx,cy)
   b.fillStyle=fill;b.fillText(word[i],cx,cy)
   b.globalCompositeOperation='source-atop'
   if(i===0)for(let k=0;k<26;k++){b.fillStyle=['#ffffff','#ffd21a','#3ad6d0','#c86bff'][k%4];b.beginPath();b.arc(rnd()*sw,rnd()*ch,ch*.03+rnd()*ch*.025,0,PI*2);b.fill()}
   if(i===1)for(let k=0;k<260;k++){b.strokeStyle=['#c79bff','#7a3fc4','#b784f5'][k%3];b.lineWidth=2;const x=rnd()*sw,y=rnd()*ch,an=rnd()*6.3;b.beginPath();b.moveTo(x,y);b.lineTo(x+cos(an)*9,y+sin(an)*9);b.stroke()}
   if(i===2){b.fillStyle='rgba(255,255,255,.55)';b.fillRect(0,ch*.28,sw,ch*.07)}
   if(i===3){const g=b.createLinearGradient(0,0,0,ch);g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#7f8ba3');g.addColorStop(.6,'#f2f6ff');g.addColorStop(1,'#6e7a92');b.fillStyle=g;b.fillRect(0,0,sw,ch)}
   if(i===4)for(let k=0;k<50;k++){b.fillStyle=k%3?'#fff3a0':'#e0a800';b.fillRect(rnd()*sw,rnd()*ch,4,4)}
   if(i===5||i===7)for(let k=0;k<12;k++){b.fillStyle='#e6ebf5';b.beginPath();b.arc(cx+(rnd()-.5)*sw*.8,ch*.3+rnd()*ch*.55,ch*.035,0,PI*2);b.fill()}
   if(i===7){b.fillStyle='#ffe6f2';b.beginPath();b.arc(cx,cy,sw*.3,0,PI*2);b.fill();b.fillStyle='#ffffff'
    b.beginPath();for(let k=0;k<10;k++){const r=k%2?sw*.07:sw*.17,an=-PI/2+k*PI/5;b.lineTo(cx+cos(an)*r,cy+sin(an)*r)}b.closePath();b.fill()}
   if(i===8)for(let x=0;x<8;x++)for(let y=0;y<8;y++)if((x+y)%2){b.fillStyle='#f3ffd0';b.fillRect(x*sw/8,y*ch/8,sw/8,ch/8)}
   if(i===9)for(let k=0;k<9;k++){b.fillStyle='#8b3fc4';b.beginPath();b.arc((k%3+.5)*sw/3,(Math.floor(k/3)+.5)*ch/3,sw*.07,0,PI*2);b.fill()}
   b.globalCompositeOperation='source-over'
  }
  a.drawImage(c,i*sw,0)
  a.strokeStyle='#cfd6e2';a.lineWidth=5;a.beginPath();a.arc(i*sw+cx,ch*.035,ch*.045,0,PI*2);a.stroke()   // jump ring
 }
}
function studioTiles(a,cw,ch){
 const cols=['#fff4e0','#ff9a3c','#8b3fc4','#3ad6d0','#ffd21a','#fff4e0'],ink=['#ff2f8a','#ffffff','#ffd21a','#ffffff','#8b3fc4','#ff2f8a']
 const sw=cw/6
 for(let i=0;i<6;i++){
  a.fillStyle=cols[i];round(a,i*sw+sw*.07,ch*.14,sw*.86,ch*.84,ch*.14);a.fill()
  a.fillStyle=ink[i];a.font=`900 ${ch*.68}px ${FONT}`;a.textAlign='center';a.textBaseline='middle';a.fillText('STUDIO'[i].toLowerCase(),i*sw+sw/2,ch*.58)
  a.strokeStyle='#cfd6e2';a.lineWidth=4;a.beginPath();a.arc(i*sw+sw/2,ch*.07,ch*.06,0,PI*2);a.stroke()
 }
}
// #43 CHROME FANG: chrome letters with a blue keyline over red slashes.
function chromeFang(a,cw,ch){
 a.save();a.fillStyle='#e1241e'
 for(const [x,y,w,h] of [[.04,.22,.9,.16],[.1,.62,.85,.16]]){a.beginPath();a.moveTo(cw*x,ch*(y+h));a.lineTo(cw*(x+w*.5),ch*y);a.lineTo(cw*(x+w),ch*(y+h*.4));a.lineTo(cw*(x+w*.55),ch*(y+h*1.5));a.closePath();a.fill()}
 a.restore()
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 a.setTransform(1,0,-.22,1,ch*.1,0)
 for(const [txt,y,size] of [['CHROME',.34,.38],['FANG',.74,.42]]){
  a.font=`900 italic ${ch*size}px Impact,"Arial Black",${FONT}`
  a.strokeStyle='#1c3bff';a.lineWidth=ch*.075;a.strokeText(txt,cw*.5,ch*y)
  const g=a.createLinearGradient(0,ch*(y-.18),0,ch*(y+.18));g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#9aa6bd');g.addColorStop(.55,'#ffffff');g.addColorStop(1,'#7a86a0')
  a.fillStyle=g;a.fillText(txt,cw*.5,ch*y)
 }
 a.setTransform(1,0,0,1,0,0)
}
// #41 VELVET COMET: crimson and royal-blue script with gold keylines.
function comet(a,cw,ch){
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 for(const [txt,x,y,col] of [['Velvet',.42,.32,'#8f1236'],['Comet',.52,.72,'#1c2896']]){
  a.font=`italic 900 ${ch*.52}px Georgia,"Times New Roman",serif`
  a.strokeStyle='#e8b43a';a.lineWidth=ch*.055;a.strokeText(txt,cw*x,ch*y)
  a.fillStyle=col;a.fillText(txt,cw*x,ch*y)
 }
 a.fillStyle='#e8b43a'
 for(const [x,y,r] of [[.88,.62,.05],[.1,.12,.03],[.93,.3,.025]]){a.beginPath();for(let k=0;k<8;k++){const rr=k%2?r*ch*.3:r*ch,an=k*PI/4;a.lineTo(cw*x+cos(an)*rr,ch*y+sin(an)*rr)}a.closePath();a.fill()}
 a.strokeStyle='#f06a9a';a.lineWidth=ch*.03;a.beginPath();a.ellipse(cw*.5,ch*.55,cw*.46,ch*.4,-.15,PI*.9,PI*1.95);a.stroke()
}
// #48 VELVET CHAINSAW: fuzzy pink lettering, made of many short strokes.
function chainsaw(a,cw,ch){
 const rnd=rng(48)
 a.textAlign='center';a.textBaseline='middle'
 for(const [txt,y,size,font] of [['Velvet',.3,.5,`italic 900 %px Georgia,serif`],['CHAINSAW',.78,.3,`900 %px ${FONT}`]]){
  a.font=font.replace('%',ch*size)
  a.fillStyle='#b01258';a.lineWidth=ch*.04;a.strokeStyle='#b01258';a.lineJoin='round';a.strokeText(txt,cw*.5,ch*y);a.fillText(txt,cw*.5,ch*y)
  a.fillStyle='#ff4f9c';a.fillText(txt,cw*.5,ch*(y-.012))
  a.globalCompositeOperation='source-atop'
  for(let k=0;k<900;k++){a.strokeStyle=['#ff8fc4','#ff2f8a','#ffc2de'][k%3];a.lineWidth=2.4;const x=rnd()*cw,yy=ch*(y-.28)+rnd()*ch*.56,an=rnd()*6.3
   a.beginPath();a.moveTo(x,yy);a.lineTo(x+cos(an)*10,yy+sin(an)*10);a.stroke()}
  a.globalCompositeOperation='source-over'
 }
}
// #79 BOHEMIAN BLENDS: wide groovy serif with an iridescent run of violet, rose, orange and gold. Lettering only.
function bohemian(a,cw,ch){
 a.fillStyle='#3a0f2a';round(a,0,0,cw,ch,ch*.12);a.fill()
 a.strokeStyle='#e8b43a';a.lineWidth=5;round(a,ch*.06,ch*.06,cw-ch*.12,ch-ch*.12,ch*.08);a.stroke()
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 for(const [txt,y,size] of [['BOHEMIAN',.32,.36],['BLENDS',.73,.36]]){
  a.save();a.translate(cw/2,ch*y);a.scale(1.18,1)
  a.font=`900 ${ch*size}px "Palatino Linotype",Georgia,"Times New Roman",serif`
  const w=a.measureText(txt).width
  a.strokeStyle='#14061a';a.lineWidth=ch*.07;a.strokeText(txt,0,0)
  const g=a.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'#8a5cf0');g.addColorStop(.3,'#ff6aa8');g.addColorStop(.62,'#ff9a3c');g.addColorStop(1,'#ffd23a')
  a.fillStyle=g;a.fillText(txt,0,0)
  a.strokeStyle='rgba(255,255,255,.55)';a.lineWidth=3;a.strokeText(txt,0,-2)
  a.restore()
 }
}
// #78 SPLIT GRINS: bubble capitals in hot red with a warm highlight, parted to leave room for the mascot.
function splitGrins(a,cw,ch){
 a.textBaseline='middle';a.lineJoin='round'
 for(const [txt,x,al] of [['SPLIT',.02,'left'],['GRINS',.98,'right']]){
  a.textAlign=al;let px=ch*.62;a.font=`900 ${px}px ${FONT}`
  const wd=a.measureText(txt).width;if(wd>cw*.36){px*=cw*.36/wd;a.font=`900 ${px}px ${FONT}`}   // keep clear of the mascot
  a.strokeStyle='#3b0a45';a.lineWidth=ch*.1;a.strokeText(txt,cw*x,ch*.52)
  const g=a.createLinearGradient(0,ch*.15,0,ch*.9);g.addColorStop(0,'#ff8a8a');g.addColorStop(.35,'#ff2a63');g.addColorStop(1,'#d10f4a')
  a.fillStyle=g;a.fillText(txt,cw*x,ch*.52)
  a.fillStyle='rgba(255,201,87,.9)';a.save();a.beginPath();a.rect(0,ch*.2,cw,ch*.1);a.clip();a.globalCompositeOperation='source-atop';a.fillText(txt,cw*x,ch*.52);a.restore()
 }
}
// #62 MONDOMOLD: each letter a different modelling-compound colour.
function mondoWord(a,cw,ch){
 const cols=['#8b3fc4','#ff9a3c','#18b6b0','#ffd21a','#ff4a9a','#2c6fe0','#ff9a3c','#ff4a9a','#ffd21a','#18b6b0','#8b3fc4'],word='Mondomold'
 a.font=`900 ${ch*.72}px ${FONT}`;a.textBaseline='middle';a.textAlign='left';a.lineJoin='round'
 const w=[...word].map(c=>a.measureText(c).width),tot=w.reduce((p,q)=>p+q,0),k=Math.min(1,cw*.94/tot)
 a.font=`900 ${ch*.72*k}px ${FONT}`
 let x=(cw-tot*k)/2
 ;[...word].forEach((c,i)=>{a.strokeStyle='#ffffff';a.lineWidth=ch*.07;a.strokeText(c,x,ch*.52);a.fillStyle=cols[i];a.fillText(c,x,ch*.52);x+=w[i]*k})
}
// #203 BASEMENT UFO: lime bubble script over chunky purple capitals with a silver edge.
function basementUfo(a,cw,ch){
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 a.font=`italic 900 ${ch*.46}px ${FONT}`
 a.strokeStyle='#0b3a1e';a.lineWidth=ch*.07;a.strokeText('Basement',cw/2,ch*.27,cw*.92)
 const g=a.createLinearGradient(0,ch*.05,0,ch*.5);g.addColorStop(0,'#e8ff5a');g.addColorStop(1,'#8be020')
 a.fillStyle=g;a.fillText('Basement',cw/2,ch*.27,cw*.92)
 a.font=`900 ${ch*.5}px ${FONT}`
 a.strokeStyle='#d2d9df';a.lineWidth=ch*.08;a.strokeText('UFO',cw/2,ch*.74)
 const g2=a.createLinearGradient(0,ch*.5,0,ch*.98);g2.addColorStop(0,'#9a5cf0');g2.addColorStop(1,'#5a2ab0')
 a.fillStyle=g2;a.fillText('UFO',cw/2,ch*.74)
}
// #206 blinkcase: bubble "pop" in a rainbow run, and a tall "joy".
function popWord(a,cw,ch){
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round';a.font=`900 ${ch*.9}px ${FONT}`
 a.strokeStyle='#ffffff';a.lineWidth=ch*.1;a.strokeText('pop',cw/2,ch*.54)
 const g=a.createLinearGradient(0,0,cw,0);g.addColorStop(0,'#ff6ac8');g.addColorStop(.4,'#ffd24a');g.addColorStop(.7,'#6ae0ff');g.addColorStop(1,'#b78cff')
 a.fillStyle=g;a.fillText('pop',cw/2,ch*.54)
}
function joyWord(a,cw,ch){
 a.save();a.translate(cw/2,ch/2);a.rotate(-Math.PI/2);a.textAlign='center';a.textBaseline='middle';a.lineJoin='round';a.font=`900 ${cw*.8}px ${FONT}`
 a.strokeStyle='#e6e0ff';a.lineWidth=cw*.07;a.strokeText('joy',0,0)
 const g=a.createLinearGradient(-ch/2,0,ch/2,0);g.addColorStop(0,'#b78cff');g.addColorStop(.5,'#ff8ad6');g.addColorStop(1,'#7ad6ff')
 a.fillStyle=g;a.fillText('joy',0,0);a.restore()
}
// #207 Bohemian Blends tag: a purple-to-gold spiral on the orange tag (the tag's printed spiral only; the wordmark is #79's plate).
function bohemianSpiral(a,cw,ch){
 const g=a.createLinearGradient(0,0,cw,ch);g.addColorStop(0,'#7a3fb8');g.addColorStop(1,'#e8c23a')
 a.strokeStyle=g;a.lineWidth=cw*.045;a.lineCap='round';a.beginPath()
 for(let t=0;t<=6.2*Math.PI;t+=.05){const r=cw*.03+t*cw*.0145,x=cw/2+Math.cos(t)*r,y=ch/2+Math.sin(t)*r;t?a.lineTo(x,y):a.moveTo(x,y)}
 a.stroke()
}
// #358 STATIC BLOOM: chrome italic STATIC crossed by a red neon line, lime bubble Bloom, and the comet (coral bead, three lime trails) on a navy patch.
function staticLogo(a,cw,ch){
 round(a,10,10,cw-20,ch-20,70);a.fillStyle='#0a1030';a.fill();a.lineWidth=12;a.strokeStyle='#ff2a5a';a.stroke()
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 a.font=`italic 900 ${ch*.3}px ${FONT}`
 const g=a.createLinearGradient(0,ch*.2,0,ch*.5);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#aeb6c2');g.addColorStop(1,'#e4e8ee')
 a.lineWidth=14;a.strokeStyle='#2a2f4a';a.strokeText('STATIC',cw*.45,ch*.36,cw*.78);a.fillStyle=g;a.fillText('STATIC',cw*.45,ch*.36,cw*.78)
 a.fillStyle='#ff3a4a';a.fillRect(cw*.06,ch*.355,cw*.78,6)
 a.font=`italic 900 ${ch*.42}px ${FONT}`
 a.lineWidth=16;a.strokeStyle='#15240a';a.strokeText('Bloom',cw*.5,ch*.72,cw*.86);a.fillStyle='#c8ff2a';a.fillText('Bloom',cw*.5,ch*.72,cw*.86)
 a.lineCap='round';a.strokeStyle='#b8f030';a.lineWidth=9
 for(const [y,l] of [[.11,.2],[.17,.26],[.23,.2]]){a.beginPath();a.moveTo(cw*.9,ch*.15);a.quadraticCurveTo(cw*(.9-l*.5),ch*(y-.02),cw*(.9-l-.12),ch*(y+.07));a.stroke()}
 a.fillStyle='#ff6a4a';a.beginPath();a.arc(cw*.9,ch*.15,ch*.055,0,PI*2);a.fill();a.fillStyle='#ffd0b0';a.beginPath();a.arc(cw*.9-5,ch*.15-6,ch*.018,0,PI*2);a.fill()
}
function nameWord(str,fg){return (a,cw,ch)=>{a.font=`900 ${ch*.7}px ${FONT}`;a.fillStyle=fg;a.textAlign='center';a.textBaseline='middle';a.fillText(str,cw/2,ch*.54,cw*.94)}}

export default function build(){
 const {put,sign,group}=ctx
 group(GROUP)
 const qy=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
 const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
 const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)

 const loader=new T.TextureLoader(),texs=new Map()
const tex=url=>{if(!texs.has(url)){const t=loader.load(url,()=>globalThis.study?.draw?.());t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;texs.set(url,t)}return texs.get(url)}
// A face frame: origin plan (cx,cz) at floor height fy, outward normal at heading th (0 east, anticlockwise to north).
 // u runs left to right as seen from outside, h is height above fy, v is out of the face.
 function frame(cx,fy,cz,th){
  const ry=th+PI/2,tx=-sin(th),tz=cos(th),nx=cos(th),nz=sin(th)
  const at=(u,h,v)=>[cx+u*tx+v*nx,fy+h,cz+u*tz+v*nz]
  const part=(k,u,h,v,w,hh,d,c,roll=0,tilt=0,lit=false)=>{
   const [X,Y,Z]=at(u,h,v)
   if(!roll&&!tilt)put(k,X,Y,Z,w,hh,d,c,0,ry,0,lit)
   else put(k,X,Y,Z,w,hh,d,c,qy(ry).multiply(qz(roll)).multiply(qx(tilt)),0,0,lit)
  }
  const box=(u,h,v,w,hh,d,c,roll=0,lit=false)=>part('box',u,h,v,w,hh,d,c,roll,0,lit)
  const ball=(u,h,v,w,hh,d,c,lit=false,kind='seed',roll=0)=>part(kind,u,h,v,w,hh,d,c,roll,0,lit)
  const disc=(u,h,v,r,t,c,lit=false)=>part('post',u,h,v,r,t,r,c,0,PI/2,lit)           // round plate facing the viewer
  const rod=(u,h,v,r,len,c,lit=false)=>part('post',u,h,v,r,len,r,c,PI/2,0,lit)         // cylinder lying along u
  const col=(u,h0,v,r,len,c,lit=false)=>part('post',u,h0+len/2,v,r,len,r,c,0,0,lit)    // upright, h0 is the bottom
  const ring=(u,h,v,R,thick,c,lit=false,tilt=0,roll=0)=>part('band',u,h,v,R,R,thick,c,roll,tilt,lit)
  // two=true makes a double-faced plate: the lettering is drawn once per face on a front-side-only material, so the back reads correctly instead of mirrored.
  const plate=(key,cw,ch,draw,u,h,v,w,hh,two=false)=>{
   if(two){
    const m=canvasMat(key,cw,ch,draw).clone();m.side=T.FrontSide
    for(const s of [1,-1]){
     const [X,Y,Z]=at(u,h,v+s*.004),o=new T.Mesh(new T.PlaneGeometry(w,hh),m)
     o.position.copy(V(X,Y,Z));o.rotation.y=ry+(s>0?0:PI);ctx.groups[GROUP].add(o)
    }
    return
   }
   const [X,Y,Z]=at(u,h,v),o=new T.Mesh(new T.PlaneGeometry(w,hh),canvasMat(key,cw,ch,draw))
   o.position.copy(V(X,Y,Z));o.rotation.y=ry;ctx.groups[GROUP].add(o)
  }
  const label=(str,u,h,v,w,hh,bg='#241338',fg='#ffe4b8')=>sign(str,...at(u,h,v),w,hh,bg,ry,fg)
  // a smooth tube through local points (u,h,v)
  const tube=(pts,r,c)=>ctx.tube(pts.map(p=>at(...p)),r,c,false,true)
  // textured plane from an inlined image (N30-N53 preview): natural aspect from the width, flat, unlit
  const img=(url,asp,u,h,v,w)=>{
   const [X,Y,Z]=at(u,h,v),o=new T.Mesh(new T.PlaneGeometry(w,w/asp),new T.MeshBasicMaterial({map:tex(url)}))
   o.position.copy(V(X,Y,Z));o.rotation.y=ry;ctx.groups[GROUP].add(o)
  }
  const imgA=(url,asp,u,h,v,w)=>{
   const [X,Y,Z]=at(u,h,v),o=new T.Mesh(new T.PlaneGeometry(w,w/asp),new T.MeshBasicMaterial({map:tex(url),transparent:true,alphaTest:.5}))
   o.position.copy(V(X,Y,Z));o.rotation.y=ry;ctx.groups[GROUP].add(o)
  }
  return {at,part,box,ball,disc,rod,col,ring,plate,img,imgA,label,tube,ry}
 }
 // Opal Atelier pedestal: dark body, pale top slab, a lit trim strip and a name plate on the front.
 function ped(f,w,d,body,trim,name,hp=.5){
  f.box(0,hp/2,0,w,hp,d,body)
  f.box(0,hp+.03,0,w+.08,.06,d+.08,'#f4e6d0')
  f.box(0,.09,d/2+.012,w-.1,.05,.01,trim,0,true)
  if(name)f.label(name,0,hp*.52,d/2+.014,Math.min(w-.3,1.9),.26)
 }
 const FY=12.08,SOUTH=-PI/2,NORTH=PI/2
 // N05c helpers: crisp physical standoffs (6-14 mm) and tapered riser stanchions in any face frame f.
 const SILVER='#d2d9df',STEEL='#8a95a1',GOLD='#d9a63a',GOLD2='#b98425',PLUM_BACK='#241330',PLUM_DEEP='#170d20',SHADOW='#0e0914'
 function standoff(f,u,h,vBack,gap=.01,r=.012,rim=SILVER){
  f.disc(u,h,vBack+.0015,r*1.45,.003,rim)                                         // flanged washer on backing
  f.disc(u,h,vBack+gap*.5,r,gap,SHADOW)                                           // dark standoff post creating physical shadow gap
  f.disc(u,h,vBack+gap-.0015,r*1.25,.003,rim)                                     // front collar under mounted piece
 }
 function riser(f,u,h0,h1,v,r=.016,col=SILVER,footCol=GOLD2){
  const foot=.016,cap=.018,shaft=Math.max(.02,h1-h0-foot-cap)
  f.col(u,h0,v,r*1.55,foot,footCol)                                               // stepped base foot
  f.part('flute',u,h0+foot+shaft/2,v,r,shaft,r,col)                               // tapered fluted shaft
  f.part('flute',u,h1-cap/2,v,r*1.12,cap,r*1.12,footCol,PI)                       // flared upper capital
 }

 // ======================================================================================================================
 // CHARM ROW (z 31.3), north of the knit-rail island, in front of the charm run (A1/W)
 // ======================================================================================================================

 // ---- #37 Charmstorm Studio. One vertex-colour batch for the bead bar, one for its matching dress-up samples.
 {
  const f=frame(29.25,FY,31.3,SOUTH)
  ped(f,3.4,1.1,'#441357','#ff4fb0','Charmstorm Studio')
  const plum='#271036',mulberry='#691350',pink='#ff258a',blush='#ff99de',lilac='#ba76ff',aqua='#22ecff',
    sea='#008593',lime='#d5ff14',gold='#ffa826',honey='#ffe569',white='#fff9de',peach='#ffad9d',night='#140d2f'
  const confetti=[pink,aqua,honey,lilac,lime,white],tau=2*PI
  const xyz=[],rgb=[],paints=new Map()
  const tri=(a,b,c,A,B=A,C=A)=>{
   xyz.push(...a,...b,...c)
   for(const tint of [A,B,C]){
    if(!paints.has(tint))paints.set(tint,new T.Color(tint))
    const col=paints.get(tint)
    rgb.push(col.r,col.g,col.b)
   }
  }
  const quad=(a,b,c,d,A,B=A,C=B,D=A)=>{tri(a,b,c,A,B,C);tri(c,d,a,C,D,A)}
  const ring=(n,point)=>Array.from({length:n},(_,i)=>point(i*tau/n,i))
  const around=(ps,fn)=>ps.forEach((p,i)=>fn(p,ps[(i+1)%ps.length],i,(i+1)%ps.length))
  const band=(a,b,c,d=c,closed=true)=>around(a,(p,q,i,j)=>{if(closed||j)quad(p,q,b[j],b[i],c,c,d,d)})
  const fan=(o,ps,c,d=c)=>around(ps,(p,q,i)=>tri(o,p,q,c,Array.isArray(d)?d[i%d.length]:d,Array.isArray(d)?d[(i+1)%d.length]:d))
  const face=(x,y,z)=>(u=0,h=0,v=0)=>[x+u,y+h,z+v]
  const top=(x,y,z)=>(u=0,h=0,v=0)=>[x+u,y+v,z-h]
  const oval=(p,w,h,d=0,n=12)=>ring(n,t=>p(w*cos(t),h*sin(t),d))
  const star=(p,r,c=gold,n=5)=>fan(p(0,0,.14*r),ring(n*2,(t,i)=>p(r*sin(t)*(i%2?.42:1),r*cos(t)*(i%2?.42:1))),white,c)
  const jewel=(p,w,h,d,c,lo,hi=white,n=8)=>{
   const ridge=oval(p,w,h,0,n),cap=oval(p,w*.72,h*.72,d*.72,n)
   fan(p(0,0,-d),ridge,lo,c)
   around(ridge,(a,b,i,j)=>quad(a,b,cap[j],cap[i],lo,c,i<n/2?hi:c,i<n/2?c:lo))
   fan(p(0,0,d),cap,c,[c,hi,hi,c,c,lo,c,c])
  }
  const rim=(p,w,h,d,c,edge,n=12)=>{
   const hi=oval(p,w,h,d,n)
   band(oval(p,w,h,0,n),hi,edge,c)
   fan(p(0,0,d),hi,c)
  }
  const strip=(p,w,h,cut)=>[[-w+cut,h],[w-cut,h],[w,h-cut],[w,-h+cut],[w-cut,-h],[-w+cut,-h],[-w,-h+cut],[-w,h-cut]].map(([u,v])=>p(u,v))
  function finishBatch(name){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
   mesh.position.copy(V(...f.at(0,0,0)))
   mesh.name=name
   ctx.groups[GROUP].add(mesh)
   xyz.length=rgb.length=0
  }
  f.box(0,1.55,-.32,3.4,2.1,.14,'#481451')
  // Stepped lacquer, silver shadow gap, rose-gold bezel and five warm recessed lamps.
  const frameRim=(w,h,z)=>strip(face(0,1.55,z),w,h,.042)
  const molding=[[1.70,1.08,-.26,plum],[1.70,1.08,-.13,mulberry],[1.674,1.067,-.102,pink],
    [1.63,1.06,-.102,plum],[1.62,1.056,-.111,white],[1.608,1.05,-.112,gold],[1.542,1.015,-.116,'#190d32'],[1.529,1.006,-.198,'#19506a']]
  for(let i=1;i<molding.length;i++){
   const prev=molding[i-1],next=molding[i]
   band(frameRim(...prev),frameRim(...next),prev[3],next[3])
  }
  for(let k=-2;k<=2;k++){
   const p=top(k*.626,2.57,-.155)
   rim(p,.055,.032,-.014,gold,plum)
   fan(p(0,0,-.018),oval(p,.043,.027,-.016),white,'#fff0bd')
  }
  // N37 r2. Cut each letter out of the existing artwork in texture space, then lift the
  // same UVs onto a raised cap. The negative spaces and drop shadows stay in their wells.
  if(PREV_N37){
   const logo=[],uv=[],holes=[],paper=[[0,0],[512,0],[512,341],[0,341]]
   const world=([x,y],v)=>[(x/512-.5)*3.1,1.55+(.5-y/341)*3.1/1.5,v]
   const cap=(contour,v,cutouts=[])=>{
    const points=contour.concat(...cutouts),vec=ps=>ps.map(([x,y])=>new T.Vector2(x,y))
    for(const ids of T.ShapeUtils.triangulateShape(vec(contour),cutouts.map(vec)))for(const i of ids){
     const pt=points[i]
     logo.push(...world(pt,v));uv.push(pt[0]/512,1-pt[1]/341)
    }
   }
   function lift(c,points,depth=.037){
    const ps=Array.from({length:points.length/2},(_,i)=>points.slice(i*2,i*2+2))
    holes.push(ps)
    cap(ps,-.2+depth)
    const skirt=ps.map(p=>world(p,-.2)),edge=ps.map(p=>world(p,-.2+depth))
    around(skirt,(a,b,i,j)=>{
     const t=edge[j][0]-edge[i][0]
     quad(a,b,edge[j],edge[i],'#131637','#053b50',t>.005?c:plum,c)
    })
   }
   lift(pink,[98,73,80,75,69,81,67,98,73,104,80,103,91,96,99,100,99,119,89,131,70,135,52,130,39,117,32,99,34,81,43,63,57,51,76,44,93,45,101,54],.05)
   lift(lilac,[102,121,103,57,109,46,120,44,127,50,125,80,138,81,145,91,146,121,141,128,129,128,124,122,120,131,108,130],.048)
   lift(aqua,[148,83,154,71,168,67,181,71,187,88,195,115,190,122,180,121,162,125,151,118,148,105,154,95,169,89,166,80,156,90])
   lift(SILVER,[181,67,190,60,201,64,210,59,221,62,223,71,216,77,208,75,215,116,211,122,201,122,190,78])
   lift(honey,[219,111,226,74,234,66,244,70,257,67,271,70,278,79,276,117,269,124,260,120,258,102,254,121,245,123,240,115,237,99,233,121,225,122])
   lift(pink,[282,77,289,60,312,55,321,65,320,77,310,78,304,82,318,92,324,106,319,120,301,127,281,119,281,106,287,104,303,111,298,101,281,92])
   lift(pink,[324,62,331,60,333,48,343,48,346,60,352,62,352,73,344,76,344,108,351,117,345,125,331,124,326,111,328,76,323,75])
   lift(blush,[348,96,354,79,367,69,383,73,391,88,391,110,382,122,364,125,352,118])
   lift(lime,[392,70,395,60,407,59,413,66,423,61,431,66,430,82,414,85,412,118,406,126,395,122])
   lift(honey,[421,116,434,71,448,65,455,69,465,65,475,69,483,68,488,80,487,116,481,126,467,122,464,101,458,124,448,125,445,102,436,122,428,124])
   for(const [x,y,w,h,c,style] of [[155,180,26,26,white,0],[207,180,24,23,pink,1],[256,182,22,22,aqua,2],[304,178,19,23,SILVER,2],[347,178,19,25,lilac,0],[393,180,23,24,gold,0]]){
    const pts=style===2?strip(face(x,y,0),w,h,4).map(p=>p.slice(0,2)):ring(style?20:14,t=>{
     const r=style?1-.135*(1-cos(5*t)):1
     return [x+w*r*sin(t),y-h*r*cos(t)]
    })
    lift(c,pts.flat(),.042)
   }
   cap(paper,-.2,holes)
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(logo,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   const inset=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex(charmInset),side:T.DoubleSide}))
   inset.position.copy(V(...f.at(0,0,0)))
   inset.name='Charmstorm Studio · die-cut letter tray'
   ctx.groups[GROUP].add(inset)
   // Cord follows the printed sag. Flared silver clasps bridge the drop to the raised tiles.
   const cord=[[91,131],[110,144],[126,146],[159,148],[208,149],[255,151],[304,149],[347,146],[392,147],[410,141],[425,129]]
   const rope=(dy,v)=>cord.map(([x,y])=>world([x,y+dy],v))
   band(rope(-2.9,-.199),rope(-.8,-.18),pink,blush,false)
   band(rope(-.8,-.18),rope(2.8,-.199),pink,'#830047',false)
   for(const [x,y] of cord.slice(3,9)){
    const p=face(...world([x,y+3],-.156))
    band(oval(p,.021,.052),oval(p,.009,.037,.008),STEEL,white)
   }
  }else{
   f.box(0,1.55,-.225,3.1,2.07,.04,'#18b4b2')
   f.plate('charmstorm',1500,200,charmstormLetters,0,2.1,-.19,3.0,.62)
   f.plate('studio',720,120,studioTiles,0,1.52,-.19,1.9,.32)
  }
  // Real bored beads. Radial sections carry the colour changes on the chrome and checker.
  const bead=(x,y,z,l,r,profile,n=10)=>{
   const layer=([u,s])=>ring(n,t=>[x+u*l,y+r*cos(t)*s,z+r*sin(t)*s])
   around(profile,(a,b,j)=>{
    const outer=layer(a),inner=layer(b)
    around(outer,(p,q,k,m)=>{
     const c=Array.isArray(a[2])?a[2][k%a[2].length]:a[2],d=a[3]||c
     quad(p,q,inner[m],inner[k],c,d,d,c)
    })
   })
  }
  const shell=(c,hi,lo)=>[[-1,.32,lo,hi],[-1,.74,c,hi],[-.63,1,[hi,c,lo,c,c,hi,c,lo,c,hi],c],[.63,1,hi,c],[1,.74,c,lo],[1,.32,night]]
  const chrome=[white,'#abdbed','#4b4b70',white,SILVER,'#493659',SILVER,white,'#6e6092',SILVER]
  const cordSection=[[-1,1,['#fff6eb','#ff78cf',pink,'#a0054a','#790349',pink]],[1,1,plum],[1,.3,plum],[-1,.3,plum]]
  for(const u of [-1.48,.93,1.2]){
   const p=face(u,.93,-.198)
   rim(p,.087,.087,.018,gold,plum)
   rim(face(u,.93,-.179),.057,.057,.013,plum,white)
   f.disc(u,.93,-.112,.016,.137,STEEL)
   riser(f,u,.566,u>1?.797:.904,-.05,.013,SILVER,GOLD2)
  }
  bead(-.29,.93,-.05,1.193,.038,cordSection,6)
  bead(.917,.93,-.05,.054,.041,[[-1,1,chrome],[.7,1,white],[1,.7,SILVER],[1,.1,plum],[-1,.1,night]])
  bead(-1.28,.93,-.05,.183,.144,shell('#9737d8','#eea0ff','#551783'),14)
  for(let k=0;k<62;k++){
   const t=k*2.4,x=-1.28+.115*sin(k*3.7)
   const tuft=(u,t,r)=>[x+u,.93+r*cos(t),-.05+r*sin(t)]
   tri(tuft(-.027,t-.09,.14),tuft(.022,t+.14,.139),tuft(.004,t,.16),lilac,'#79169e','#f3aeff')
  }
  bead(-.929,.93,-.05,.118,.136,[[-1,.34,chrome],[-1,.85,white],[-.83,1,chrome],[-.6,1,'#5a3862'],[-.54,1,chrome],[.72,1,white],[1,.81,chrome],[1,.34,night]])
  bead(-.596,.93,-.05,.171,.142,shell('#03dfeb','#c0fff1','#006583'),8)
  for(const x of [-1.074,-.772,-.404,.021,.46]){
   bead(x,.93,-.05,.016,.069,shell(gold,white,'#b63718'),8)
  }
  const heart=(p,r)=>{
   const outline=[[0,-1],[-.86,-.12],[-1,.41],[-.72,.82],[-.32,.88],[0,.56],[.32,.88],[.72,.82],[1,.41],[.86,-.12]]
   const contour=(s,v)=>outline.map(([x,y])=>p(x*r*s,y*r*s,v*r))
   const front=contour(.78,.59),mid=contour(1,0)
   band(contour(.75,-.52),mid,mulberry,pink)
   fan(p(0,0,-.79*r),contour(.75,-.52),pink,mulberry)
   around(mid,(a,b,i,j)=>quad(a,b,front[j],front[i],mulberry,pink,blush,i%2?white:pink))
   fan(p(0,0,.81*r),front,'#f70055',[pink,blush,'#cc0370',white,blush])
  }
  heart(face(-.192,.933,-.05),.176)
  const apple=['#72da00','#eeff78'],pear=['#cfff1a','#359000']
  bead(.245,.93,-.05,.174,.143,[[-1,.32,gold,honey],[-1,.75,apple],[-.74,.96,pear],[-.26,1,apple],[.26,1,pear],[.74,.96,apple],[1,.75,honey],[1,.32,night]],12)
  bead(1.2,.93,-.05,.136,.137,[[-1,.4,chrome],[-1,.72,gold,honey],[-.7,1,[gold,honey,'#ff7609'],honey],[.68,1,honey,gold],[1,.75,honey],[1,.4,'#591638']])
  for(let j=0;j<9;j++){
   const a=j*2.4
   star((u=0,h=0,d=0)=>[1.059-d,.93+.076*cos(a)+u,-.05+.076*sin(a)+h],.014,j%2?white:'#ff8202',4)
  }
  // Pearl worktop, edged gold, with a darker contact strip in the shadow of the board.
  const shellPink=['#ffb8b5','#f186aa','#ffded4','#ffa1ce','#f8cfef','#e8b1ff']
  for(let k=0;k<19;k++){
   const x=-1.74+k*3.48/19,X=x+3.48/19,t=shellPink[k%6],v=shellPink[(k+2)%6]
   quad([x,.561,-.17],[X,.561,-.17],[X,.561,.59],[x,.561,.59],'#63104d','#942055',t,v)
   quad([x,.561,.59],[X,.561,.59],[X,.512,.59],[x,.512,.59],t,v,'#c34f9b',peach)
   quad([x,.513,.59],[X,.513,.59],[X,.5,.59],[x,.5,.59],white,peach,gold,gold)
  }
  // Six fitted trinket hollows. Lean them into the aisle and towards the approaching guest,
  // keeping even the raised back edges lower than the chord of the bead run.
  for(let k=0;k<6;k++){
   const x=-1.285+k*.372,c=confetti[k]
   const p=(u=0,h=0,d=0)=>[x+.914*u+.295*h-.28*d,.68+.665*h+.747*d,.334+.408*u-.683*h+.61*d]
   const edge=strip(p,.176,.162,.043)
   band(edge,edge.map(([u,y,v])=>[u,.563,v]),'#b14183',plum)
   const bevel=strip((u,h)=>p(u,h,.013),.156,.145,.038)
   band(edge,bevel,mulberry,blush)
   const seat=oval(p,.142,.131,-.014,8)
   band(bevel,oval(p,.144,.132,.014,8),mulberry,plum)
   band(oval(p,.144,.132,.014,8),seat,'#973f82',night)
   fan(p(0,0,-.014),seat,mulberry,plum)
   const slot=(u,h,d)=>(a=0,b=0,v=0)=>p(u+a,h+b,d+v)
   fan(p(0,-.139,.018),oval(slot(0,-.139,.018),.033,.018,0,8),night,plum)
   if(k<2){
    // Two matching bracelet packs stand on the near end, wrapped around a padded card.
    for(let i=0;i<11;i++){
     const a=i*tau/11
     jewel(slot(.103*cos(a),.1*sin(a),.012),.032,.033,.025,confetti[(i+k)%6],plum,white,5)
    }
    if(k)heart(slot(0,0,.012),.059)
    else star(slot(0,0,.013),.067,honey)
   }else if(k===2){
    rim(slot(0,-.019,-.012),.109,.089,.038,gold,mulberry)
    rim(slot(0,-.019,.026),.092,.076,.005,plum,honey)
    const lid=(a=0,b=0,d=0)=>p(a,.105+.68*b,.093+.73*b+d)
    rim(lid,.101,.071,.01,honey,gold)
    fan(lid(0,0,.012),oval(lid,.089,.06,.011),mulberry,plum)
    star(slot(0,-.019,.034),.075,honey)
    for(const s of [-1,1])fan(p(s*.013,-.013,.048),oval(slot(s*.013,-.013,.048),.006,.009,0,5),night)
    tri(p(-.012,-.027,.05),p(0,-.034,.05),p(.013,-.026,.05),plum)
   }else if(k===3){
    for(const s of [-1,1]){
     const bolt=slot(s*.057,0,.037)
     band(oval(bolt,.021,.021),oval(bolt,.014,.014),gold,white)
     const pts=[[-.03,.076],[.033,.082],[.004,.017],[.04,.02],[-.017,-.098],[-.006,-.009],[-.044,-.013]]
     const boltEdge=(r,d)=>pts.map(([u,h])=>bolt(u*r,h*r,d))
     band(boltEdge(1,0),boltEdge(.85,.017),gold,white)
     fan(bolt(0,.003,.018),boltEdge(.85,.017),'#ff5a00',gold)
     const hook=slot(s*.057,.094,.042)
     band(oval(hook,.022,.03),oval(hook,.014,.022,.003),gold,white)
    }
   }else if(k===4){
    const handle=slot(0,.049,.024)
    band(oval(handle,.067,.069),oval(handle,.054,.056,.009),gold,honey)
    const bag=(r,d)=>strip(slot(0,-.024,d),.1*r,.07*r,.021)
    band(bag(1,.008),bag(.86,.046),gold,pink)
    fan(p(0,-.024,.048),bag(.86,.046),blush,pink)
    heart(slot(0,-.023,.055),.05)
   }else for(let i=0;i<5;i++){
    const t=i*tau/5,q=slot(.076*sin(t),.076*cos(t),0)
    rim(q,.042,.041,.024,aqua,sea,8)
    for(const s of [-1,1])fan(q(s*.012,0,.026),oval(q,.006,.006,.026,4).map(([x,y,z])=>[x+s*.011,y,z+s*.005]),night)
   }
  }
  // The spool remains functional. Its stand now carries a small chain of sample charms.
  rim(top(1.13,.562,.311),.202,.178,.014,plum,gold)
  for(const s of [-1,1]){
   riser(f,1.13+s*.09,.576,.69,.311,.011,SILVER,GOLD2)
   bead(1.13+s*.11,.722,.311,.016,.13,shell(SILVER,white,'#755783'))
  }
  bead(1.13,.722,.311,.1,.109,shell(pink,blush,mulberry))
  for(const u of [1.28,1.52])riser(f,u,.562,1.132,.18,.01,gold,GOLD2)
  f.rod(1.4,1.13,.18,.009,.263,gold)
  for(let k=0;k<5;k++){
   const p=face(1.4+.064*sin(tau*k/5),1.059+.064*cos(tau*k/5),.18)
   jewel(p,.036,.036,.028,confetti[k],mulberry)
  }
  heart(face(1.4,.923,.18),.08)
  finishBatch('Charmstorm · enamel, gel, chrome and six velvet scoops')

  // Matching charm samples on the north face of the wardrobe. Keep the pink oval itself
  // and set a shallow compact inside its edge. All additions stop before z 29.45.
  const north=(x,y,z)=>(u=0,h=0,d=0)=>[x-29.25-u,y+h,31.3-z-d]
  const lid=north(29.1,1.92,29.052)
  band(oval(lid,.297,.296),oval(lid,.268,.268,.024),pink,blush)
  band(oval(lid,.268,.268,.024),oval(lid,.256,.256,.026),gold,white)
  fan(lid(0,0,.026),oval(lid,.256,.256,.026),'#8450d5',plum)
  for(let k=0;k<12;k++)star(north(29.1+.212*sin(k*2.4),1.92+.219*cos(k*2.4),29.081),k%3?.016:.036,honey,4)
  // Low relief outfit cards leave the existing mirror borders visible between collections.
  for(let k=0;k<5;k++){
   const x=28.977+.666*k,c=[lilac,honey,pink,aqua,'#ff6b29'][k],p=north(x,1.04,29.401)
   const card=(w,h,d)=>strip((u,v)=>p(u,v,d),w,h,.061)
   const outer=card(.307,.55,0)
   fan(p(),outer,plum)
   band(outer,card(.29,.529,.008),pink,gold)
   band(card(.29,.529,.008),card(.26,.498,.009),honey,mulberry)
   for(const h of [-.468,-.094,.45])quad(p(-.26,h,.011),p(.26,h,.011),p(.26,h+.026,.011),p(-.26,h+.026,.011),gold,peach,white,honey)
   const hook=north(x,1.433,29.416)
   band(oval(hook,.046,.059),oval(hook,.034,.047,.005),gold,white)
   for(const s of [-1,1]){
    quad(p(0,.345,.012),p(s*.19,.26,.012),p(s*.17,.14,.017),p(0,.11,.02),white,c,c,mulberry)
    jewel(north(x+s*.112,.768,29.424),.083,.115,.017,k%2?lilac:pink,plum,blush,6)
   }
   for(let j=0;j<6;j++){
    const u=j-3
    quad(p(u*.039,.162,.025),p((u+1)*.039,.162,.025),p((u+1)*.071,-.025-.025*(j%2),.03),p(u*.071,-.024-.025*((j+1)%2),.03),mulberry,c,j%2?c:white,c)
   }
   star(north(x,1.203,29.438),.061,gold)
  }
  for(let i=0;i<2;i++){
   const opal=i===1,X=opal?30.41:29.36,Z=opal?29.155:29.217,S=opal?.83:1
   const dx=opal?.258:.416,dz=Math.sqrt(1-dx*dx),skin=opal?'#f7d7fc':'#73ffd0',shade=opal?'#9655c4':'#078e95'
   // Local positive u points towards the right-hand end of the compact, d towards the guest.
   // The wardrobe mirrors rise 20 cm above the cabinet. Bring the boots above their rim
   // on the two stepped bases so they remain in view from the low, west approach.
   const point=(u,h,d)=>[X-29.25+S*(dx*u-dz*d),1.85+S*h,31.3-Z+S*(dz*u+dx*d)]
   const doll=(x,y,z)=>(u=0,h=0,d=0)=>point(x+u,y+h,z+d)
   const gem=(x,y,z,w,h,d,c,lo=plum,n=8)=>jewel(doll(x,y,z),w,h,d,c,lo,white,n)
   const base=top(X-29.25,1.6,31.3-Z)
   rim(base,.226,.159,.194,mulberry,plum)
   rim(top(X-29.25,1.794,31.3-Z),.222,.154,.035,blush,pink)
   rim(top(X-29.25,1.829,31.3-Z),.21,.152,.019,gold,plum)
   fan(base(0,0,.25),oval(base,.188,.132,.25),plum,'#a74b7d')
   for(const s of [-1,1]){
    gem(s*.058,.127,0,.037,.111,.047,skin,shade)
    gem(s*.062,.049,.018,.052,.052,.078,opal?gold:'#9d1abd')
    star(doll(s*.061,.067,.082),.022,honey)
    if(opal){
     tri(point(s*.06,.303,-.046),point(s*.16,.159,-.046),point(s*.048,.108,.06),white,aqua,shade)
    }
   }
   const pleats=(y,r)=>ring(12,(t,k)=>point(r*sin(t),y-.026*(k%2),r*cos(t)))
   const hem=pleats(.197,.161),waist=pleats(.249,.073)
   band(hem,pleats(.172,.142),gold,opal?white:'#ff6704')
   around(hem,(a,b,j,k)=>quad(a,b,waist[k],waist[j],j%2?white:mulberry,opal?aqua:pink,opal?'#3777e0':pink,j%2?blush:plum))
   const shirt=(h,r)=>ring(8,t=>point(sin(t)*r,h,cos(t)*r))
   for(let j=0;j<4;j++){
    const c=opal?(j<3?aqua:gold):(j%2?night:lime)
    band(shirt(.231+j*.028,.071+j*.006),shirt(.259+j*.028,.077+j*.006),c,j%2?plum:c)
   }
   star(doll(0,.283,.092),.052,opal?gold:honey)
   // A raised forearm with stacked bangles and a matching loose star charm.
   for(const s of [-1,1]){
    const wave=(opal?-1:1)===s,hand=doll(s*(wave?.226:.156),wave?.414:.218,.069)
    gem(s*.09,.297,.004,.053,.052,.052,opal?gold:lime)
    const wrist=(d,r)=>ring(6,t=>point(s*(.092+d*(wave?.136:.065))+r*cos(t)*.65,.301+d*(wave?.114:-.084)+r*cos(t)*(wave?-.76*s:.76*s),.009+d*.06+r*sin(t)))
    band(wrist(0,.034),wrist(1,.027),shade,skin)
    jewel(hand,.034,.037,.038,skin,shade)
    if(wave){
     for(let k=0;k<4;k++)band(wrist(.37+.126*k,.045),wrist(.485+.126*k,.045),confetti[k],k%2?gold:white)
     star(doll(s*.174,.352,.098),.036,honey)
     if(opal)for(let k=-2;k<=2;k++){
      const t=k*.34-.35,c=[pink,gold,lime,aqua,lilac][k+2]
      const a=hand(),b=hand(.156*sin(t),.156*cos(t)),l=hand(.094*sin(t-.18),.094*cos(t-.18)),r=hand(.094*sin(t+.18),.094*cos(t+.18))
      tri(a,l,b,shade,c,white);tri(a,r,b,c,white,c)
     }
    }
   }
   // Cut cheeks and a broad forehead, with the eyes set on their own sculpted surface.
   const profile=[[.338,.047,.061],[.393,.139,.123],[.486,.171,.141],[.558,.136,.116],[.59,.057,.069]]
   const head=([h,w,d])=>ring(12,t=>point(w*sin(t),h,d*cos(t)))
   for(let k=1;k<profile.length;k++){
    const lo=head(profile[k-1]),hi=head(profile[k])
    around(lo,(a,b,j,l)=>quad(a,b,hi[l],hi[j],k===1?shade:skin,k===1?shade:skin,k>2&&j%3===0?white:skin,k===4?white:skin))
   }
   fan(point(0,.603,0),head(profile[4]),white,skin)
   fan(point(0,.341,0),head(profile[0]),shade)
   for(const s of [-1,1]){
    const eye=doll(.071*s,.455,.13)
    if(s<0||opal){
     const iris=opal?gold:'#89227f',height=opal?.026:.054
     jewel(eye,.047,height,.017,plum,night,night)
     gem(s*.071,.451,.147,.03,height*.73,.007,iris,night)
     gem(s*.068,.457,.153,.018,height*.49,.005,night,night,6)
     fan(eye(-.01,.012,.032),oval(eye,.011,.012,.033,4).map(([x,y,z])=>[x-.004,y+.012,z-.009]),white)
    }else{
     tri(eye(-.044,-.014,.012),eye(.006,.017,.013),eye(.052,.007,.009),night)
     tri(eye(.006,.017,.013),eye(.052,.007,.009),eye(.064,.035,.008),night)
    }
    gem(s*.102,.412,.104,.025,.011,.008,blush,pink,6)
    if(!opal){
     const tip=point(s*.228,.498,0),ear=point(s*.145,.473,.04)
     tri(ear,tip,point(s*.157,.402,.042),white,skin,shade)
     tri(ear,point(s*.207,.483,.01),point(s*.162,.429,.038),pink,white,blush)
     gem(s*.14,.552,-.038,.093,.098,.088,'#8421ce',mulberry,10)
     star(doll(s*.148,.572,.048),.043,honey)
     const root=point(s*.035,.561,.055),bend=point(s*.068,.666,.034),end=point(s*.117,.688,.023)
     quad(root,point(s*.047,.561,.06),point(s*.077,.66,.037),bend,skin,shade,white,skin)
     tri(bend,point(s*.077,.66,.037),end,white,skin,honey)
     gem(s*.117,.688,.023,.019,.019,.02,honey,gold,6)
    }
   }
   tri(point(-.035,.399,.13),point(.035,.4,.13),point(.002,.373,.119),plum,night,pink)
   if(opal){
    const crest=[[.0,.535,.014],[.088,.635,-.043],[.182,.585,-.052],[.203,.354,-.063]]
    const section=([u,h,v],k)=>ring(6,t=>point(u+.052*cos(t),h+.045*sin(t)*k,v+.054*sin(t)))
    for(let k=1;k<3;k++)band(section(crest[k-1],k-1),section(crest[k],k),k===1?skin:aqua,white)
    fan(point(...crest[3]),section(crest[2],2),shade,[skin,white,lilac,aqua])
    for(let k=-1;k<=1;k++)gem(k*.027,.536-.018*Math.abs(k),.133,.009,.011,.009,gold)
   }
  }
  finishBatch('Charmstorm · compact and dress-up charms')
 }

 // ---- #39 / #244-245 / #358 Static Bloom ear cuffs. jewelry3 seat: Products #358 is the A+ preferred version, grouped with Products #244-245 and Studio #39
 //      (all one display). Preserved: the STATIC / Bloom logo with the comet (a hot coral bead with three lime trails; no flower glyph anywhere),
 //      the hot red, white chrome, chartreuse and deep ink velvet colours, and the display: two deep purple-blue flocked ear fins on a low oval plinth,
 //      a matching pair of open spring cuffs on them, each with a smoke-violet teardrop canopy, three lime fibre-optic fins streaming to a coral bead,
 //      a silver thumbwheel and a red bolt on the strap. The old four-petal dial and navy horns are retired. Earbuds (#358 note) go to an electronics seat.
 //      Pedestal 2.2 x 1.1 m at (36.5, 25.5), facing north to the main aisle.
 {
  const f=frame(36.5,FY,25.5,NORTH)
  ped(f,2.2,1.1,'#14264d','#ff2a4a','Static Bloom')
  const PT=.56,VEL='#2a2a78',VEL2='#35358f',CHR='#dfe4ea'
  f.part('post',0,PT+.012,0,.99,.024,.47,CHR)                                     // brushed-chrome base bezel on slab
  f.part('post',0,PT+.09,0,.96,.18,.44,'#1f1f66')                                  // low oval flocked plinth
  f.part('post',0,PT+.178,0,.93,.012,.42,STEEL)                                   // subtle metallic lip rim
  f.part('post',0,PT+.185,0,.9,.012,.4,VEL)
  f.part('post',0,PT+.19,.04,.2,.01,.11,'#ff3a2a',0,0,true)                        // the red and lime caustic kiss on the velvet
  f.part('post',-.55,PT+.19,.1,.18,.01,.08,'#c8ff2a',0,0,true)
  f.part('post',.55,PT+.19,.1,.18,.01,.08,'#c8ff2a',0,0,true)
  // two flared ear fins, flocked deep purple-blue, mirror images, tips curling outward, seated in chrome collars
  for(const s of [-1,1]){
   f.part('post',s*.45,PT+.196,-.14,.18,.024,.14,STEEL)
   f.part('spire',s*.5,PT+.19+.4,-.14,.36,.8,.13,VEL,s*.3)
   f.part('spire',s*.7,PT+.19+.72,-.14,.18,.4,.11,VEL2,s*.85)
  }
  // the cuffs: mounted on tapered chrome risers + dark-ink velvet contrast bezels + 12 mm physical standoffs
  for(const s of [-1,1]){
   const cu=s*.5,ch=PT+.38,cv=.26
   riser(f,cu,PT+.185,ch-.11,cv-.096,.018,CHR,STEEL)                              // tapered chrome riser stanchion from plinth
   f.part('seed',cu,ch,cv-.098,.35,.21,.010,CHR)                                  // chrome outer bevel backing
   f.part('seed',cu,ch,cv-.090,.33,.195,.012,'#0e1033')                           // deep-ink velvet contrast bezel
   standoff(f,cu,ch,cv-.082,.012,.016,CHR)                                        // 12 mm physical shadow standoff to cuff rim
   f.part('seed',cu,ch,cv,.3,.17,.07,CHR)                                           // chrome rim
   f.part('seed',cu,ch,cv+.025,.26,.135,.056,'#4b2f84')                             // smoke-violet crystal canopy
   for(let k=-1;k<=1;k++){
    standoff(f,cu+s*.08,ch+k*.03,cv+.078,.008,.006,STEEL)                          // 8 mm micro-standoffs lifting lime fins clear of canopy
    f.part('box',cu-s*.02,ch+k*.045,cv+.092,.27,.016,.012,'#c8ff2a',-s*k*.2,0,true)   // three lime fins, fanned proud
   }
   f.part('seed',cu-s*.2,ch-.01,cv+.096,.05,.05,.04,'#ff5a3a',0,0,true)            // coral bead at the narrow tip
   f.part('post',cu+s*.1,ch+.16,cv,.045,.05,.045,'#c9ced6')                         // fluted silver thumbwheel
   f.part('box',cu+s*.4,ch,cv-.015,.3,.075,.03,CHR)                                 // spring strap
   standoff(f,cu+s*.38,ch+.035,cv,.006,.007,STEEL)                                  // 6 mm bolt standoff proud of strap
   f.part('tri',cu+s*.38,ch,cv+.012,.07,.11,.016,'#ff2a2a',-s*.4,0,true)            // red enamel bolt
   f.part('band',cu+s*.6,ch-.03,cv-.04,.13,.13,.7,CHR)                              // open padded clip
  }
  // logo badge on twin tapered chrome risers at the back: dark-navy rear housing + 10 mm corner standoffs for STATIC/Bloom plate
  for(const s of [-1,1])riser(f,s*.55,PT+.18,1.68,-.45,.022,STEEL,CHR)
  f.box(0,2.2,-.474,2.06,1.12,.016,'#141c38')                                     // clean dark-navy matte rear housing (zero red spill south)
  f.box(0,2.2,-.45,2.04,1.1,.04,'#ff2a5a',0,true)
  for(const u of [-.94,.94])for(const h of [1.74,2.66])standoff(f,u,h,-.43,.010,.014,CHR)
  f.plate('staticlogo',900,470,staticLogo,0,2.2,-.42,1.96,1.02)
 }

 // ---- #40 blinkcase (salvage-element: the soft bag and the charms only; no wordmark). Holographic puffy bag and oval acrylic charms.
 {
  const f=frame(32.4,FY,31.3,SOUTH)
  ped(f,2.2,1.1,'#1c1250','#b78cff','blinkcase')
  f.box(0,1.6,-.45,2.2,2.3,.06,'#2a1a7a')                                       // indigo backdrop
  // N05c: slim metallic bezel + 6 mm corner standoffs behind the N41 ink insert (unoccluded)
  f.box(-.1,1.75,-.419,1.32,1.955,.006,SILVER)
  for(const u of [-.72,.52])for(const h of [.82,2.68])standoff(f,u,h,-.421,.006,.009)
  f.img(blinkInsert,832/1248,-.1,1.75,-.415,1.27)                                  // N41 ink insert (wordmark top, quiet violet centre for the modelled bag and charms, lime drip low right)
  for(let i=0;i<5;i++){
   const u=-.8+i*.4
   f.box(u,.62,-.419,.385,.108,.004,SILVER)                                       // metallic outer trim
   f.box(u,.62,-.415,.37,.095,.008,'#130b34')                                     // dark-indigo velvet bezel
   standoff(f,u,.62,-.411,.010,.011)                                              // 10 mm standoff
   f.box(u,.62,-.389,.34,.07,.024,['#ff7ad0','#ffd24a','#6ae0ff','#b78cff','#8dffb0'][i],0,true)
  }
  // bag: seated cleanly on a stepped velvet & silver oval display riser cushion (no slab clipping)
  f.part('post',-.28,.568,-.05,.56,.016,.28,SILVER)
  f.part('post',-.28,.586,-.05,.52,.022,.25,'#170d3e')
  f.ball(-.28,1.04,-.05,.66,.44,.34,'#b79af2',false,'round')
  const rnd=rng(40),pastel=['#dccbff','#f7bde8','#bfe3ff','#ffd9f6','#cfc0ff']
  for(let k=0;k<17;k++){const a=rnd()*6.28,r=Math.sqrt(rnd())*.82,u=-.28+cos(a)*r*.52,h=1.04+sin(a)*r*.32;f.ball(u,h,.27-(r*r)*.07,.09+rnd()*.07,.09+rnd()*.06,.04,pastel[k%5])}
  for(let k=-8;k<=8;k++){const u=-.28+k*.07,h=1.28+.07*(1-(k/8)**2);f.box(u,h,.24,.045,.03,.05,k%2?'#d2d9df':'#8a95a1',0,false)}
  f.box(-.28,1.30,.18,1.1,.025,.04,'#6a46b8')                                    // zip opening
  f.box(.42,1.23,.27,.07,.16,.05,'#e6ebf5')                                       // slider
  f.ring(.42,1.12,.27,.05,3,'#d2d9df')
  // hero charm: planet and stars in a clear oval, hung from a tapered riser stanchion + forward cantilever arm
  f.col(.96,.56,-.1,.09,.016,SILVER);f.col(.96,.576,-.1,.075,.014,'#170d3e')
  riser(f,.96,.59,2.70,-.1,.020,SILVER,STEEL)
  f.box(.84,2.7,-.1,.26,.03,.03,'#d2d9df')
  f.box(.72,2.7,-.02,.028,.028,.18,'#d2d9df')                                    // forward cantilever arm connecting to zipper pull
  f.ball(.72,2.7,.07,.022,.022,.022,SILVER)
  f.ball(.72,1.95,-.018,.385,.585,.032,SILVER)                                   // brushed-silver outer contrast bezel
  f.ball(.72,1.95,.005,.37,.57,.045,'#f6b8ee')
  standoff(f,.72,1.95,.022,.010,.018)                                            // 10 mm internal shadow standoff
  f.ball(.72,1.95,.052,.34,.54,.065,'#eadcff')
  f.ring(.72,2.56,.06,.05,3,'#d2d9df')
  f.col(.72,2.56,.06,.008,.14,'#d2d9df')
  f.ball(.72,2.09,.112,.16,.16,.075,'#f08cd6')
  f.ring(.72,2.09,.13,.27,2,'#e6ebf5',false,1.1,.3)
  for(let k=0;k<18;k++){const a=rnd()*6.28,r=Math.sqrt(rnd());f.part('tri',.72+cos(a)*r*.2,1.55+Math.abs(sin(a))*r*.12,.11,.085,.085,.03,['#ff7ad0','#6ae0ff','#ffd24a','#b78cff','#8dffb0'][k%5],rnd()*3)}   // N36: stars pile in the lower arc
  f.box(.72,2.72,.06,.07,.1,.04,'#8a5cd8')                                         // N36 violet zipper pull
  f.ball(.72,2.64,.07,.035,.11,.025,'#c4cad4');f.ring(.72,2.6,.07,.03,2,'#c4cad4',false,0,0)   // N36 lobster clip
  // three small round charms on a wall-bracketed rail, each with a dark-indigo velvet bezel + silver rim + 10 mm standoff
  f.rod(-.28,2.16,-.2,.012,1.0,'#d2d9df')                                          // N41: rail lowered 0.14 m so it clears the wordmark band
  for(const u of [-.76,.20]){
   f.disc(u,2.16,-.31,.011,.22,SILVER)                                           // horizontal wall-mount standoff arms
   f.disc(u,2.16,-.415,.026,.008,SILVER);f.ball(u,2.16,-.2,.018,.018,.018,SILVER)
  }
  ;[[-.6,'#6ae0ff'],[-.28,'#ff7ad0'],[.04,'#ffd24a']].forEach(([u,c])=>{
   f.ring(u,2.16,-.2,.024,2.4,SILVER)
   f.col(u,1.93,-.2,.008,.23,'#d2d9df')
   f.ring(u,1.93,-.2,.022,2.2,SILVER)
   f.disc(u,1.82,-.228,.128,.006,SILVER)                                         // metallic contrast bezel
   f.disc(u,1.82,-.221,.120,.008,'#130b34')                                      // dark velvet contrast disc
   standoff(f,u,1.82,-.217,.010,.012)                                            // 10 mm physical shadow gap
   f.ball(u,1.82,-.187,.1,.1,.022,c)
   f.ball(u,1.82,-.164,.06,.06,.024,'#f0e6ff')
  })
  // atelier seat (#204-206): a small gel-phone platform after the style of #206. A round iridescent stage on the plinth with three puffy gel-covered
  // phones (pink heart, lavender bubbles, lime star), a rainbow "pop" bubble on the backdrop, a tall "joy" at the left edge and the lime gel
  // puddle at the lower right. The oval planet charm above stays #204 / Studio #40; #205 (the logo) stays reference.
  f.part('post',.5,.63,.26,.4,.1,.4,'#c6b2ff')
  f.part('post',.5,.69,.26,.37,.03,.37,'#e8f0ff')
  f.ring(.5,.68,.26,.37,3,'#9ee8ff',true,PI/2,0)
  f.ring(.5,.72,.26,.37,3,'#ffb3ec',false,PI/2,0)
  ;[[.34,'#ff9ac4',.2,'#ff5f9e'],[.5,'#b9a0ff',.0,'#9a7af0'],[.66,'#c8ff6a',-.2,'#8fd62a']].forEach(([u,c,lean,k])=>{
   riser(f,u,.705,.82,.185,.010,SILVER,'#9a7af0')                                // tapered chrome easel riser to stage top
   f.box(u,.735,.215,.105,.012,.04,SILVER,lean)                                  // chrome easel cradle lip
   f.box(u,.88,.192,.112,.312,.010,SILVER,lean)                                  // slim metallic contrast bezel
   standoff(f,u,.88,.197,.008,.010)                                              // 8 mm physical standoff
   f.box(u,.88,.222,.1,.3,.034,'#2a1a5a',lean)                                   // the phone
   f.ball(u,.88,.255,.062,.17,.03,c,false,'round',lean)                          // puffy gel cover
   f.ball(u-.02,.96,.275,.02,.02,.015,k)
   f.ball(u,.85,.275,.03,.03,.015,'#ffffff',true,'seed')                         // heart / bubble / star glint
  })
  f.ball(.9,.578,.38,.12,.02,.09,'#9be82a',false,'seed')                         // green gel puddle grounded on counter
  f.ball(.86,.594,.4,.04,.03,.03,'#c8ff6a')
  // "pop" mounted on 14 mm silver standoffs + slim bar (keeps N41 lime drip completely unoccluded); "joy" on velvet bezel + 10 mm standoffs
  for(const u of [.16,.84])standoff(f,u,1.20,-.415,.014,.011)
  f.box(.5,1.20,-.396,.70,.014,.008,SILVER)
  f.plate('pop',360,160,popWord,.5,1.2,-.382,.8,.34)
  f.box(-1.02,1.5,-.413,.33,.83,.008,SILVER)
  f.box(-1.02,1.5,-.408,.31,.81,.008,'#130b34')
  for(const h of [1.18,1.82])standoff(f,-1.02,h,-.404,.010,.010)
  f.plate('joy',160,420,joyWord,-1.02,1.5,-.392,.3,.8)
 }

 // ======================================================================================================================
 // SCENT ROW (z 25.5): the atomizer and scent line, with the velvet pouch beside the velvet case
 // ======================================================================================================================

 // ---- #43 Chrome Fang (keep): round chrome flask, three-window cap, blue sprayer, chrome fang lettering.
 {
  const f=frame(27.9,FY,25.5,SOUTH)
  ped(f,1.8,1.2,'#2b1646','#ff3fa8','Chrome Fang')
  f.disc(0,.55,0,.42,.05,'#d2d9df')
  f.disc(0,1.14,-.02,.62,.26,'#6f78c8')                                          // glass rim
  f.disc(0,1.14,.08,.56,.2,'#e1e8f4')                                            // chrome face
  f.disc(0,.88,-.2,.5,.04,'#ff3fa8',true)                                        // pink glow under the glass
  f.plate('chromefang',700,330,chromeFang,0,1.12,.19,1.06,.5)
  f.col(0,1.72,0,.2,.12,'#d2d9df')
  f.col(0,1.82,0,.32,.34,'#d2d9df')                                              // cap collar
  for(let k=0;k<2;k++)for(const s of [-1,1])f.box(s*.34,1.99,0,.05,.3,.2,k?'#8a95a1':'#aab4c2')   // fluted side bands
  for(const [u,c,l] of [[-.16,'#0b0b2a',false],[0,'#2438ff',true],[.16,'#0b0b2a',false]])f.part('tri',u,1.88,.33,.14,.16,.03,c,0,0,l)
  f.col(0,2.16,0,.19,.24,'#2a3de0')
  f.ball(0,2.3,.17,.035,.035,.03,'#0b0b12')
 }

 // ---- #44 / #198-200 Bad Apple (atelier seat: no longer a perfume). Steven asked for a product other than perfume, so the line is now
 //      dark-pop accessories: a bitten "gloombulb" hero fruit, pendant necklaces, hair clips and striped arm warmers. The fruit is an invented
 //      three-lobed gloombulb in purple (lower lobes) and green (upper lobes) with the bite, the plaster and a lime drip kept from #198;
 //      the alien girl in the arch is a PLACEHOLDER panel until the GPT Image face rework (#198) arrives. #199 and #200 stay reference.
 //      Corner of the frontage, centre (36.5, 24.2), 2.0 x 1.0 m, facing south.
 {
  const f=frame(36.5,FY,24.2,SOUTH)
  ped(f,2.0,1.0,'#1c1226','#c8ff2a','Bad Apple')
  // N05c opt-in boundary screen along north back edge (z 24.65): dark-plum matte + brass exterior shields bright jewelry court & Static Bloom seam
  f.box(0,1.52,-.45,1.96,1.92,.036,PLUM_BACK)
  f.box(0,1.52,-.43,1.88,1.84,.008,PLUM_DEEP)
  f.box(0,1.52,-.471,1.76,1.72,.008,'#1b0e26')
  for(const h of [.64,2.40])f.box(0,h,-.473,1.82,.016,.008,GOLD2)
  for(const u of [-.90,.90])f.box(u,1.52,-.473,.016,1.78,.008,GOLD2)
  const PU='#8a2fd0',PU2='#6e22b0',GR='#8ad82a',GR2='#6cb81e',FU=-.55,FH=1.06
  f.ball(FU,FH-.1,0,.3,.26,.26,PU);f.ball(FU-.2,FH-.12,.02,.22,.24,.22,PU2);f.ball(FU+.2,FH-.12,.02,.22,.24,.22,PU2)      // lower lobes, purple
  f.ball(FU,FH+.16,0,.28,.2,.24,GR);f.ball(FU-.17,FH+.14,.02,.2,.19,.2,GR2);f.ball(FU+.17,FH+.14,.02,.2,.19,.2,GR2)         // upper lobes, green
  f.ball(FU-.1,FH+.22,.2,.07,.09,.03,'#e9ffb0')                                      // gloss
  f.ball(FU+.3,FH+.02,.1,.12,.17,.13,'#25102f')                                       // the bite: a dark scalloped cavity
  for(const [du,dh] of [[.2,.19],[.3,.2],[.4,.14],[.43,.04],[.41,-.07],[.33,-.14]])f.ball(FU+du,FH+dh-.02,.14,.04,.04,.04,'#f3e9d2')   // tooth marks
  f.box(FU-.18,FH-.12,.24,.16,.05,.02,'#f2c49a',.6);f.box(FU-.18,FH-.12,.245,.16,.05,.02,'#f2c49a',-.6)   // plaster
  f.ball(FU+.38,FH-.26,.1,.03,.07,.03,'#b6ff3a',true)                                // lime drip
  f.col(FU,FH+.32,0,.014,.2,'#d9a63a');f.ball(FU+.14,FH+.54,0,.14,.04,.08,'#9be82a',false,'seed',.5)   // stem and leaf
  f.ring(FU,FH+.04,.04,.46,2.2,'#c8ff2a',true,1.24,.22)                              // lime orbit contained strictly within alcove & clear of north screen
  f.box(FU,.72,.292,.62,.31,.008,PLUM_DEEP);f.box(FU,.57,.294,.62,.01,.01,GOLD2)     // opaque backing behind double-sided name plate
  f.plate('badapple',420,230,nameWord('Bad Apple','#ffffff'),FU,.72,.3,.6,.3)
  // arch panel: PLACEHOLDER for the alien girl (a crystal-shard head and two glowing slit eyes), cream frame, dark glass
  const AU=.12
  f.box(AU,1.3,-.1,.76,1.5,.05,'#f3e9d2');f.part('half',AU,2.05,-.1,.76,.4,.05,'#f3e9d2')
  f.box(AU,1.3,-.07,.66,1.48,.03,'#1a1020');f.part('half',AU,2.04,-.07,.66,.34,.03,'#1a1020')
  if(PREV_F4)f.imgA(badAppleArch,186/512,AU,1.47,-.04,.66)               // F4 r1 print: plum cap 0.14 m, 1.68 m portrait, arch-masked (0.66 x 1.82 m)
  else{
    f.ball(AU,1.58,-.03,.2,.24,.05,'#b98a4a',false,'stone');f.ball(AU-.1,1.74,-.03,.1,.14,.04,'#8a6a34',false,'stone');f.ball(AU+.1,1.74,-.03,.1,.14,.04,'#8a6a34',false,'stone')
    for(const s of [-1,1])f.ball(AU+s*.07,1.56,.01,.03,.012,.01,'#ffd21a',true)
    f.box(AU,1.22,-.02,.5,.4,.03,'#3a2a44');f.box(AU-.16,1.22,0,.1,.38,.02,'#7a3a5a');f.box(AU+.0,1.22,0,.1,.38,.02,'#2a1a30');f.box(AU+.16,1.22,0,.1,.38,.02,'#7a3a5a')   // striped top
    f.label('(face pending)',AU,.78,-.04,.6,.14,'#1a1020','#ffd98a')
  }
  // pendant stand: three bitten-fruit pendants on chains
  f.col(.84,.5,-.05,.016,1.5,'#d9a63a');f.box(.8,1.98,-.05,.36,.03,.03,'#d9a63a')
  for(const [u,L] of [[.68,.62],[.8,.8],[.92,.62]]){
   f.box(u,1.98-L/2,-.05,.006,L,.006,'#d2d9df')
   f.ball(u,1.98-L-.04,-.05,.045,.05,.03,PU);f.ball(u,1.98-L+.01,-.05,.035,.025,.025,GR)
  }
  // on the plinth: hair clips grounded on a velvet display tray + striped arm warmers
  f.box(.34,.565,.32,.46,.01,.16,GOLD2);f.box(.34,.575,.32,.44,.014,.14,PLUM_DEEP)
  for(const [u,c] of [[.2,'#c8ff2a'],[.34,'#8a2fd0'],[.48,'#ff3fa8']]){f.col(u,.582,.32,.01,.012,STEEL);f.box(u,.604,.32,.11,.022,.04,'#d2d9df',.3);f.ball(u,.622,.34,.03,.03,.02,c,true)}
  for(let k=0;k<6;k++)f.rod(.56+k*.045,.6,.3,.04,.045,k%2?'#16101e':'#b85a8a')
  for(let k=0;k<6;k++)f.rod(.56+k*.045,.6,.18,.04,.045,k%2?'#16101e':'#b85a8a')
 }

 // ---- #123 Odd Orchid (keep the two characters; #124 logo and #125 scene stay reference only; name and logo are pending a GPT Image rethink).
 //      Two original alien friends in knits on one plinth between Bad Apple and Velvet Chainsaw: a tall teal one in a pink and lime stripe
 //      jumper with long braids and looped antennae, and a lilac one in a blue collared jumper with a heart cut-out and a faceted bubble helm.
 {
  const f=frame(30.0,FY,25.5,SOUTH)
  ped(f,1.8,1.2,'#5a2a5e','#ffd21a','Knitwear duo')
  const H=.56
  // teal friend
  {
   const u=-.42,skin='#7cc8b3'
   for(const s of [-1,1]){f.col(u+s*.09,H,0,.05,.56,'#3a3a52');f.box(u+s*.09,H+.03,.05,.1,.06,.16,'#2a2a3c')}
   f.box(u,H+.8,0,.5,.52,.26,'#f2a6b8')
   for(let k=0;k<4;k++)f.box(u,H+.62+k*.17,.002,.5,.085,.265,'#a6cf6a')
   for(const s of [-1,1]){f.box(u+s*.31,H+.78,0,.12,.48,.14,s>0?'#f2a6b8':'#a6cf6a',s*.08);f.ball(u+s*.34,H+.52,.02,.06,.07,.06,skin)}
   f.col(u,H+1.04,0,.06,.2,'#5fb9a6')
   f.ball(u,H+1.38,0,.18,.23,.17,skin)                                         // head
   for(const s of [-1,1]){f.ball(u+s*.075,H+1.38,.15,.04,.055,.02,'#16303a');f.ball(u+s*.07,H+1.4,.17,.012,.012,.01,'#ffffff')}
   f.box(u,H+1.27,.16,.06,.012,.01,'#d98a96')
   for(const s of [-1,1]){
    f.ring(u+s*.12,H+1.7,0,.1,2,'#bfeee0',true)                                // looped antenna
    f.part('tri',u+s*.12,H+1.52,.0,.045,.075,.02,'#dff1ff',PI,0,true)
    f.col(u+s*.2,H+.35,-.02,.012,1.1,'#b7c87a');f.ball(u+s*.2,H+.32,-.02,.03,.05,.03,'#b7c87a')   // braid and tassel
   }
  }
  // lilac friend
  {
   const u=.45,skin='#d8b6e6'
   for(const s of [-1,1]){f.col(u+s*.09,H,0,.05,.56,'#e7e0f2');f.box(u+s*.09,H+.03,.05,.1,.06,.16,'#cfc6e0')}
   f.box(u,H+.8,0,.5,.52,.26,'#2c4fb8')
   f.part('tri',u,H+1.03,.14,.34,.16,.03,'#3f66d4',PI)                          // collar
   f.ball(u-.045,H+.74,.135,.05,.05,.02,'#f3e2b0');f.ball(u+.045,H+.74,.135,.05,.05,.02,'#f3e2b0');f.part('tri',u,H+.66,.135,.13,.09,.02,'#f3e2b0',PI)   // heart cut-out
   for(let k=0;k<5;k++)for(const s of [-1,1])f.box(u+s*(.12+k*.025),H+.98-k*.05,.14,.012,.06,.01,'#e6ebf5')   // bead fringe
   for(const s of [-1,1]){f.box(u+s*.31,H+.78,0,.12,.48,.14,'#2c4fb8',s*.08);f.ball(u+s*.34,H+.52,.02,.06,.07,.06,skin)}
   f.col(u,H+1.04,0,.06,.2,skin)
   f.ball(u,H+1.38,0,.17,.22,.16,skin)
   for(const s of [-1,1]){f.ball(u+s*.07,H+1.38,.14,.04,.055,.02,'#2a2440');f.ball(u+s*.065,H+1.4,.16,.012,.012,.01,'#ffffff')}
   f.box(u,H+1.27,.15,.06,.012,.01,'#d98a96')
   for(let k=0;k<12;k++){const a=k*PI/6;f.ball(u+cos(a)*.3,H+1.38+sin(a)*.3,.02,.09,.09,.08,'#c58be0',false,'stone')}   // faceted bubble helm
  }
 }

 // ---- #48 Velvet Chainsaw (keep): black velvet case with a fuzzy pink lid and a drawer of three scent minis, heart pull.
 {
  const f=frame(32.2,FY,25.5,SOUTH)
  ped(f,2.0,1.2,'#17101a','#ff2f8a','Velvet Chainsaw')
  f.box(0,.65,0,1.85,.3,.9,'#120c14')
  f.box(0,.81,0,1.68,.02,.72,'#7a1038')                                          // maroon velvet tray
  f.box(0,1.6,-.42,1.85,1.6,.12,'#120c14',0)                                     // lid, standing open
  f.plate('chainsaw',1100,620,chainsaw,0,1.85,-.35,1.75,.96)                     // full Chainsaw interior graphic facing south inside opt-in scent row
  // N05c: quiet dark-plum matte rear lid exterior + subtle brass hinge & inlay trim facing north (z ~ 25.99) toward bright Jewelry Court
  f.box(0,1.6,-.484,1.78,1.52,.012,PLUM_BACK)                                    // dark-plum matte rear lid panel
  f.box(0,1.6,-.491,1.56,1.30,.008,'#1b0e26')                                    // recessed matte inner field
  for(const h of [.94,2.26])f.box(0,h,-.493,1.60,.014,.006,GOLD2)                // subtle horizontal brass inlay trim
  for(const u of [-.79,.79])f.box(u,1.6,-.493,.014,1.34,.006,GOLD2)              // subtle vertical brass inlay trim
  for(const u of [-.79,.79])for(const h of [.94,2.26])f.disc(u,h,-.496,.012,.006,GOLD)
  f.box(0,.67,-.456,1.78,.22,.012,PLUM_BACK)                                     // matching dark-plum rear case fascia
  for(const u of [-.66,0,.66]){                                                  // three architectural brass butt hinges along rear seam
   f.rod(u,.80,-.490,.014,.11,GOLD)                                              // hinge knuckle barrel
   f.box(u,.86,-.488,.085,.10,.012,GOLD2)                                        // upper lid hinge leaf
   f.box(u,.73,-.462,.085,.12,.038,GOLD2)                                        // lower case hinge leaf
  }
  for(let k=-8;k<=8;k++)f.part('tri',k*.108,.84,-.35,.07,.07,.02,'#ff3f99',0,0)  // pink zigzag trim
  f.rod(0,1.14,-.2,.018,1.8,'#d9a63a')                                           // gold rail
  for(const s of [-1,1])f.ball(s*.9,1.14,-.2,.05,.05,.05,'#d9a63a')
  // pink round bottle with a black bow
  f.ball(-.6,1.0,.05,.2,.2,.15,'#f49abd');f.col(-.6,1.17,.05,.05,.07,'#d9a63a');f.ball(-.6,1.3,.05,.09,.09,.09,'#f8c0d4',false,'round')
  f.part('tri',-.7,1.2,.2,.1,.08,.02,'#111',PI/2);f.part('tri',-.5,1.2,.2,.1,.08,.02,'#111',-PI/2);f.box(-.6,1.2,.2,.04,.04,.03,'#111')
  // red faceted bottle with a gold star
  f.box(0,1.03,.05,.34,.44,.2,'#c71236');f.ball(0,1.32,.05,.14,.1,.12,'#e0304e',false,'stone');f.col(0,1.25,.05,.06,.05,'#d9a63a')
  f.part('tri',0,1.38,.14,.06,.06,.02,'#ffd21a',0,0,true)
  // purple swirl bottle with a pink drop
  f.ball(.6,1.02,.05,.18,.24,.14,'#7b3fd0');f.part('spire',.6,1.37,.05,.09,.2,.09,'#a070ee');f.col(.6,1.24,.05,.05,.05,'#d9a63a')
  f.box(.6,1.0,.2,.012,.1,.012,'#d9a63a',.3);f.ball(.6,.9,.2,.04,.06,.03,'#ff8ab4')
  // gold heart pull on a short chain
  f.ring(0,.72,.5,.05,3,'#d9a63a')
  f.ball(0,.6,.6,.02,.04,.02,'#d9a63a');f.ball(0,.54,.6,.02,.04,.02,'#d9a63a')
  f.ball(-.045,.42,.62,.075,.075,.04,'#f2b53a');f.ball(.045,.42,.62,.075,.075,.04,'#f2b53a');f.part('tri',0,.28,.62,.18,.14,.05,'#f2b53a',PI)
 }

 // ---- #41 Velvet Comet (keep): quilted royal-blue oval pouch, gold zip, pink cord with a rose-glass bead and a comet wing, tag.
 {
  const f=frame(34.4,FY,25.5,SOUTH)
  ped(f,1.8,1.2,'#4a0f33','#ff5a8a','Velvet Comet')
  f.box(0,1.12,-.45,1.8,1.24,.08,'#5b1040')                                      // plum velvet drape (cut from 1.6 to 1.24 m tall so the back of the sign reads from the north aisle)
  f.plate('comet',900,360,comet,0,2.22,-.38,1.7,.68,true)                 // two-faced: the drape is open air behind it, A1's main aisle looks at the back
  f.ball(0,1.16,0,.66,.46,.2,'#1c2896',false,'seed',.2)
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
   const u=i*.17+(j%2?.085:0),h=1.14+j*.15
   if((u/.6)**2+((h-1.16)/.42)**2<.82)f.box(u,h,.2,.11,.11,.025,'#2a38b8',PI/4)
  }
  for(let k=0;k<12;k++){const a=PI*(.18+k*.065);f.box(cos(a)*.5-.04,1.16+sin(a)*.4,.2,.06,.03,.04,'#e2b13b',a-PI/2)}   // gold zip
  f.box(-.16,1.52,.22,.04,.12,.04,'#e2b13b');f.ring(-.16,1.4,.22,.04,3,'#e2b13b')
  f.box(-.1,1.08,.22,.74,.035,.035,'#e85a92',-.18)                               // pink cord
  f.box(-.46,1.12,.2,.28,.07,.03,'#8a1030',-.18);f.part('tri',-.48,1.1,.22,.05,.05,.02,'#ffd21a',0,0,true)
  f.ball(.2,1.05,.24,.1,.1,.1,'#f4a0b8')
  f.part('tri',.4,1.06,.23,.2,.22,.03,'#f0a8c8',-PI/2+.3)
  f.box(.78,.84,.15,.2,.28,.02,'#f2dcb0',-.12);f.box(.78,.84,.16,.09,.012,.02,'#e85a92',-.12,false)
  f.box(.72,1.05,.15,.008,.35,.008,'#e2b13b',.2)
 }

 // ---- #79 Bohemian Blends iridescent serif (salvage-element: the lettering only; the product stays open).
 //      Framed strictly within the opt-in scent bay width (x 30.96..35.04) over the knit-rail island: full iridescent
 //      lettering faces south into the opt-in scent row; north exterior uses quiet dark-plum matte + brass trim (zero Jewelry Court spill).
 {
  const f=frame(33,FY,29,SOUTH)
  // Raised from 3.7 to 4.25 m (fixpass): from the scent-row frontage the Velvet Chainsaw lid and sign stood in front of it and buried the lettering.
  for(const s of [-1,1]){
   riser(f,s*2.04,1.6,4.88,0,.032,GOLD,GOLD2)                                     // tapered brass portal posts aligned to sign edges (west of Jewelry Court)
   f.ball(s*2.04,4.91,0,.042,.042,.042,GOLD)
  }
  for(const h of [3.64,4.86])f.box(0,h,0,4.14,.036,.12,GOLD2)                    // horizontal brass header & sill bars tying sign to posts
  f.box(0,4.25,0,4.0,1.2,.1,'#14061a')                                           // single solid sign housing
  for(const u of [-1.88,1.88])for(const h of [3.76,4.74])standoff(f,u,h,.05,.012,.014,GOLD)
  f.plate('bohemian',1200,380,bohemian,0,4.25,.064,3.92,1.12)                    // south face: full Bohemian Blends lettering inside scent row
  // north exterior: quiet dark-plum matte panel + slim brushed-brass inlay trim facing bright Jewelry Court
  f.box(0,4.25,-.056,3.88,1.08,.012,PLUM_BACK)
  f.box(0,4.25,-.062,3.68,.88,.006,'#1b0e26')
  for(const h of [3.81,4.69])f.box(0,h,-.064,3.72,.014,.006,GOLD2)
  for(const u of [-1.84,1.84])f.box(u,4.25,-.064,.014,.92,.006,GOLD2)
 }

 // ---- #207 Bohemian Blends tag (atelier seat): the printed hang tag grouped with the #79 lettering plate. An orange-to-magenta tag with the purple and gold
 //      spiral, brass eyelet and two cords, hung under the plate on its centre line at (33, 29), facing south into the opt-in scent row with a quiet
 //      dark-plum matte & brass north backing toward the bright Jewelry Court. #208 is retired.
 {
  const f=frame(33,FY,29,SOUTH)
  f.box(0,2.4,0,.82,1.12,.036,PLUM_BACK)                                         // solid dark-plum matte tag core
  for(const s of [-1,1])f.box(s*.36,2.9,0,.12,.12,.042,'#14061a',s*.78)          // mitered top corners
  // south face: clean non-overlapping magenta-to-amber bands + 10 mm standoff spiral inside opt-in scent row
  f.box(0,2.125,.022,.78,.55,.008,'#e8307a')
  f.box(0,2.525,.022,.78,.25,.008,'#ff6a1a')
  f.box(0,2.80,.022,.78,.30,.008,'#ff8a1a')
  for(const s of [-1,1])f.box(s*.36,2.9,.025,.12,.12,.01,'#14061a',s*.78)
  standoff(f,0,2.34,.026,.010,.014,GOLD)
  f.plate('bohspiral',360,360,bohemianSpiral,0,2.34,.038,.56,.56)
  f.ring(0,2.88,.032,.05,2,GOLD)
  // north face: quiet dark-plum matte + hairline brass border facing bright Jewelry Court (zero bright orange/magenta spill)
  f.box(0,2.4,-.021,.74,1.02,.008,'#1b0e26')
  for(const h of [1.89,2.91])f.box(0,h,-.025,.76,.012,.006,GOLD2)
  for(const u of [-.37,.37])f.box(u,2.4,-.025,.012,1.04,.006,GOLD2)
  for(const s of [-1,1])f.box(s*.05,3.27,0,.012,.74,.012,GOLD,s*.04)             // twin brass cords up to #79 bottom header bar
 }

 // ---- #201-203 Basement UFO saucer jacket (atelier seat). Placement-schedule says Dress Circle knit rail (A1/I), so the hero form stands against the
 //      west end of the knit-rail island, facing south, centre (27.95, 29.0), plinth R 0.55 (x 27.4..28.5). It is a sell-through jacket on a form in the
 //      Sip alien's species: slim teal gel body, long neck, a small bulb head with five magenta eyes, a purple metal cropped jacket with a high
 //      lime-lined collar, dotted mesh sleeves, an embroidered saucer patch and the little grey pilot under its dome. Lettering after #203.
 {
  const f=frame(27.95,FY,29.0,SOUTH)
  const TEAL='#6fd8cf',TEAL2='#8ee8df',JK='#4b1fa8',JK2='#7a3de0',LIME='#c8ff2a'
  f.part('post',0,.11,0,.55,.22,.55,'#1a0f33')
  f.part('post',0,.23,0,.5,.03,.5,'#2a1550')
  f.ring(0,.05,0,.56,2,LIME,true,PI/2,0)
  f.rod(0,.92,-.34,.02,1.3,'#d2d9df');for(const s of [-1,1])f.col(s*.62,.22,-.34,.02,.7,'#d2d9df')     // chrome rail behind
  f.ball(0,.52,0,.24,.52,.24,TEAL,false,'flute')                                  // N35: gel body tapers up from a flared base to the hem
  f.ball(0,.3,0,.34,.08,.34,TEAL2)
  f.col(0,1.45,0,.05,.5,TEAL)                                                      // long neck
  f.ball(0,2.08,0,.13,.14,.13,TEAL2)                                               // bulb head (N35: wider, open spout on top)
  f.col(0,2.2,0,.03,.1,TEAL);f.col(0,2.28,0,.018,.03,'#0a0a12')
  for(let k=0;k<5;k++){const t=(k-2)*.4;f.ball(sin(t)*.125,2.12+.012*Math.abs(k-2),cos(t)*.125,.04,.04,.04,'#e63fb0')}   // five pink bead eyes in a ring
  f.ball(0,1.25,0,.31,.27,.2,JK,false,'round')                                      // cropped jacket body
  f.ball(-.04,1.3,.06,.24,.18,.16,JK2,false,'round')                                // metallic sheen
  f.part('post',0,1.0,0,.28,.06,.2,'#2a1070')                                       // elastic hem
  for(const s of [-1,1]){f.box(s*.17,1.58,-.1,.17,.3,.04,'#3a168a',s*.35);f.box(s*.17,1.58,-.07,.12,.26,.02,LIME,s*.35)}   // high collar, lime lining
  f.ball(-.4,1.1,0,.1,.26,.1,JK,false,'round',.3);f.ball(-.47,.88,.01,.11,.06,.1,LIME)      // resting sleeve and lime cuff
  f.ball(-.43,.74,.01,.05,.1,.05,TEAL)                                              // teal hand on the rail
  f.ball(.4,1.1,0,.1,.26,.1,JK,false,'round',-.3);f.ball(.47,.88,.01,.11,.06,.1,JK2)       // N35: both arms hang, purple cuff on the right
  f.ball(.43,.72,.01,.05,.1,.05,TEAL);for(const k of [-1,0,1])f.part('spire',.43+k*.025,.58,.01,.012,.1,.012,TEAL,k*.2,PI)   // long tapered fingers
  for(let k=0;k<4;k++)f.ball(.38+(k%2)*.03,1.04+Math.floor(k/2)*.1,.095,.01,.01,.01,'#0a0a12')   // right-sleeve mesh dots
  for(let k=0;k<8;k++)f.ball(-.4+(k%4)*.02,1.04+Math.floor(k/4)*.1+(k%4)*.05,.095,.01,.01,.01,'#0a0a12')   // dotted mesh
  // saucer patch: silver disc with three lime windows, lilac dome with the little grey pilot, and the purple star above
  f.ball(0,1.2,.17,.2,.05,.03,'#aab2bd');f.ball(0,1.19,.19,.2,.03,.01,'#d2d9df')
  for(const u of [-.1,0,.1])f.ball(u,1.18,.2,.035,.014,.012,LIME,true)
  f.ball(0,1.22,.17,.1,.1,.06,'#c9b8ff',false,'dome')
  f.ball(0,1.255,.185,.026,.03,.02,'#b8bfcb');f.ball(-.01,1.26,.205,.006,.008,.004,'#0a0a12');f.ball(.01,1.26,.205,.006,.008,.004,'#0a0a12')   // little grey pilot
  f.part('tri',.0,1.46,.2,.1,.1,.02,'#b05cff',0,0,true);f.part('tri',.0,1.42,.2,.1,.1,.02,'#b05cff',PI,0,true)   // star
  f.col(.45,.22,-.34,.016,2.62,'#d2d9df')                                          // sign post
  f.plate('basementufo',560,300,basementUfo,.1,2.72,-.28,1.5,.8)
  f.img(basementLockup,512/269,.1,2.72,-.272,1.5)   // N34 lockup printed over the old plate (neon study, 1.5 x 0.79 m)
 }

 // ======================================================================================================================
 // GOO SLUICE: Mondomold feature island (#62), now in the west outfall room of the Sluice (art-goo2 moved it)
 GROUP='curio0';ctx.group(GROUP)
 // ======================================================================================================================
 // The live casting demonstration fits OVER the existing Nightsilk sump and last stretch of trough.
 // Keep the original crest, drop and chrome spiral in art-goo. u goes south along the trough,
 // v west toward the spectator. The crossing plate begins at u=2.25, the wet well ends at v=±.65.
 {
  const base=frame(-31.07,0,34.3,PI), tau=PI*2, rand=rng(6207)
  const ink=0x100b23,black=0x09061a,petrol=0x15345b,grape=0x4d3467,slate=0x556181,
    teal=0x118991,mint=0x61ffeb,blue=0x007cff,ice=0xd2fbff,silver=0x9bb2d1,cream=0xffe5a5,
    orange=0xff7b20,honey=0xffc724,peach=0xffb064,coral=0xed405b,pink=0xff1688,
    lime=0xd7ff1b,violet=0x6937c2,lilac=0xb673ff,white=0xfffdf7
  // All opaque facets share a single material. Subtle variation around the cross section
  // and a separate tint per ring give each cast a highlight, a lit edge and a deep underside.
  const solid={pos:[],rgb:[]},glass={pos:[],rgb:[]},colours=new Map()
  let batch=solid
  const vert=(p,c,k=1)=>{
   if(!colours.has(c))colours.set(c,new T.Color(c))
   const t=colours.get(c)
   batch.pos.push(...p);batch.rgb.push(t.r*k,t.g*k,t.b*k)
  }
  const tri=(a,b,c,A,B=A,C=A,k=1)=>{vert(a,A,k);vert(b,B,k);vert(c,C,k)}
  const quad=(a,b,c,d,A,B=A,C=B,D=A,k=1)=>{tri(a,b,c,A,B,C,k);tri(c,d,a,C,D,A,k)}
  const loop=(n,pt)=>Array.from({length:n},(_,i)=>pt(i*tau/n,i))
  const disc=(p,r,c)=>r.forEach((a,i)=>tri(p,a,r[(i+1)%r.length],c))
  const band=(r,s,A,B=A,facets=false)=>r.forEach((a,i)=>{
   const j=(i+1)%r.length,k=facets ? .71+.22*cos((i+.5)*tau/r.length-1.7)+.07*sin(i*4) : 1
   quad(a,r[j],s[j],s[i],A,A,B,B,k)
  })
  const eyePlane=(x,y,z,a=0,b=0)=>(u,h,d=0)=>{
   const l=h*sin(b)+d*cos(b)
   return [x+u*cos(a)+l*sin(a),y+h*cos(b)-d*sin(b),z-u*sin(a)+l*cos(a)]
  }
  const table=(x,y,z)=>(u,h,d=0)=>[x+u,y+d,z-h]
  const oval=(f,w,h,z=0,n=12)=>loop(n,t=>f(w*cos(t),h*sin(t),z))
  const rect=(f,w,h,z,r)=>[[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]].map(([u,v])=>f(u,v,z))
  const panel=(f,w,h,z,r,C,K,C2=C)=>{
   const a=rect(f,w,h,0,r),b=rect(f,w,h,z-.006,r),d=rect(f,w-.006,h-.006,z,r)
   band(a,b,K,C,true);band(b,d,C2);disc(f(0,0,z),d,C)
  }
  const lathe=(f,rings,n=12,cover=true)=>{
   let a
   for(const [z,r,h,c] of rings){
    const b=oval(f,r,h,z,n)
    if(a)band(a.pts,b,a.c,c,true)
    else if(cover)disc(f(0,0,z),b,c)
    a={pts:b,c}
   }
   if(cover)disc(f(0,0,rings.at(-1)[0]),a.pts,a.c)
  }
  const egg=(p,x,y,z,C,H=C,K=C,n=8)=>{
   if(n<=5){
    const f=table(...p),rim=oval(f,x,z,0,n)
    for(let i=0;i<n;i++){
     const a=rim[i],b=rim[(i+1)%n]
     tri(f(0,0,y),a,b,H,C,C);tri(f(0,0,-y),a,b,K,C,C)
    }
    return
   }
   const f=table(...p),a=oval(f,x*.83,z*.83,-y*.55,n),b=oval(f,x,z,y*.09,n),d=oval(f,x*.69,z*.69,y*.76,n)
   disc(f(0,0,-y),a,K);band(a,b,K,C,true);band(b,d,C,H,true);disc(f(0,0,y),d,H)
  }
  // Parallel-transported polygon sections for tapered fingers, flexible pipes, curls and resin.
  const sweep=(pts,n=7,twist=0,paint=null)=>{
   const path=pts.map(p=>new T.Vector3(...p.slice(0,3)))
   let prev,axis
   path.forEach((p,i)=>{
    const dir=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize()
    axis??=Math.abs(dir.z)>.85?new T.Vector3(1,0,0):new T.Vector3(0,0,1)
    axis.addScaledVector(dir,-axis.dot(dir)).normalize()
    const cross=new T.Vector3().crossVectors(dir,axis),r=pts[i][3],C=pts[i][4]
    const next=loop(n,t=>p.clone().addScaledVector(axis,r*cos(t+i*twist)).addScaledVector(cross,r*sin(t+i*twist)).toArray())
    if(!prev||i===path.length-1)disc(p.toArray(),next,C)
    if(prev){
     if(paint)prev.forEach((a,k)=>{
      const j=(k+1)%n,[A,B]=paint(k,i)
      quad(a,prev[j],next[j],next[k],A,B,B,A)
     })
     else band(prev,next,pts[i-1][4],C,true)
    }
    prev=next
   })
  }
  const rod=(a,b,r,C,H=C,r2=r,n=6)=>sweep([[...a,r,C],[...b,r2,H]],n)
  const coil=(f,r,w,C,z=0,turns=1.48)=>{
   sweep(Array.from({length:19},(_,i)=>{
    const t=i/18,a=turns*t*tau-PI/2,R=r*(1-.87*t)
    return [...f(R*cos(a),R*sin(a),z+t*w*.6),i===18?w*.78:w,C]
   }),5)
  }
  const candy=[[pink,0xffafcc],[lime,0xffffa8],[blue,mint]]
  const resin=(pts,twist=.55)=>sweep(pts,9,twist,k=>{
   const [A,B]=candy[Math.floor(k/3)]
   return k%3===0?[B,A]:k%3===1?[A,A]:[A,B]
  })

  // Faceted iron jacket on the twelve existing faces, with the name on the face nearest the bend.
  // The chrome inlay at radius .80 and every part of the standing wave remain exposed.
  const top=table(0,0,0), bezel=1.7*cos(PI/12)
  for(let i=0;i<12;i++){
   const a=(i+.5)*PI/6,side=eyePlane((bezel+.003)*sin(a),.204,(bezel+.003)*cos(a),a)
   const deck=(u,v,y)=>side(u,y-.204,v-bezel-.003)
   const light=[0x726079,0x90496c,0x433357,0x33596c][i%4]
   quad(side(-.423,-.18),side(.423,-.18),side(.423,.176),side(-.423,.176),ink,ink,light,grape)
   for(const h of [-.14,.15])quad(side(-.417,h,.003),side(.417,h,.003),side(.417,h+.024,.003),side(-.417,h+.024,.003),black,black,light,slate)
   const outer=bezel+.003
   quad(deck(-.423,outer,.381),deck(.423,outer,.381),deck(.268,1,.382),deck(-.268,1,.382),light,petrol,ink,grape)
   for(const s of [-1,1]){
    const q=side(s*.338,.099,.001)
    egg(q,.022,.022,.022,silver,cream,petrol,5)
   }
   for(let j=0;j<9;j++){
    const x=rand()*.75-.375,y=rand()*.29-.145
    tri(side(x,y,.004),side(x+.008,y+.014,.004),side(x+.013+rand()*.027,y+.003,.004),j%2?orange:slate)
   }
   if(i===1){
    const p=side(-.055,.008,.024)
    const plaque=eyePlane(...p,a)
    panel(plaque,.338,.106,.015,.027,0xffdfaa,0x753960,cream)
    for(let j=0;j<23;j++){
     const x=rand()*.60-.3,s=j%2?-1:1
     tri(plaque(x,s*.097,.016),plaque(x+.013,s*(.088-rand()*.01),.016),plaque(x+.027,s*.103,.016),0xab6e69)
    }
    frame(...base.at(...side(-.055,.01,.042)),PI+a).plate('mondoword',760,170,mondoWord,0,0,0,.65,.19)
    const stamp=eyePlane(...side(.332,.017,.025),a)
    lathe(stamp,[[0,.09,.09,black],[.024,.091,.091,teal],[.031,.083,.083,0x034557]])
    coil(stamp,.068,.018,mint,.04)
    sweep([[...stamp(0,-.071,.04),.021,teal],[...stamp(-.06,-.08,.045),.022,pink],[...stamp(-.091,-.065,.055),.022,pink],[...stamp(-.15,-.099,.067),.02,pink],[...stamp(-.137,-.135,.07),.015,coral]])
   }else if(i===0){
    panel(side,.34,.143,.012,.033,ink,black,slate)
    for(const k of [-1,0,1]){
     const point=(y,d=.012)=>side(k*.157,y,d)
     const [A,B]=candy[k+1]
     const pot=(x,h,y)=>side(k*.157+x,y,.012-.65*h)
     lathe(pot,[[-.128,.064,.064,black],[-.101,.073,.073,silver],[-.085,.062,.062,A],[.082,.062,.062,B],[.094,.074,.074,slate],[.128,.064,.064,ice]],9)
     for(let j=0;j<2;j++){
      const arc=t=>pot(.063*cos(t),.063*sin(t),-.086+.08*j+.075*t/PI)
      for(let s=0;s<7;s++){
       const m=arc(-s*PI/7),n=arc(-(s+1)*PI/7)
       m[1]+=.074;n[1]+=.074
       quad(m,n,[n[0],n[1]+.019,n[2]],[m[0],m[1]+.019,m[2]],A,A,B,B)
      }
     }
     rod(point(-.07,.054),point(.078,.054),.006,white,ice,.004,4)
    }
   }else if(i!==2){
    for(let j=-2;j<=2;j++)quad(side(j*.115-.038,-.05,.006),side(j*.115+.017,-.05,.006),side(j*.115+.039,.05,.006),side(j*.115-.017,.05,.006),ink,ink,j===0?mint:teal,petrol)
   }
  }
  // Segmented turbine and pins. The floor of the wet ring darkens under its raised inner edge.
  const ring=(r,h,n=36)=>oval(top,r,r,h,n)
  band(ring(.78,.417),ring(1.143,.388),0x6df4ff,ink)
  band(ring(.831,.452),ring(.84,.518),0x45276b,mint,true)
  band(ring(.839,.519),ring(.866,.539),ice,0x1578c8,true)
  band(ring(.866,.539),ring(1.038,.54),black,slate,true)
  for(let i=0;i<16;i++){
   const a=i*PI/8,point=(t,r,y)=>[r*sin(a+t),y,r*cos(a+t)]
   const enamel=i%3===1?0x17bfb0:0x107e96
   for(let j=0;j<3;j++){
    const t=-.188+j*.125,u=t+.125
    quad(point(t,1.041,.391),point(u,1.041,.391),point(u,1.041,.532),point(t,1.041,.532),ink,grape,enamel,teal)
    quad(point(t,1.041,.532),point(u,1.041,.532),point(u,1.022,.565),point(t,1.022,.565),teal,enamel,mint,enamel)
    quad(point(t,1.022,.565),point(u,1.022,.565),point(u,.872,.565),point(t,.872,.565),enamel,teal,silver,i%2?mint:cream)
    quad(point(t,.872,.565),point(u,.872,.565),point(u,.865,.532),point(t,.865,.532),silver,ice,violet,ink)
    if(i%2===0)quad(point(t+.014,1.045,.444),point(u-.014,1.045,.444),point(u-.014,1.045,.501),point(t+.014,1.045,.501),orange,honey,white,cream)
   }
   egg(point(.125,.948,.567),.028,.019,.028,honey,cream,orange,5)
   if(i%4===1){
    const f=table(...point(0,1.122,.384))
    lathe(f,[[0,.142,.142,black],[.027,.135,.135,silver],[.053,.11,.11,ink],[.107,.108,.108,grape],[.12,.074,.074,black],[.13,.094,.094,orange],[.21,.095,.095,orange],[.227,.076,.076,honey]],10)
    for(let j=0;j<8;j++){
     const t=j*PI/4
     rod(f(.094*cos(t),.094*sin(t),.137),f(.094*cos(t),.094*sin(t),.209),.012,0xbd4929,honey,.01,4)
    }
    egg(f(0,0,.229),.045,.008,.045,coral,cream,orange,6)
   }
  }
  for(let i=0;i<3;i++){
   const t=i*2.1,r=.465+i*.112
   const at=(a,k)=>[r*sin(a),.456+k,r*cos(a)]
   for(let j=0;j<8;j++){
    const a=t+j*.186,b=a+.186
    const tip=at(b,.026*sin(PI*(j+1)/8))
    if(j<7)tri(at(a,0),at(b,0),tip,ink,ink,[pink,mint,cream][i])
    if(j>0)tri(at(a,0),tip,at(a,.026*sin(PI*j/8)),ink,[pink,mint,cream][i],lilac)
   }
  }
  for(let i=0;i<3;i++){
   const z=.14+i*.179,x=Math.sqrt(1.03-z*z)
   sweep([[x,.48,z,.072,ink],[x+.075,.52,z,.072,slate],[x+.155,.577,z,.068,ink],[1.171,.524,z,.073,petrol]],8)
   resin([[x,.51,z,.049,pink],[x+.085,.564,z,.045,blue],[x+.144,.593,z,.045,lime],[1.171,.557,z,.047,pink]],.22)
  }
  // Three shoe-mounted dies, low enough for the tabletop demo. Silicone liner has a
  // matching negative with three feet and the twin sprue channels. Last lid is propped open.
  panel(table(1.581,.414,.213),.657,.425,.143,.055,slate,ink,silver)
  for(const k of [-1,1]){
   rod([.956,.56,.213+k*.399],[2.212,.56,.213+k*.399],.016,mint,ice)
   for(let i=0;i<3;i++){
    const x=1.155+i*.428
    rod([x-.12,.583,.212+k*.375],[x+.12,.583,.212+k*.375],.036,silver,cream,.036,8)
    rod([x-.025,.583,.212+k*.375],[x+.025,.583,.212+k*.375],.039,grape,slate)
   }
  }
  const die=(f,colour,fill)=>{
   panel(f,.206,.337,.055,.071,ink,black,colour)
   const a=oval(f,.178,.303,.057,24),b=oval(f,.159,.277,.071,24)
   band(a,b,colour,colour,true)
   const socket=loop(24,t=>{
    const w=1+.14*cos(5*t+.6)-.12*sin(t)
    return f(.117*w*cos(t),.186*w*sin(t),.082)
   })
   const bed=socket.map(p=>p.map((x,k)=>x+(f(0,0,.058)[k]-f(0,0,.082)[k])))
   band(b,socket,0x095466,0x28c5b7,true)
   band(socket,bed,teal,ink,true)
   disc(f(0,0,.063),bed,fill)
  }
  const faceEye=(f,r)=>{
   lathe(f,[[0,r,r,ink],[r*.16,r*.9,r*.9,0x86a401],[r*.48,r*.76,r*.75,lime],[r*.57,r*.54,r*.54,0xfff852]],12)
   const pupil=oval(f,r*.46,r*.48,r*.59,10)
   disc(f(0,0,r*.65),pupil,black)
   egg(f(-r*.19,r*.21,r*.651),r*.16,r*.17,r*.095,white,white,ice,5)
  }
  const lid=eyePlane(2.011,.733,-.16,0,-.27)
  die((x,y,z)=>lid(x*.98,y*.58,z),mint,0x052032)
  for(let i=0;i<3;i++){
   const x=1.155+i*.428,f=table(x,.559,.216),c=[lilac,pink,lime][i]
   die(f,c,i===2?pink:0x063244)
   const g=eyePlane(x,.649,.233,-.26,-.12)
   if(i===1){
    // The A-body, its upper seam and the three-part crest correspond to the rear kit display.
    lathe(table(x,.643,.232),[[0,.123,.094,0xaa2c34],[.064,.143,.109,orange],[.073,.142,.108,0xb4303f],[.077,.142,.108,orange],[.18,.102,.081,honey],[.219,.055,.052,orange]],11)
    for(const k of [-1,0,1]){
     const p=g(k*.082,.028,.067-(k===0?0:.022))
     egg(p,.048,.045,.057,orange,honey,coral)
     egg(g(k*.082,.016,.116-(k===0?0:.022)),.017,.018,.018,cream,white,honey,5)
     const end=g(k*.077,.256-.022*Math.abs(k),-.025)
     rod(g(k*.026,.2,-.021),end,.016,violet,blue,.033)
     egg(end,.034,.036,.032,blue,ice,violet,6)
    }
    for(const k of [-1,1])for(let j=0;j<3;j++)egg(g(k*(.112-j*.017),.069+j*.04,.056),.016,.018,.016,orange,honey,coral,5)
    faceEye((u,h,d)=>g(u,.132+h,.081+d),.072)
    egg(g(0,.058,.108),.024,.025,.009,ink,black,coral,6)
   }else if(i===0){
    // Half peeled out, still pulling its tail from the fitted recess.
    sweep([[x,.625,.089,.038,teal],[x-.019,.669,.117,.047,mint],[x-.033,.717,.212,.074,teal],[x-.019,.76,.269,.084,mint]],9)
    egg([x-.018,.761,.263],.094,.084,.083,teal,mint,blue)
    faceEye(eyePlane(x-.033,.776,.331,-.21,-.33),.057)
    coil(eyePlane(x-.012,.869,.283,-.15),.04,.013,pink)
   }else{
    egg([x,.645,.207],.107,.046,.146,pink,0xff87be,violet)
    faceEye(eyePlane(x+.03,.679,.264,-.2,-.82),.062)
    for(const k of [-1,1])sweep([[x+k*.051,.663,.128,.022,coral],[x+k*.078,.717,.127,.024,pink],[x+k*.063,.741,.121,.017,cream],[x+k*.039,.729,.12,.006,lime]],6)
    for(const k of [-1,0,1])egg([x+k*.059,.646,.369-.033*Math.abs(k)],.026,.024,.029,lime,honey,pink,6)
    egg([x,.665,.334],.011,.026,.026,lime,white,pink,6)
   }
  }
  // A small resident maker on a rubber work pad, turning down and left to watch the stream.
  const apron=0x007979,indigo=0x40218c,berry=0xc33648,skin=0xff843a
  panel(table(1.964,.432,-.413),.265,.207,.1,.042,black,petrol,grape)
  for(const s of [-1,1]){
   egg([1.97+s*.124,.563,-.394],.105,.067,.144,indigo,violet,ink)
   rod([1.97+s*.126,.573,-.401],[1.97+s*.102,.774,-.376],.083,ink,grape,.109)
  }
  const body=table(1.97,0,-.35)
  lathe(body,[[.645,.22,.178,ink],[.713,.244,.198,petrol],[.738,.247,.207,mint],[.754,.244,.209,teal],[.937,.217,.197,apron],[1.076,.251,.185,teal],[1.137,.173,.159,petrol],[1.174,.102,.115,cream]],11)
  for(const s of [-1,1]){
   const x=1.97+s*.134
   sweep([[x,.969,-.196,.037,apron],[x,1.085,-.181,.037,mint],[x,1.154,-.294,.038,teal],[x,1.133,-.434,.037,apron],[x,.902,-.485,.036,petrol]],5)
   egg([x,1.036,-.158],.024,.024,.014,honey,cream,orange,6)
  }
  const bib=eyePlane(1.967,.898,-.15,-.11)
  panel(bib,.123,.072,.021,.017,petrol,ink,teal)
  rod(bib(.041,.008,.01),bib(.082,.098,.028),.013,honey,orange)
  rod(bib(-.031,.131,.025),bib(.113,.091,.026),.017,honey,orange)
  rod(bib(-.034,.143,.025),bib(.111,.103,.026),.009,silver,cream)
  for(let i=0;i<28;i++){
   const t=rand()*tau,y=.761+.302*rand(),w=.003+.008*rand()
   egg(body(.235*cos(t),.2*sin(t),y),w,w*1.4,w,[mint,honey,pink][i%3],cream,apron,4)
  }
  coil(eyePlane(2.105,1.06,-.125),.044,.012,pink)
  const head=eyePlane(1.923,1.308,-.286,-.251,.287)
  egg(head(0,0),.248,.215,.212,skin,peach,berry,12)
  egg(head(.003,-.128,.092),.162,.089,.126,skin,peach,berry)
  for(const s of [-1,1]){
   // Sectioned paddle ears. The coloured bands follow the expanding span and fold over the back.
   const l=s===1 ? .79 : 1
   let prev
   for(const [u,h,r,C] of [[.171,-.021,.057,berry],[.255,.002,.083,coral],[.294,.021,.097,honey],[.34,.047,.101,coral],[.386,.064,.093,honey],[.426,.076,.075,coral],[.458,.072,.037,peach],[.467,.069,.003,honey]]){
    const next=loop(8,t=>head(s*(.171+(u-.171)*(s===1 ? .57 : 1)),h*l+r*l*cos(t)+(s<0 ? .039 : 0),.009+r*.59*sin(t)+(s===1 ? .59 : -.24)*(u-.2)))
    if(prev)band(prev,next,C,C,true)
    prev=next
   }
   sweep([[...head(s*.078,.177,-.018),.043,indigo],[...head(s*.094,.277,-.008),.055,violet],[...head(s*.138,.341+(s<0?.016:0),.015),.062,indigo],[...head(s*.202,.358,.029),.065,violet],[...head(s*.245,.318,.038),.055,lilac],[...head(s*.234,.265,.061),.043,violet],[...head(s*.19,.268,.067),.029,indigo]],8)
   for(let j=0;j<3;j++)egg(head(s*(.119+.023*j),-.083+.016*(j%2),.161-.013*j),.009,.008,.007,berry,coral,berry,5)
   rod(head(s*.171,.04,.161),head(s*.246,.055,.019),.041,indigo,grape)
   egg(head(s*.202,.033,.152),.018,.027,.021,silver,white,slate)
  }
  faceEye((x,y,z)=>head(x,.029+y,.159+z),.15)
  // A single clear safety lens sits proud of the huge eye. Keep the reflection off its pupil.
  const visor=(w,h,z)=>rect((x,y,d)=>head(x,y+.031,d),w,h,z,.046)
  band(visor(.211,.136,.171),visor(.213,.134,.256),slate,silver,true)
  band(visor(.213,.134,.256),visor(.198,.121,.262),white,silver)
  band(visor(.198,.121,.262),visor(.19,.115,.257),petrol,ice)
  batch=glass
  disc(head(0,.031,.273),visor(.19,.115,.257),ice)
  batch=solid
  tri(head(-.132,.14,.267),head(.055,.14,.267),head(-.181,.078,.267),white,ice,slate)
  tri(head(.136,-.072,.267),head(.187,-.038,.267),head(.187,.013,.267),ice,silver,white)
  sweep([[...head(-.085,-.125,.201),.007,berry],[...head(-.019,-.127,.217),.01,ink],[...head(.037,-.114,.216),.009,black],[...head(.081,-.118,.205),.017,ink]],6)
  egg(head(.067,-.138,.215),.024,.026,.016,cream,white,orange)

  // The pour hand wraps the upper handle. Its opposite number braces the hinged lid.
  for(const s of [-1,1]){
   const left=s<0
   const shoulder=[1.94+s*.191,1.041,-.347],elbow=left?[1.581,.977,-.243]:[2.139,.969,-.294],
     wrist=left?[1.622,1.095,-.013]:[2.135,.981,-.136],palm=left?[1.628,1.108,.083]:[2.129,.958,-.064]
   rod(shoulder,elbow,.099,skin,peach,.102,8)
   egg(elbow,.103,.102,.108,skin,peach,berry)
   rod(elbow,wrist,.093,berry,peach,.071)
   const frac=t=>elbow.map((x,j)=>x+(wrist[j]-x)*t)
   sweep([[...frac(.64),.093,apron],[...frac(.72),.11,lime],[...frac(1),.092,0xc7ee62],[...frac(1.06),.085,violet]],8)
   egg(palm,.092,.073,.082,indigo,violet,grape)
   for(let k=-1;k<=1;k++){
    const [u,h,d]=palm,x=u+.045*k
    sweep([[x,h+.025,d+.012,.033,violet],[x+.004,h+.014,d+.067,.035,lilac],[x-.005,h-.021,d+.088,.031,violet],[x-.009,h-.068,d+.081,.025,indigo],[x,h-.084,d+.064,.014,grape]],6)
   }
  }
  coil(eyePlane(2.137,.98,.016),.02,.006,honey)
  // Tipped pitcher, lower meniscus, notch, unbroken striped ribbon and a final bead on the toe.
  const cup=(u,h,d=0)=>[1.738+.52*u+.854*h,.953-.854*u+.52*h,.143+d]
  const jug=(u,d,h)=>cup(u,h,d)
  const mouth=oval(jug,.093,.092,.101,12)
  mouth[0]=cup(.098,.16,.005)
  const heel=oval(jug,.071,.071,-.123,12)
  batch=glass
  band(heel,mouth,0x62dfee,ice);disc(jug(0,0,-.123),heel,mint)
  batch=solid
  const lip=(points,r)=>sweep([...points,points[0]].map(p=>[...p,r,ice]),5)
  lip(mouth,.007);lip(heel,.006)
  sweep([[...cup(-.077,-.087),.011,silver],[...cup(-.146,-.083),.013,ice],[...cup(-.16,-.024),.011,slate],[...cup(-.144,.058),.011,cream],[...cup(-.088,.071),.01,silver]])
  rod(cup(-.035,-.113,.063),cup(-.046,.082,.078),.006,ice,white,.003)
  resin([[...cup(.008,-.114),.063,pink],[...cup(.024,-.049),.05,lime],[...cup(.048,.024),.038,blue],[...cup(.071,.095),.032,pink],[...mouth[0],.031,lime],[1.948,.913,.155,.027,pink],[1.959,.855,.165,.023,pink],[1.959,.791,.17,.021,lime],[1.953,.727,.181,.023,blue],[1.958,.673,.191,.041,pink]],.62)
  for(let i=0;i<5;i++)egg([1.943-.012*sin(i),.711+.043*i,.194-.007*i],.005,.009,.005,white,ice,mint,4)
  const finish=(b,alpha,anchor,name,scale=1)=>{
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3))
   const m=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}))
   m.name=name
   m.position.copy(V(...anchor.at(0,0,0)));m.rotation.y=anchor.ry;m.scale.setScalar(scale)
   ctx.groups[GROUP].add(m)
  }
  finish(solid,1,base,'Mondomold • live pour')
  finish(glass,.18,base,'Mondomold • safety lens and pitcher')
  batch={pos:[],rgb:[]}
 // Moved from (-30.4, 36.2) because that spot clipped the Nightsilk pool plinth, the Mutation Station display and the Goo Crew stand,
 // and sat in the walk to the Agate Lagoon door. It now stands on the west wall of the outfall room, facing east, at 0.8 scale:
 // footprint x -39.82..-37.74, z 36.9..39.3. The spiral press and its pink coil (Products #175-176, retired) are gone.
 {
  const K=.8,raw=frame(-38.78,.02,38.1,0)
  const sc=(u,h,v)=>[u*K,h*K,v*K]
  const f={
   box:(u,h,v,w,hh,d,...r)=>raw.box(...sc(u,h,v),w*K,hh*K,d*K,...r),
   ball:(u,h,v,w,hh,d,...r)=>raw.ball(...sc(u,h,v),w*K,hh*K,d*K,...r),
   col:(u,h0,v,r,len,...c)=>raw.col(u*K,h0*K,v*K,r*K,len*K,...c),
   ring:(u,h,v,R,th,c,lit,tilt)=>{
    const rim=oval(eyePlane(u,h,v,0,tilt),R,R,0,9)
    sweep([...rim,rim[0]].map(p=>[...p,.012,c]),4)
   },
   tube:(pts,r,c)=>sweep(pts.map(p=>[...p,r,c]),7),
   plate:(key,cw,ch,draw,u,h,v,w,hh)=>raw.plate(key,cw,ch,draw,...sc(u,h,v),w*K,hh*K)
  }
  const CREAM='#f1e5cc',YEL='#ffc21a',TEAL='#18b6b0',PINK='#ff4a9a',PURP='#4b2a9a',BRICK='#e6a85c'
  f.box(0,.22,0,3.0,.44,2.6,CREAM)
  f.box(0,.46,0,3.04,.04,2.64,'#d8c8a6')
  // three-arc backdrop in the packaging colours
  for(const [u,c] of [[-1.0,YEL],[0,'#6a2aa8'],[1.0,PINK]])f.box(u,1.4,-1.3,1.0,2.4,.08,c)
  f.plate('mondoword',760,170,mondoWord,0,2.4,-1.24,2.6,.58)
  // the tub: yellow pot, compound heaped in the top, torn paper band lettered in colour
  f.col(-.95,.46,.2,.55,.82,YEL)
  f.ball(-.95,1.3,.2,.5,.17,.5,'#e8a90f',false,'dome')
  f.col(-.95,.74,.2,.565,.34,CREAM)
  f.plate('mondoband',620,150,mondoWord,-.95,.91,.78,.95,.26)
  // the right-hand sculpture from #62, built as its own reusable piece: brick-ringed purple island, three curled tentacles
  const island=(u,v,s)=>{
   const h0=.46
   for(let k=0;k<16;k++){const a=k*PI/8;f.box(u+cos(a)*.78*s,h0+.11*s,v+sin(a)*.78*s,.34*s,.22*s,.26*s,BRICK,0)}
   f.ball(u,h0+.12*s,v,.7*s,.42*s,.7*s,PURP,false,'dome')
   for(let k=0;k<9;k++){const a=k*.9,r=(.2+.4*((k*37)%10)/10)*s;f.ring(u+cos(a)*r,h0+.28*s+.1*s*(1-r/s),v+sin(a)*r,.07*s,2.4,[TEAL,YEL,PINK][k%3],false,1.0)}
   const curl=(du,top,c,dir)=>{
    const pts=[[u+du*s,h0+.3*s,v],[u+du*s,h0+(.3+(top-.3)*.4)*s,v],[u+du*s,h0+(.3+(top-.3)*.8)*s,v]]
    const cu=u+du*s+dir*.24*s,ch=h0+top*s
    for(let k=0;k<=9;k++){const a=PI+dir*(k/9)*PI*1.65,rr=(.24-.12*k/9)*s;pts.push([cu+cos(a)*rr,ch+sin(a)*rr+(k===0?0:.0),v])}
    f.tube(pts,.1*s,c)
   }
   curl(-.22,1.0,PINK,1);curl(0,1.5,YEL,-1);curl(.24,1.1,TEAL,1)
  }
  island(.5,.15,1)
  finish(batch,1,raw,'Mondomold • retail curls',K)
 }
 }

 // ======================================================================================================================
 // GRIN THEATRE: Split Grins Glow Fangs mascot logo (#78) on the entrance header above the name sign
 GROUP='curio1';ctx.group(GROUP)
 // ======================================================================================================================
 {
  const f=frame(-30,0,59.7,SOUTH),Y=8.1
  f.box(0,Y,.04,4.7,1.9,.1,'#2a0d3f')
  f.box(0,Y,.1,4.5,1.7,.03,'#0e5b63')
  f.plate('splitgrins',1500,420,splitGrins,0,Y,.13,4.3,1.2)
  // the mascot: two halves of a purple egg parted by a lit lime zip, horns, tiny feet
  const M=.95
  for(const s of [-1,1]){
   f.ball(s*.11*M,Y,.2,.36*M,.7*M,.22*M,'#7a2cc4')
   f.part('spire',s*.3*M,Y+.66*M,.22,.13*M,.44*M,.13*M,'#d08cf0',-s*.5)
   f.ball(s*.3*M,Y-.74*M,.22,.12*M,.1*M,.1*M,'#7a2cc4');f.ball(s*.15*M,Y-.8*M,.22,.12*M,.1*M,.1*M,'#7a2cc4')
  }
  f.box(0,Y,.4,.2*M,1.26*M,.04,'#0b0612')
  for(let k=0;k<10;k++)f.box((k%2?.035:-.035)*M,Y+(.55-k*.115)*M,.47,.12*M,.075*M,.06,'#d6ff3a',0,true)
  f.box(0,Y-.62*M,.5,.1*M,.2*M,.05,'#d9b04a');f.ring(0,Y-.72*M,.5,.05*M,3,'#d9b04a')
 }
}

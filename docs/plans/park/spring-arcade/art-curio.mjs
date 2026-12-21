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
  const plum='#271036',deepPlum='#180927',mulberry='#691350',berry='#9b1d6d',pink='#ff258a',rose='#ff68b6',blush='#ff99de',
    coral='#ff7866',amethyst='#8e35e8',lilac='#ba76ff',periwinkle='#9e96ff',lavender='#d4b8ff',aqua='#22ecff',teal='#00b7c2',
    sea='#008593',emerald='#16d47e',mint='#73ffd0',lime='#d5ff14',citrine='#ffd828',gold='#ffa826',brass='#d49328',
    brassLo='#8c5414',honey='#ffe569',cream='#fff5cf',pearl='#f5f0ff',white='#fff9de',pureWhite='#ffffff',ice='#c8fbff',
    peach='#ffad9d',night='#140d2f'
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
  const worldPt=(wx,wy,wz)=>[wx-29.25,wy,31.3-wz]
  const oval=(p,w,h,d=0,n=12)=>ring(n,t=>p(w*cos(t),h*sin(t),d))
  const star=(p,r,c=gold,n=5)=>fan(p(0,0,.14*r),ring(n*2,(t,i)=>p(r*sin(t)*(i%2?.42:1),r*cos(t)*(i%2?.42:1))),white,c)
  const star3d=(p,r,d,hi=pureWhite,mid=honey,lo=gold,n=5)=>{
   const pts=ring(n*2,(t,i)=>p(r*sin(t)*(i%2?.42:1),r*cos(t)*(i%2?.42:1),0))
   fan(p(0,0,d),pts,hi,[mid,lo])
   fan(p(0,0,-d),pts,lo,[mid,plum])
  }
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
  const bPrism=(p,w,h,d,cF,cS=plum,cT=cF,cB=deepPlum)=>{
   const hw=w/2,hh=h/2,hd=d/2
   const f0=p(-hw,-hh,hd),f1=p(hw,-hh,hd),f2=p(hw,hh,hd),f3=p(-hw,hh,hd)
   const b0=p(-hw,-hh,-hd),b1=p(hw,-hh,-hd),b2=p(hw,hh,-hd),b3=p(-hw,hh,-hd)
   quad(f0,f1,f2,f3,cF,cF,cT,cF);quad(b1,b0,b3,b2,cS,cS,cS,cS)
   quad(f3,f2,b2,b3,cT,cT,cS,cS);quad(b0,b1,f1,f0,cB,cB,cB,cB)
   quad(f1,b1,b2,f2,cS,cB,cS,cF);quad(b0,f0,f3,b3,cB,cS,cF,cS)
  }
  const tubeSeg=(a,b,r,cA,cB=cA,n=6)=>{
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1
   const tx=dx/len,ty=dy/len,tz=dz/len
   const ref=Math.abs(ty)>.85?[1,0,0]:[0,1,0]
   let ux=ty*ref[2]-tz*ref[1],uy=tz*ref[0]-tx*ref[2],uz=tx*ref[1]-ty*ref[0]
   const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul
   const vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux
   const capAt=o=>ring(n,t=>[o[0]+r*(ux*cos(t)+vx*sin(t)),o[1]+r*(uy*cos(t)+vy*sin(t)),o[2]+r*(uz*cos(t)+vz*sin(t))])
   band(capAt(a),capAt(b),cA,cB)
  }
  const crystalDrop=(x,y,z,rx,ry,rz,cols,n=6)=>{
   const eq=ring(n,t=>[x+rx*cos(t),y,z+rz*sin(t)])
   fan([x,y+ry*.55,z],eq,pureWhite,cols)
   fan([x,y-ry,z],eq,cols[0],cols)
  }
  const bow3d=(p,w,h,d,hi,mid,lo)=>{
   for(const s of [-1,1]){
    const lp=[p(0,0,d*.3),p(s*w*.65,h*.52,d),p(s*w,h*.12,d*.6),p(s*w*.88,-h*.38,d*.4),p(s*w*.38,-h*.18,d*.2)]
    fan(p(s*w*.52,.05*h,d*.9),lp,hi,[mid,lo,mid,hi,lo])
    quad(p(s*.12*w,-.1*h,d*.25),p(s*.45*w,-.12*h,d*.35),p(s*.68*w,-.82*h,d*.2),p(s*.22*w,-.74*h,d*.1),mid,hi,lo,mid)
   }
   jewel(p,w*.24,h*.24,d*.9,hi,lo,pureWhite,6)
  }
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
  // ---- Pass 2: Rainbow crystal bead bar on glossy chrome rod + brass end-caps, velvet cases, pouches & stands --------
  const bead=(x,y,z,l,r,profile,n=10)=>{
   const layer=([u,s])=>ring(n,t=>[x+u*l,y+r*cos(t)*s,z+r*sin(t)*s])
   around(profile,(a,b)=>{
    const outer=layer(a),inner=layer(b)
    around(outer,(p,q,k,m)=>{
     const c=Array.isArray(a[2])?a[2][k%a[2].length]:a[2],d=a[3]||c
     quad(p,q,inner[m],inner[k],c,d,d,c)
    })
   })
  }
  const shell=(c,hi,lo)=>[[-1,.32,lo,hi],[-1,.74,c,hi],[-.63,1,[hi,c,lo,c,c,hi,c,lo,c,hi],c],[.63,1,hi,c],[1,.74,c,lo],[1,.32,night]]
  const facetBead=(x,y,z,l,r,cols,n=8)=>{
   const a=ring(n,t=>[x-l*.52,y+r*cos(t),z+r*sin(t)]),b=ring(n,t=>[x+l*.52,y+r*cos(t+.5*tau/n),z+r*sin(t+.5*tau/n)])
   const e0=ring(n,t=>[x-l,y+r*.56*cos(t),z+r*.56*sin(t)]),e1=ring(n,t=>[x+l,y+r*.56*cos(t+.5*tau/n),z+r*.56*sin(t+.5*tau/n)])
   const bore0=ring(n,t=>[x-l,y+r*.28*cos(t),z+r*.28*sin(t)]),bore1=ring(n,t=>[x+l,y+r*.28*cos(t+.5*tau/n),z+r*.28*sin(t+.5*tau/n)])
   around(a,(p,q,i,j)=>{
    const c0=cols[i%cols.length],c1=cols[(i+1)%cols.length],c2=cols[(i+2)%cols.length]
    tri(p,q,b[i],c0,c1,pureWhite)
    tri(q,b[j],b[i],c1,c2,c0)
    quad(e0[i],e0[j],q,p,c2,c0,c1,pureWhite)
    quad(b[i],b[j],e1[j],e1[i],c0,pureWhite,c2,c1)
    quad(bore0[i],bore0[j],e0[j],e0[i],night,plum,c0,c2)
    quad(e1[i],e1[j],bore1[j],bore1[i],c1,c2,plum,night)
   })
  }
  const chrome=[pureWhite,'#bfefff','#4b4b70',pureWhite,SILVER,'#413054',SILVER,pureWhite,'#6e6092',SILVER]
  const cordSection=[[-1,1,['#fff6eb','#ff78cf',pink,'#a0054a','#790349',pink]],[1,1,plum],[1,.3,plum],[-1,.3,plum]]
  // Turned brass wall rosettes, sculpted end-caps & supporting stanchions
  for(const u of [-1.52,.93,1.26]){
   const p=face(u,.93,-.198)
   rim(p,.095,.095,.018,brass,brassLo,14)
   rim(face(u,.93,-.180),.078,.078,.014,honey,gold,14)
   rim(face(u,.93,-.166),.054,.054,.012,deepPlum,cream,12)
   f.disc(u,.93,-.110,.017,.142,GOLD)
   riser(f,u,.566,u>1?.805:.902,-.05,.013,GOLD,GOLD2)
  }
  // Glossy chrome rod + braided pink entrance cord + brass end-cap collars
  bead(-.29,.93,-.05,1.21,.031,[[-1,1,chrome],[1,1,chrome],[1,.3,night],[-1,.3,night]],10)
  bead(-1.43,.93,-.05,.10,.043,cordSection,8)
  bead(-1.50,.93,-.05,.026,.064,shell(gold,cream,brassLo),10)
  bead(.915,.93,-.05,.062,.042,[[-1,1,chrome],[.45,1,pureWhite],[.78,1,gold],[1,.65,honey],[1,.15,brassLo],[-1,.15,night]],10)
  bead(1.26,.93,-.05,.024,.062,shell(gold,cream,brassLo),10)
  // Nine chunky faceted iridescent rainbow jewel beads + beveled brass/pearl spacers
  // 1. Amethyst-pearl hex-cut iridescent crystal bead (near left hero)
  facetBead(-1.31,.93,-.05,.118,.150,[pearl,ice,lilac,blush,amethyst,aqua,pureWhite,lavender],10)
  // 2. Plush royal-violet flocked donut bead with dense spiky tufts
  bead(-1.05,.93,-.05,.112,.146,shell('#8b2fd8','#eab4ff','#4b1278'),14)
  for(let k=0;k<76;k++){
   const t=k*2.39,x=-1.05+.092*sin(k*3.9)
   const tuft=(u,a,r)=>[x+u,.93+r*cos(a),-.05+r*sin(a)]
   tri(tuft(-.025,t-.09,.141),tuft(.022,t+.13,.140),tuft(.003,t,.164),lilac,'#6f1498','#f5b8ff')
  }
  // 3. Glossy chrome & brass flanged spacer ring
  bead(-.83,.93,-.05,.066,.136,[[-1,.36,brassLo],[-1,.88,honey],[-.86,1,gold],[-.70,1,chrome],[-.48,1,'#4d3262'],[-.38,1,chrome],[.68,1,pureWhite],[.86,1,gold],[1,.85,honey],[1,.36,brassLo]],12)
  // 4. Teal-emerald faceted octagonal crystal barrel
  facetBead(-.58,.93,-.05,.114,.146,[ice,aqua,emerald,teal,mint,sea,pureWhite,aqua],8)
  // 5. Rose-magenta faceted crystal heart bead
  const heart=(p,r,cLo=mulberry,cMid=pink,cHi=blush)=>{
   const outline=[[0,-1],[-.86,-.12],[-1,.41],[-.72,.82],[-.32,.88],[0,.56],[.32,.88],[.72,.82],[1,.41],[.86,-.12]]
   const contour=(s,v)=>outline.map(([x,y])=>p(x*r*s,y*r*s,v*r))
   const front=contour(.78,.60),mid=contour(1,0)
   band(contour(.75,-.52),mid,cLo,cMid)
   fan(p(0,0,-.80*r),contour(.75,-.52),cMid,cLo)
   around(mid,(a,b,i,j)=>quad(a,b,front[j],front[i],cLo,cMid,cHi,i%2?pureWhite:cMid))
   fan(p(0,0,.84*r),front,'#f70055',[cMid,cHi,'#cc0370',pureWhite,cHi])
  }
  heart(face(-.27,.933,-.05),.170)
  // 6. Emerald-lime checkerboard prism sphere
  const apple=['#72da00','#eeff78'],pear=['#16d47e','#2b8820']
  bead(.06,.93,-.05,.122,.142,[[-1,.32,gold,honey],[-1,.75,apple],[-.74,.96,pear],[-.26,1,apple],[.26,1,pear],[.74,.96,apple],[1,.75,honey],[1,.32,night]],12)
  // 7. Rose-pearl iridescent diamond rondelle
  facetBead(.36,.93,-.05,.088,.124,[rose,blush,pearl,peach,pink,pureWhite,coral,blush],8)
  // 8. Amethyst-teal faceted crystal bead right before chrome aglet
  facetBead(.65,.93,-.05,.094,.128,[amethyst,lilac,aqua,ice,periwinkle,pureWhite,teal,lavender],8)
  // 9. Loose citrine-gold glitter donut bead waiting across the threading gap
  bead(1.14,.93,-.05,.114,.143,[[-1,.38,chrome],[-1,.74,brass,citrine],[-.72,1,[citrine,honey,'#ff7a0e',pureWhite,gold],honey],[.68,1,honey,citrine],[1,.76,citrine,gold],[1,.38,brassLo]],12)
  for(let j=0;j<10;j++){
   const a=j*tau/10
   star((u=0,h=0,d=0)=>[1.015-d,.93+.082*cos(a)+u,-.05+.082*sin(a)+h],.016,j%2?pureWhite:citrine,4)
  }
  // Turned brass & pearl micro-spacers between beads
  for(const [x,isPearl] of [[-1.18,false],[-.92,true],[-.72,false],[-.43,true],[-.09,false],[.22,true],[.51,false],[.80,true]]){
   bead(x,.93,-.05,.015,.072,isPearl?shell(pearl,pureWhite,lilac):shell(gold,cream,brassLo),8)
  }
  // Faceted iridescent rose-opal pearl worktop with dark contact shadow & champagne-gold trim
  const shellPink=['#ffb8c4','#f28ab4','#ffe2de','#ffa4d2','#f8d2f4','#e8b6ff']
  for(let k=0;k<20;k++){
   const x=-1.74+k*3.48/20,X=x+3.48/20,xm=(x+X)/2,t=shellPink[k%6],v=shellPink[(k+2)%6],w=shellPink[(k+4)%6]
   tri([x,.561,-.17],[X,.561,-.17],[xm,.561,.21],'#540e44','#7d1852',t)
   tri([x,.561,-.17],[xm,.561,.21],[x,.561,.59],'#540e44',w,v)
   tri([X,.561,-.17],[X,.561,.59],[xm,.561,.21],'#7d1852',t,pureWhite)
   tri([x,.561,.59],[xm,.561,.21],[X,.561,.59],v,t,w)
   quad([x,.561,.59],[X,.561,.59],[X,.512,.59],[x,.512,.59],t,v,'#c34f9b',peach)
   quad([x,.513,.59],[X,.513,.59],[X,.498,.59],[x,.498,.59],cream,honey,gold,brass)
  }
  // Six sculpted purple-velvet recessed trinket cases along the foreground left counter
  for(let k=0;k<6;k++){
   const x=-1.34+k*.365
   const p=(u=0,h=0,d=0)=>[x+.914*u+.295*h-.28*d,.68+.665*h+.747*d,.334+.408*u-.683*h+.61*d]
   const edge=strip(p,.174,.162,.042)
   band(edge,edge.map(([u,y,v])=>[u,.563,v]),'#b44286',plum)
   const bevel=strip((u,h)=>p(u,h,.014),.154,.144,.037)
   band(edge,bevel,mulberry,blush)
   const seat=oval(p,.140,.129,-.016,8)
   band(bevel,oval(p,.142,.130,.014,8),mulberry,deepPlum)
   band(oval(p,.142,.130,.014,8),seat,'#8e367a',night)
   fan(p(0,0,-.016),seat,mulberry,deepPlum)
   const slot=(u,h,d)=>(a=0,b=0,v=0)=>p(u+a,h+b,d+v)
   // Finger-scoop notch + gold front-lip style pip
   fan(p(0,-.138,.018),oval(slot(0,-.138,.018),.034,.019,0,8),night,deepPlum)
   jewel(slot(.115,-.135,.018),.012,.010,.008,honey,brass,pureWhite,6)
   if(k===0){
    // Open velvet star-medallion compact: hinged gold case + starry violet mirror lid + smiling citrine star
    rim(slot(0,-.018,-.014),.112,.092,.040,gold,brassLo,14)
    rim(slot(0,-.018,.026),.095,.078,.006,deepPlum,honey,14)
    const lid=(a=0,b=0,d=0)=>p(a,.108+.66*b,.094+.75*b+d)
    rim(lid,.104,.074,.012,honey,gold,14)
    fan(lid(0,0,.014),oval(lid,.091,.063,.013,12),'#59259c',night)
    for(let s=0;s<6;s++)star(slot(-.05+.02*s,.11+.022*(s%3),.098+.024*(s%3)),.012,honey,4)
    star3d(slot(0,-.018,.034),.078,.016,pureWhite,citrine,gold,5)
    for(const s of [-1,1])fan(p(s*.014,-.012,.052),oval(slot(s*.014,-.012,.052),.006,.009,0,5),night)
    tri(p(-.013,-.028,.053),p(0,-.036,.053),p(.013,-.027,.053),plum)
   }else if(k===1){
    // Twin orange-gold enamel thunderbolt drop earrings with gold jump rings & hooks
    for(const s of [-1,1]){
     const bolt=slot(s*.058,-.004,.036)
     const pts=[[-.030,.076],[.034,.082],[.005,.017],[.042,.020],[-.018,-.098],[-.006,-.009],[-.045,-.013]]
     const boltEdge=(r,d)=>pts.map(([u,h])=>bolt(u*r,h*r,d))
     band(boltEdge(1,0),boltEdge(.84,.020),gold,pureWhite)
     fan(bolt(0,.003,.021),boltEdge(.84,.020),'#ff6200',citrine)
     const hook=slot(s*.058,.094,.042)
     band(oval(hook,.022,.030),oval(hook,.014,.022,.004),gold,pureWhite)
    }
   }else if(k===2){
    // Tiny jeweled confetti handbag charm with curved gold handle & ruby-heart clasp
    const handle=slot(0,.054,.026)
    band(oval(handle,.068,.070),oval(handle,.054,.056,.011),gold,cream)
    const bag=(r,d)=>strip(slot(0,-.024,d),.104*r,.074*r,.022)
    band(bag(1,.006),bag(.86,.050),gold,pink)
    fan(p(0,-.024,.052),bag(.86,.050),blush,pink)
    heart(slot(0,-.022,.060),.048)
    for(const [u,h,c] of [[-.062,.012,aqua],[.062,.012,citrine],[-.056,-.046,lilac],[.056,-.046,pearl]])jewel(slot(u,h,.054),.014,.014,.010,c,plum,pureWhite,6)
   }else if(k===3){
    // Flower of five glossy cyan-teal 4-hole resin buttons
    for(let i=0;i<5;i++){
     const t=i*tau/5,q=slot(.074*sin(t),.074*cos(t),.002)
     rim(q,.043,.042,.025,aqua,sea,10)
     rim(slot(.074*sin(t),.074*cos(t),.025),.033,.032,.004,ice,teal,10)
     for(const sx of [-1,1])for(const sy of [-1,1])fan(q(sx*.011,sy*.010,.030),oval(slot(.074*sin(t)+sx*.011,.074*cos(t)+sy*.010,.030),.0045,.0045,0,4),night)
    }
   }else if(k===4){
    // Open velvet rainbow-crystal bracelet case with 11 faceted jewel beads & star medallion
    rim(slot(0,0,-.006),.128,.116,.018,deepPlum,gold,12)
    const rainbow=[amethyst,pink,aqua,citrine,emerald,rose,pearl,lilac,teal,coral,honey]
    for(let i=0;i<11;i++){
     const a=i*tau/11
     jewel(slot(.094*cos(a),.088*sin(a),.016),.028,.029,.024,rainbow[i],plum,pureWhite,6)
    }
    star3d(slot(0,0,.020),.054,.014,pureWhite,honey,gold,5)
   }else{
    // Miniature lavender quilted satchel handbag + golden star-wing hairpin
    const sat=slot(-.036,-.012,.016)
    band(oval(slot(-.036,.042,.026),.044,.042),oval(slot(-.036,.042,.026),.034,.032,.008),gold,cream)
    bPrism(sat,.125,.092,.048,lavender,amethyst,blush,plum)
    jewel(slot(-.036,.004,.044),.018,.018,.014,pearl,gold,pureWhite,6)
    // Star-wing hairpin beside satchel
    const wp=slot(.068,-.008,.026)
    tri(wp(-.01,0,0),wp(.055,.062,.012),wp(.018,-.042,.008),aqua,pureWhite,lilac)
    tri(wp(-.01,0,0),wp(.018,-.042,.008),wp(.046,-.062,.010),blush,rose,pearl)
    star3d(slot(.056,.008,.034),.028,.010,pureWhite,citrine,gold,5)
   }
  }
  // Plush lilac Velvet Comet dome zipper pouch on gold-rimmed pad (matching 06.png mid-left counter)
  {
   const px=.96,py=.562,pz=.28
   rim(top(px,py,pz),.235,.195,.016,plum,gold,14)
   const pouch=(u=0,h=0,d=0)=>[px+u*.94-d*.34,py+.018+h,pz+u*.34+d*.94]
   const layers=[[.0,.195,.152],[.07,.208,.160],[.17,.196,.148],[.27,.152,.118],[.34,.078,.062]]
   const ringL=([h,w,d])=>ring(12,t=>pouch(w*cos(t),h,d*sin(t)))
   for(let k=1;k<layers.length;k++){
    const lo=ringL(layers[k-1]),hi=ringL(layers[k])
    around(lo,(a,b,i,j)=>quad(a,b,hi[j],hi[i],k===1?plum:amethyst,k===1?amethyst:lilac,k>2&&i%3===0?lavender:lilac,amethyst))
   }
   fan(pouch(0,.358,0),ringL(layers[4]),lavender,lilac)
   // Partially open arched gold zipper mouth + peeking sparkling jewels inside
   for(let j=-5;j<=5;j++){
    const a=j*.22,rx=.145*sin(a),ry=.275+.065*cos(a)
    bPrism((u=0,h=0,d=0)=>pouch(rx+u,ry+h,.085+d),.022,.016,.024,j%2?honey:gold,brassLo,cream,plum)
   }
   for(const [u,c] of [[-.05,aqua],[0,rose],[.05,citrine]])jewel((a=0,b=0,d=0)=>pouch(u+a,.29+b,.072+d),.024,.024,.022,c,plum,pureWhite,6)
   // Shooting comet & star emblem on front belly + dangling pink ribbon & star zipper pull
   star3d((a=0,b=0,d=0)=>pouch(-.025+a,.13+b,.162+d),.042,.014,pureWhite,citrine,gold,5)
   quad(pouch(-.01,.135,.160),pouch(.13,.165,.138),pouch(.135,.138,.140),pouch(-.005,.112,.162),honey,peach,rose,citrine)
   quad(pouch(-.16,.18,.125),pouch(-.12,.18,.138),pouch(-.15,.03,.175),pouch(-.21,.04,.160),pink,blush,rose,mulberry)
   star3d((a=0,b=0,d=0)=>pouch(-.155+a,.17+b,.142+d),.028,.010,pureWhite,honey,gold,5)
  }
  // Curved gold spiral hanging charm stand (suspending a faceted crystal heart) + companion cascading stand
  {
   const sx=1.35,sz=.24
   rim(top(sx,.562,sz),.102,.102,.016,brass,brassLo,12)
   rim(top(sx,.578,sz),.082,.082,.014,honey,gold,12)
   const crook=[[sx,.59,sz],[sx,.98,sz],[sx+.02,1.12,sz],[sx+.09,1.19,sz],[sx+.16,1.15,sz],[sx+.17,1.06,sz],[sx+.12,1.04,sz]]
   for(let i=1;i<crook.length;i++)tubeSeg(crook[i-1],crook[i],.011,gold,i%2?cream:honey,6)
   tubeSeg([sx+.12,1.04,sz],[sx+.12,.94,sz],.005,cream,gold,4)
   heart(face(sx+.12,.86,sz),.088,amethyst,pink,ice)
   star3d(face(sx+.12,.87,sz+.078),.028,.010,pureWhite,ice,aqua,4)
   // Companion slender T-bar charm stand at far end of left counter with 3 dangling jewel charms
   const tx=1.57,tz=.13
   rim(top(tx,.562,tz),.076,.076,.014,plum,gold,10)
   tubeSeg([tx,.576,tz],[tx,1.06,tz],.009,gold,cream,6)
   tubeSeg([tx-.12,1.06,tz],[tx+.12,1.06,tz],.008,cream,gold,6)
   for(const [du,len,col] of [[-.09,.15,aqua],[0,.21,citrine],[.09,.14,rose]]){
    tubeSeg([tx+du,1.06,tz],[tx+du,1.06-len,tz],.004,honey,gold,4)
    crystalDrop(tx+du,1.06-len-.035,tz,.026,.042,.024,[col,pureWhite,blush,lilac,col,cream],6)
   }
  }
  // Flush aisle floor polish (y <= 0.009, 100% clear walkable path): rose-opal sheen, curved gold seam & starry velvet runner
  {
   const roseFloor=['#e993b8','#f3acc6','#dfa0cf','#f6bfd0','#d98eb8','#eab0d6']
   for(let i=0;i<8;i++){
    const x0=27.35+i*.76,x1=x0+.76,xm=(x0+x1)/2
    const z0=29.49,z1=30.69,zm=(z0+z1)/2
    const cA=roseFloor[i%6],cB=roseFloor[(i+2)%6],cC=roseFloor[(i+4)%6]
    tri(worldPt(x0,.004,z0),worldPt(x1,.004,z0),worldPt(xm,.004,zm),cA,cB,cC)
    tri(worldPt(x1,.004,z0),worldPt(x1,.004,z1),worldPt(xm,.004,zm),cB,cC,peach)
    tri(worldPt(x1,.004,z1),worldPt(x0,.004,z1),worldPt(xm,.004,zm),cC,cA,blush)
    tri(worldPt(x0,.004,z1),worldPt(x0,.004,z0),worldPt(xm,.004,zm),cA,cB,cC)
   }
   // Sweeping fine curved gold inlaid floor seam leading down the aisle
   const seamPts=Array.from({length:12},(_,i)=>{
    const t=i/11,wx=27.6+t*5.8,wz=29.74+.52*sin(t*PI*.68)
    return [wx,wz]
   })
   for(let i=1;i<seamPts.length;i++){
    const [x0,z0]=seamPts[i-1],[x1,z1]=seamPts[i]
    quad(worldPt(x0,.007,z0-.013),worldPt(x1,.007,z1-.013),worldPt(x1,.007,z1+.013),worldPt(x0,.007,z0+.013),gold,cream,honey,gold)
   }
   // Flush aubergine velvet runner rug with gold border & central 8-point starburst (leading cleanly to Jewelry court)
   const rx0=30.95,rx1=33.42,rz0=29.84,rz1=30.42,rxm=(rx0+rx1)/2,rzm=(rz0+rz1)/2
   quad(worldPt(rx0,.008,rz0),worldPt(rx1,.008,rz0),worldPt(rx1,.008,rz1),worldPt(rx0,.008,rz1),gold,honey,gold,brass)
   quad(worldPt(rx0+.04,.009,rz0+.04),worldPt(rx1-.04,.009,rz0+.04),worldPt(rx1-.04,.009,rz1-.04),worldPt(rx0+.04,.009,rz1-.04),deepPlum,plum,mulberry,deepPlum)
   quad(worldPt(rx0+.08,.0095,rz0+.08),worldPt(rx1-.08,.0095,rz0+.08),worldPt(rx1-.08,.0095,rz1-.08),worldPt(rx0+.08,.0095,rz1-.08),gold,cream,gold,honey)
   quad(worldPt(rx0+.10,.010,rz0+.10),worldPt(rx1-.10,.010,rz0+.10),worldPt(rx1-.10,.010,rz1-.10),worldPt(rx0+.10,.010,rz1-.10),'#34155c','#270f47','#3e196c','#270f47')
   star((u=0,h=0,v=0)=>worldPt(rxm+u,.011+v*.05,rzm+h),.21,honey,8)
   for(const sx of [-.82,.82])star((u=0,h=0,v=0)=>worldPt(rxm+sx+u,.011+v*.05,rzm+h),.07,gold,4)
  }
  finishBatch('Charmstorm · enamel, gel, chrome and six velvet scoops')

  // ---- Pass 2: Right showcase counter, star-halo compact mirror, two upgraded alien dolls & lit boutique shelves -----
  // All north-face additions stay strictly <= z 29.475 (preserving > 1.22 m clear aisle to Charmstorm slab at z 30.71).
  const north=(x,y,z)=>(u=0,h=0,d=0)=>[x-29.25-u,y+h,31.3-z-d]
  // Continuous beveled rose-opal & gold showcase countertop deck capping the y=1.80 wardrobe mirror rim cleanly
  {
   const x0=28.56,x1=32.38,zB=29.02,zF=29.475
   for(let k=0;k<12;k++){
    const a=x0+k*(x1-x0)/12,b=x0+(k+1)*(x1-x0)/12,c1=k%2?'#d658a6':'#e56db6',c2=k%2?'#ff98d4':'#f080c4'
    quad(worldPt(a,1.838,zB),worldPt(b,1.838,zB),worldPt(b,1.838,zF),worldPt(a,1.838,zF),mulberry,berry,c2,c1)
    quad(worldPt(a,1.838,zF),worldPt(b,1.838,zF),worldPt(b,1.792,zF),worldPt(a,1.792,zF),c1,c2,mulberry,plum)
    quad(worldPt(a,1.792,zF+.003),worldPt(b,1.792,zF+.003),worldPt(b,1.766,zF+.003),worldPt(a,1.766,zF+.003),cream,honey,gold,brass)
   }
   // Warm recessed honey-peach under-counter LED light strip illuminating the upper boutique shelves
   quad(worldPt(x0+.04,1.762,29.41),worldPt(x1-.04,1.762,29.41),worldPt(x1-.04,1.762,29.468),worldPt(x0+.04,1.762,29.468),pureWhite,cream,honey,pureWhite)
   // Front-west corner chamfered magenta-and-gold counter return panel
   quad(worldPt(x0,1.838,zB),worldPt(x0,1.838,zF),worldPt(x0,.26,zF),worldPt(x0,.26,zB),berry,rose,plum,deepPlum)
   quad(worldPt(x0-.004,1.838,zF),worldPt(x0-.004,1.838,zF-.035),worldPt(x0-.004,.26,zF-.035),worldPt(x0-.004,.26,zF),honey,gold,brass,gold)
  }
  // Glowing Star-Halo Open Compact Mirror behind the Mint alien (angled directly toward the aisle camera)
  {
   const mx=29.08,my=2.12,mz=29.06
   // Stepped opal-pink & gold hinge pedestal grounded on counter top (y = 1.838)
   rim(top(mx-29.25,1.838,31.3-mz),.24,.12,.042,rose,mulberry,12)
   rim(top(mx-29.25,1.880,31.3-mz),.20,.10,.022,honey,gold,12)
   const mp=(u=0,h=0,d=0)=>[mx-29.25-.92*u-.39*d,my+h,31.3-mz+.39*u-.92*d]
   // 16-sided faceted diamond-cut rose-pink crystal oval mirror frame
   const rOut=oval(mp,.325,.355,-.028,16),rMid=oval(mp,.342,.372,.012,16),rIn=oval(mp,.275,.302,.044,16),rGold=oval(mp,.255,.280,.048,16)
   around(rOut,(a,b,i,j)=>{
    const cA=i%2?rose:pink,cB=i%2?blush:pureWhite
    quad(a,b,rMid[j],rMid[i],mulberry,cA,cB,cA)
    quad(rMid[i],rMid[j],rIn[j],rIn[i],cA,cB,pureWhite,blush)
    quad(rIn[i],rIn[j],rGold[j],rGold[i],gold,cream,honey,brass)
   })
   fan(mp(0,0,-.032),rOut,mulberry,pink)
   // Deep starry midnight-violet mirror well + radiant golden 8-point starburst halo + twinkling stars
   fan(mp(0,0,.049),rGold,'#241158',night)
   star((u=0,h=0,v=0)=>mp(u,h,.052+v*.15),.215,honey,8)
   star((u=0,h=0,v=0)=>mp(u,h,.056+v*.15),.115,pureWhite,8)
   for(let k=0;k<14;k++){
    const a=k*tau/14+.2,rr=.13+.095*(k%2)
    star((u=0,h=0,v=0)=>mp(rr*cos(a)+u,rr*1.08*sin(a)+h,.055+v*.15),k%3?.016:.030,k%2?pureWhite:honey,4)
   }
  }
  // Countertop Couture Accessories: royal gold tiara on plum velvet cushion, violet ribbon bow & far-end opal crystal burst
  {
   // Gold faceted royal tiara on tufted plum pincushion between the two dolls
   const tx=29.85,tz=29.26
   rim(top(tx-29.25,1.838,31.3-tz),.145,.105,.046,mulberry,deepPlum,12)
   rim(top(tx-29.25,1.884,31.3-tz),.138,.098,.012,gold,brassLo,12)
   const ti=(u=0,h=0,d=0)=>[tx-29.25+u,1.896+h,31.3-tz-d]
   for(let k=-2;k<=2;k++){
    const a=k*.42,h=.115-.022*Math.abs(k),x0=.105*sin(a-.18),z0=.075*cos(a-.18),x1=.105*sin(a+.18),z1=.075*cos(a+.18)
    const xm=.112*sin(a),zm=.080*cos(a)
    tri(ti(x0,0,z0),ti(x1,0,z1),ti(xm,h,zm),brass,gold,pureWhite)
    jewel((u=0,h0=0,d=0)=>ti(xm+u,h*.45+h0,zm+.008+d),.016,.018,.012,[aqua,rose,citrine,rose,aqua][k+2],plum,pureWhite,6)
   }
   // Sculpted glossy violet-and-lavender ribbon bow near the Mint alien's boots
   bow3d(north(28.94,1.898,29.34),.135,.075,.044,lavender,amethyst,deepPlum)
   // Sculpted iridescent opal starburst crystal cluster at the far east end of the doll showcase
   const cx=31.48,cz=29.22
   rim(top(cx-29.25,1.838,31.3-cz),.12,.12,.024,gold,plum,10)
   for(let k=0;k<7;k++){
    const a=k*tau/7,h=.26+.12*(k%3)
    const baseA=worldPt(cx+.04*cos(a),1.86,cz+.04*sin(a)),baseB=worldPt(cx+.04*cos(a+1.2),1.86,cz+.04*sin(a+1.2))
    const tip=worldPt(cx+.18*cos(a),1.86+h,cz+.18*sin(a))
    tri(baseA,baseB,tip,[ice,lilac,blush,aqua,pearl,periwinkle,rose][k],pureWhite,amethyst)
   }
  }
  // Five neatly packed two-tier lit boutique showcase shelves below (x 28.58..32.36, y 0.28..1.76, z 29.40..29.475)
  {
   const bayX=[28.60,29.30,30.08,30.86,31.62,32.36]
   const zBk=29.402,zFr=29.472
   // Horizontal champagne-gold beveled shelf decks & glowing warm honey under-shelf light strips
   for(const [y,isMid] of [[.31,false],[.89,true],[1.74,false]]){
    quad(worldPt(bayX[0],y,zBk),worldPt(bayX[5],y,zBk),worldPt(bayX[5],y,zFr),worldPt(bayX[0],y,zFr),mulberry,berry,rose,mulberry)
    quad(worldPt(bayX[0],y,zFr),worldPt(bayX[5],y,zFr),worldPt(bayX[5],y-.028,zFr),worldPt(bayX[0],y-.028,zFr),cream,honey,gold,brass)
    if(isMid)quad(worldPt(bayX[0]+.03,y-.030,zBk+.008),worldPt(bayX[5]-.03,y-.030,zBk+.008),worldPt(bayX[5]-.03,y-.030,zFr-.006),worldPt(bayX[0]+.03,y-.030,zFr-.006),pureWhite,cream,honey,pureWhite)
   }
   // Vertical plum & gold pilaster dividers between the 5 bays
   for(const x of bayX){
    bPrism((u=0,h=0,d=0)=>worldPt(x+u,1.025+h,29.438+d),.042,1.46,.070,gold,mulberry,cream,brassLo)
   }
   // Warm lit satin cubby backings + miniature boutique merchandise in each bay
   for(let k=0;k<5;k++){
    const xa=bayX[k]+.022,xb=bayX[k+1]-.022,xm=(xa+xb)/2
    // Upper cubby warm gold-to-plum lit gradient backing
    quad(worldPt(xa,1.72,zBk),worldPt(xb,1.72,zBk),worldPt(xb,.90,zBk),worldPt(xa,.90,zBk),'#88425e','#9e4d6c','#3e1549','#32103d')
    // Lower cubby warm lit gradient backing
    quad(worldPt(xa,.86,zBk),worldPt(xb,.86,zBk),worldPt(xb,.32,zBk),worldPt(xa,.32,zBk),'#7c3956','#924565','#341140','#260c32')
    // Helper: miniature ruffled doll dress on a curved gold hanger hanging from brass rail
    const miniDress=(cx,railY,cHi,cMid,cLo,tiers=3,isCoat=false)=>{
     tubeSeg(worldPt(xa+.02,railY,29.436),worldPt(xb-.02,railY,29.436),.008,cream,gold,6)
     const hp=north(cx,railY-.035,29.438)
     band(oval(hp,.024,.028),oval(hp,.017,.021,.005),gold,pureWhite,8)
     tubeSeg(worldPt(cx,railY-.06,29.438),worldPt(cx-.14,railY-.11,29.438),.007,gold,cream,5)
     tubeSeg(worldPt(cx,railY-.06,29.438),worldPt(cx+.14,railY-.11,29.438),.007,gold,cream,5)
     const dp=north(cx,railY-.26,29.442)
     // Bodice & puffed sleeves
     for(const s of [-1,1]){
      jewel((u=0,h=0,d=0)=>dp(s*.135+u,.115+h,.004+d),.048,.052,.022,cMid,cLo,cHi,6)
      quad(dp(0,.155,.006),dp(s*.105,.142,.008),dp(s*.085,.015,.014),dp(0,.015,.016),cHi,cMid,cMid,cLo)
     }
     if(isCoat){
      // Tailored lapel coat-dress + gold buttons
      for(const s of [-1,1])tri(dp(0,.155,.018),dp(s*.068,.145,.020),dp(s*.024,.065,.022),pureWhite,cHi,cMid)
      for(const by of [.095,.055,.015])jewel((u=0,h=0,d=0)=>dp(u,by+h,.022+d),.011,.011,.007,gold,brassLo,pureWhite,5)
     }else{
      star3d((u=0,h=0,d=0)=>dp(u,.078+h,.020+d),.030,.008,pureWhite,honey,gold,5)
     }
     // Layered angular ruffled skirt tiers
     for(let t=0;t<tiers;t++){
      const ty=.015-t*.088,tw=.115+t*.052,bw=.158+t*.060,th=.102,zd=.014+t*.004
      for(let j=0;j<6;j++){
       const u0=(j-3)/3,u1=(j-2)/3
       const colA=j%2?cHi:cMid,colB=j%2?pureWhite:cLo
       quad(dp(u0*tw,ty,zd),dp(u1*tw,ty,zd),dp(u1*bw,ty-th-(j%2?.018:0),zd+.012),dp(u0*bw,ty-th-((j+1)%2?.018:0),zd+.012),cMid,colA,colB,colA)
      }
     }
    }
    // Helper: pair of sculpted glittery miniature doll boots on a gold riser
    const miniBoots=(cx,by,cHi,cMid,cLo,sc=1)=>{
     bPrism((u=0,h=0,d=0)=>worldPt(cx+u,by+.028*sc+h,29.438+d),.34*sc,.052*sc,.062*sc,gold,brassLo,cream,plum)
     for(const s of [-1,1]){
      const bx=cx+s*.085*sc,bp=north(bx,by+.056*sc,29.442)
      bPrism((u=0,h=0,d=0)=>bp(u,.020*sc+h,.006+d),.098*sc,.040*sc,.046*sc,gold,brassLo,honey,plum)
      bPrism((u=0,h=0,d=0)=>bp(u,.125*sc+h,d),.082*sc,.175*sc,.040*sc,cMid,cLo,cHi,plum)
      bPrism((u=0,h=0,d=0)=>bp(u,.205*sc+h,.002+d),.088*sc,.026*sc,.044*sc,honey,gold,pureWhite,brassLo)
      star3d((u=0,h=0,d=0)=>bp(u,.12*sc+h,.026*sc+d),.024*sc,.008*sc,pureWhite,citrine,gold,5)
     }
    }
    // Helper: adorable jeweled alien-face or clasp keep purse
    const miniPurse=(cx,py,bodyC,trimC,isAlien=true)=>{
     const pp=north(cx,py,29.440)
     const out=strip((u,h)=>pp(u,h,0),.112,.092,.030),fr=strip((u,h)=>pp(u,h,.034),.098,.080,.026)
     band(out,fr,trimC,bodyC)
     fan(pp(0,0,.036),fr,bodyC,trimC)
     if(isAlien){
      // Mint alien face medallion + dark eyes + gold zipper stars
      jewel((u=0,h=0,d=0)=>pp(u,-.008+h,.038+d),.054,.044,.012,mint,sea,pureWhite,8)
      for(const s of [-1,1]){
       tri(pp(s*.042,.005,.046),pp(s*.075,.026,.044),pp(s*.046,-.018,.045),mint,pureWhite,sea)
       jewel((u=0,h=0,d=0)=>pp(s*.020+u,-.004+h,.050+d),.011,.014,.005,night,night,pureWhite,5)
      }
      for(const sx of [-.055,0,.055])star((u=0,h=0,d=0)=>pp(sx+u,.052+h,.040+d),.014,honey,4)
     }else{
      band(oval((u=0,h=0,d=0)=>pp(u,.092+h,.016+d),.048,.046),oval((u=0,h=0,d=0)=>pp(u,.092+h,.016+d),.036,.034,.008),gold,cream,8)
      heart((u=0,h=0,d=0)=>pp(u,.005+h,.042+d),.036)
     }
    }
    // Helper: sculpted iridescent star-wing hairpin
    const wingPin=(cx,py,cA,cB)=>{
     const wp=north(cx,py,29.442)
     for(const s of [-1,1]){
      tri(wp(0,0,.010),wp(s*.105,.068,.018),wp(s*.076,-.022,.014),pureWhite,cA,cB)
      tri(wp(0,0,.010),wp(s*.076,-.022,.014),wp(s*.048,-.056,.012),cB,rose,plum)
     }
     star3d((u=0,h=0,d=0)=>wp(u,.005+h,.020+d),.026,.008,pureWhite,honey,gold,5)
    }

    if(k===0){
     // Bay 1 (nearest right): Glitter platform boots on upper riser; star-wing hairpins + amethyst-star pearl earrings below
     miniBoots(xm,.94,ice,lilac,amethyst,1.12)
     bPrism((u=0,h=0,d=0)=>worldPt(xm+u,.46+h,29.436+d),.58,.24,.058,berry,mulberry,rose,deepPlum)
     wingPin(xm-.13,.66,aqua,lilac)
     for(const s of [-1,1]){
      const ex=xm+.13+s*.07
      tubeSeg(worldPt(ex,.78,29.442),worldPt(ex,.58,29.442),.005,gold,cream,4)
      star3d(north(ex,.71,29.446),.036,.012,pureWhite,amethyst,pink,5)
      jewel(north(ex,.60,29.446),.024,.026,.018,pearl,lavender,pureWhite,8)
     }
    }else if(k===1){
     // Bay 2: Ruffled lavender-periwinkle comet doll dress on hanger + two jeweled alien-face zip purses below
     miniDress(xm,1.62,lavender,periwinkle,amethyst,3,false)
     miniPurse(xm-.17,.54,rose,pink,true)
     miniPurse(xm+.17,.54,amethyst,mulberry,true)
    }else if(k===2){
     // Bay 3: Ruffled butter-yellow doll coat-dress on hanger + jeweled rose handbag, tiny coral boots & wing pin below
     miniDress(xm,1.62,cream,citrine,gold,2,true)
     miniPurse(xm-.17,.54,pink,gold,false)
     miniBoots(xm+.14,.34,peach,coral,mulberry,.78)
     wingPin(xm,.74,citrine,aqua)
    }else if(k===3){
     // Bay 4: Ruffled coral-peach tiered party dress on hanger + aqua keep purse, star compact & tiny amethyst boots below
     miniDress(xm,1.62,peach,coral,berry,3,false)
     miniPurse(xm-.16,.54,teal,aqua,true)
     miniBoots(xm+.15,.34,lavender,amethyst,deepPlum,.78)
     star3d(north(xm,.74,29.445),.038,.010,pureWhite,honey,gold,5)
    }else{
     // Bay 5: Iridescent mint-and-rose star dress on hanger + paired star-wing hairpins & mini jeweled purses below
     miniDress(xm,1.62,ice,mint,teal,3,false)
     miniPurse(xm-.16,.54,gold,citrine,false)
     miniPurse(xm+.16,.54,lavender,amethyst,true)
     wingPin(xm,.74,rose,aqua)
    }
   }
  }
  // Two distinct, adorable sparkling alien fashion dolls on stepped gold turntable stands
  for(let i=0;i<2;i++){
   const opal=i===1,X=opal?30.40:29.36,Z=opal?29.16:29.22,S=opal?.86:1
   const dx=opal?.28:.42,dz=Math.sqrt(1-dx*dx),skin=opal?'#f8eaff':'#73ffd0',shade=opal?'#a47ed8':'#078e95'
   const point=(u,h,d)=>[X-29.25+S*(-dx*u-dz*d),1.90+S*h,31.3-Z+S*(dz*u-dx*d)]
   const doll=(x,y,z)=>(u=0,h=0,d=0)=>point(x+u,y+h,z+d)
   const gem=(x,y,z,w,h,d,c,lo=plum,n=8)=>jewel(doll(x,y,z),w,h,d,c,lo,pureWhite,n)
   // Stepped gold-and-velvet turntable stand grounded cleanly on countertop (y = 1.838..1.90)
   const base=top(X-29.25,1.838,31.3-Z)
   rim(base,.225,.162,.024,brass,brassLo,14)
   rim(top(X-29.25,1.862,31.3-Z),.212,.152,.020,mulberry,plum,14)
   rim(top(X-29.25,1.882,31.3-Z),.205,.148,.018,honey,gold,14)
   fan(base(0,0,.063),oval(base,.184,.132,.063,12),plum,'#a74b7d')
   // Legs, sparkling boots & Opaline's flowing glacial-aqua cape
   for(const s of [-1,1]){
    gem(s*.058,.127,0,.037,.111,.047,skin,shade)
    gem(s*.062,.049,.018,.054,.054,.080,opal?gold:'#9d1abd',opal?brassLo:plum)
    bPrism(doll(s*.062,.012,.018),.084,.024,.128,gold,brassLo,honey,plum)
    star(doll(s*.061,.068,.085),.024,honey)
    if(opal){
     tri(point(s*.055,.306,-.042),point(s*.185,.142,-.048),point(s*.052,.098,.062),pureWhite,aqua,shade)
     tri(point(s*.055,.306,-.042),point(s*.142,.188,-.072),point(s*.185,.142,-.048),ice,lavender,amethyst)
    }
   }
   // Double-tiered ruffled skirt (Mint alien: hot-magenta & coral-orange ruffled tutu; Opaline: iridescent aqua-pearl flare)
   const pleats=(y,r)=>ring(12,(t,k)=>point(r*sin(t),y-.026*(k%2),r*cos(t)))
   const hem=pleats(.196,.168),waist=pleats(.250,.074)
   band(hem,pleats(.168,.148),gold,opal?pureWhite:'#ff7222')
   around(hem,(a,b,j,k)=>quad(a,b,waist[k],waist[j],j%2?pureWhite:mulberry,opal?aqua:pink,opal?periwinkle:rose,j%2?blush:plum))
   if(!opal){
    const hem2=pleats(.214,.148)
    around(hem2,(a,b,j,k)=>quad(a,b,waist[k],waist[j],j%2?blush:pink,rose,pink,mulberry))
   }
   // Fitted bodice: Mint alien = striped gold-citrine, magenta & ink-plum; Opaline = pearl-white with saffron origami collar
   const shirt=(h,r)=>ring(8,t=>point(sin(t)*r,h,cos(t)*r))
   for(let j=0;j<4;j++){
    const c=opal?(j<3?pearl:gold):[pink,citrine,night,citrine][j]
    const c2=opal?(j<3?ice:honey):[rose,gold,plum,honey][j]
    band(shirt(.232+j*.028,.072+j*.006),shirt(.260+j*.028,.078+j*.006),c,c2)
   }
   if(opal){
    // Folded saffron-gold origami collar + tiny pearl belt chain
    for(const s of [-1,1])tri(point(0,.334,.068),point(s*.108,.318,.042),point(s*.042,.266,.088),cream,gold,citrine)
    for(let k=-2;k<=2;k++)gem(k*.028,.235,.074,.010,.010,.008,pearl,gold,5)
   }
   star3d(doll(0,.284,.092),.052,.014,pureWhite,opal?gold:citrine,gold,5)
   // Tiny iridescent faceted fairy wings on Mint alien's upper back!
   if(!opal){
    for(const s of [-1,1]){
     // Upper fairy wing lobe
     tri(point(s*.042,.298,-.062),point(s*.215,.392,-.115),point(s*.185,.285,-.098),pureWhite,ice,aqua)
     tri(point(s*.042,.298,-.062),point(s*.185,.285,-.098),point(s*.105,.258,-.082),blush,lavender,lilac)
     // Lower fairy wing lobe
     tri(point(s*.038,.272,-.060),point(s*.158,.256,-.092),point(s*.128,.182,-.082),ice,blush,rose)
    }
   }
   // Arms, puff shoulders, stacked rainbow bangles & Opaline's rainbow crystal hand-fan
   for(const s of [-1,1]){
    const wave=(opal?-1:1)===s,hand=doll(s*(wave?.226:.156),wave?.414:.218,.069)
    gem(s*.092,.298,.004,.054,.054,.054,opal?gold:citrine,opal?brassLo:pink)
    const wrist=(d,r)=>ring(6,t=>point(s*(.092+d*(wave?.136:.065))+r*cos(t)*.65,.301+d*(wave?.114:-.084)+r*cos(t)*(wave?-.76*s:.76*s),.009+d*.06+r*sin(t)))
    band(wrist(0,.034),wrist(1,.027),shade,skin)
    jewel(hand,.035,.038,.038,skin,shade)
    if(wave){
     for(let k=0;k<4;k++)band(wrist(.37+.126*k,.046),wrist(.485+.126*k,.046),[pink,citrine,aqua,lilac][k],k%2?gold:pureWhite)
     if(!opal){
      // Dangling mini faceted fairy/butterfly charm from Mint alien's wrist
      for(const bs of [-1,1])tri(point(s*.174,.352,.098),point(s*.174+bs*.034,.368,.102),point(s*.174+bs*.024,.328,.098),pureWhite,lilac,aqua)
     }else{
      // 5-blade iridescent rainbow crystal fan held in Opaline's hand
      for(let k=-2;k<=2;k++){
       const t=k*.34-.35,c=[pink,citrine,emerald,aqua,amethyst][k+2]
       const a=hand(),b=hand(.162*sin(t),.162*cos(t)),l=hand(.098*sin(t-.18),.098*cos(t-.18)),r=hand(.098*sin(t+.18),.098*cos(t+.18))
       tri(a,l,b,shade,c,pureWhite);tri(a,r,b,c,pureWhite,c)
      }
     }
    }
   }
   // Sculpted faceted head, expressive alien eyes, blush cheeks & hair/ear-fins
   const profile=[[.338,.047,.061],[.393,.142,.124],[.486,.174,.143],[.558,.138,.118],[.592,.058,.070]]
   const head=([h,w,d])=>ring(12,t=>point(w*sin(t),h,d*cos(t)))
   for(let k=1;k<profile.length;k++){
    const lo=head(profile[k-1]),hi=head(profile[k])
    around(lo,(a,b,j,l)=>quad(a,b,hi[l],hi[j],k===1?shade:skin,k===1?shade:skin,k>2&&j%3===0?pureWhite:skin,k===4?pureWhite:skin))
   }
   fan(point(0,.606,0),head(profile[4]),pureWhite,skin)
   fan(point(0,.341,0),head(profile[0]),shade)
   for(const s of [-1,1]){
    const eye=doll(.071*s,.455,.132)
    if(s<0||opal){
     const iris=opal?gold:'#b5228c',height=opal?.028:.056
     jewel(eye,.048,height,.017,plum,night,night)
     gem(s*.071,.451,.149,.032,height*.74,.007,iris,night)
     gem(s*.068,.457,.155,.019,height*.50,.005,night,night,6)
     fan(eye(-.01,.012,.033),oval(eye,.012,.013,.034,4).map(([x,y,z])=>[x-.004,y+.012,z-.009]),pureWhite)
    }else{
     tri(eye(-.044,-.014,.012),eye(.006,.018,.014),eye(.052,.007,.010),night)
     tri(eye(.006,.018,.014),eye(.052,.007,.010),eye(.066,.036,.009),night)
    }
    gem(s*.104,.412,.106,.026,.012,.008,blush,pink,6)
    if(!opal){
     // Pointed elfin mint ear fins + faceted twin violet puff buns with golden stars + curved feeler antennae
     const tip=point(s*.232,.498,0),ear=point(s*.146,.474,.04)
     tri(ear,tip,point(s*.158,.402,.042),pureWhite,skin,shade)
     tri(ear,point(s*.210,.483,.01),point(s*.164,.429,.038),pink,pureWhite,blush)
     gem(s*.142,.554,-.038,.096,.100,.090,'#8421ce',mulberry,10)
     star3d(doll(s*.150,.574,.052),.044,.012,pureWhite,honey,gold,5)
     const root=point(s*.035,.562,.055),bend=point(s*.068,.670,.034),end=point(s*.118,.692,.023)
     quad(root,point(s*.048,.562,.060),point(s*.078,.664,.037),bend,skin,shade,pureWhite,skin)
     tri(bend,point(s*.078,.664,.037),end,pureWhite,skin,lime)
     gem(s*.118,.692,.023,.021,.021,.022,honey,gold,6)
    }else{
     // Sleek pearl-white Opaline's fanned rainbow crystal ear-fin hair flanking both sides of her head!
     const finCols=[pink,citrine,emerald,aqua,amethyst]
     for(let f0=0;f0<5;f0++){
      const ang=-.45+f0*.36,len=.145+.035*(f0%2),cF=finCols[f0]
      const r0=point(s*.138,.472+.018*f0,-.012),r1=point(s*.132,.448+.016*f0,.010)
      const ft=point(s*(.145+len*cos(ang)),.485+len*sin(ang),-.045-.012*f0)
      tri(r0,r1,ft,pearl,cF,pureWhite)
     }
    }
   }
   tri(point(-.035,.399,.132),point(.035,.400,.132),point(.002,.373,.121),plum,night,pink)
   if(opal){
    // Swept-back iridescent pearl droplet crest + three gold forehead pips
    const crest=[[0,.538,.014],[.086,.640,-.042],[.178,.592,-.054],[.200,.362,-.064]]
    const section=([u,h,v],k)=>ring(6,t=>point(u+.052*cos(t),h+.045*sin(t)*k,v+.054*sin(t)))
    for(let k=1;k<3;k++)band(section(crest[k-1],k-1),section(crest[k],k),k===1?skin:aqua,pureWhite)
    fan(point(...crest[3]),section(crest[2],2),shade,[skin,pureWhite,lilac,aqua])
    for(let k=-1;k<=1;k++)gem(k*.028,.538-.018*Math.abs(k),.135,.010,.012,.009,gold)
   }
  }
  finishBatch('Charmstorm · compact and dress-up charms')

  // ---- Pass 2: Overhead iridescent faceted prism-ribbon ceiling canopy + twin crystal & brass chandeliers (+1 draw call)
  {
   // Sweeping backlit faceted opal kite ribbons streaming overhead in forced perspective along Charmstorm aisle
   // Strictly above y >= 3.68 and clear of Bohemian Blends (x >= 30.96, z <= 29.10) & Charmstorm Studio sign (y <= 2.63).
   const opalRib=[ice,aqua,periwinkle,lilac,blush,peach,honey,pureWhite]
   const opalLo=['#46a8e8','#5266d8','#7f3ec4','#b8368f','#d95b96','#e88c68','#7f6ce0','#42c2d8']
   const prismWave=(x0,x1,z0,z1,yBase,amp,nx,nz,phase)=>{
    const pt=(i,j)=>{
     const u=i/nx,v=j/nz,wx=x0+(x1-x0)*u,wz=z0+(z1-z0)*v
     const fold=(j%2?.18:-.14)*sin(PI*u+.4)+amp*sin(u*PI*2.2+phase)*(.45+.55*sin(PI*v))
     const wy=yBase+fold+(i%2?.09:-.07)*sin(PI*v)
     return worldPt(wx,wy,wz)
    }
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
     const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1)
     const idx=(i*2+j+phase)%opalRib.length,idx2=(idx+2)%opalRib.length
     const hi=(i+j)%3===0?pureWhite:opalRib[idx]
     tri(a,b,c,opalRib[idx],hi,opalLo[idx2])
     tri(a,c,d,opalLo[idx],opalRib[idx2],(i+j)%4===0?pureWhite:opalRib[(idx+4)%opalRib.length])
    }
    // Deep mulberry-plum edge ribs + tiny gilt diamond clasps along ribbon boundaries
    for(const j of [0,nz]){
     for(let i=0;i<nx;i++){
      const a=pt(i,j),b=pt(i+1,j)
      tubeSeg([a[0],a[1]+.02,a[2]],[b[0],b[1]+.02,b[2]],.026,deepPlum,mulberry,5)
      if(i%2===0)jewel((u=0,h=0,v=0)=>[a[0]+u,a[1]-.015+h,a[2]+v],.045,.032,.038,gold,brassLo,pureWhite,6)
     }
    }
   }
   // Primary dramatic prism canopy wave sweeping directly over the Charmstorm aisle
   prismWave(27.4,34.4,29.52,32.45,4.18,.34,11,4,0)
   // Secondary flanking prism wave over the near right boutique (strictly west of Bohemian Blends at x 30.96)
   prismWave(27.2,30.72,27.85,29.38,4.08,.26,6,3,3)
   // Distant deeper prism wave stepping higher toward the Jewelry court
   prismWave(31.2,35.6,29.55,32.75,4.62,.24,7,3,5)
   // Two glowing electric-cyan architectural cove light slits tucked between dark soffit bands (matching 06.png upper ceiling)
   for(const [x0,x1,y,z] of [[28.4,31.2,3.88,31.95],[30.6,33.4,4.28,31.82]]){
    quad(worldPt(x0,y,z-.06),worldPt(x1,y+.08,z-.06),worldPt(x1,y+.08,z+.06),worldPt(x0,y,z+.06),aqua,pureWhite,ice,aqua)
   }
   // Twin delicate multi-tier faceted crystal & brass chandeliers hanging cleanly overhead above the open aisle
   for(const [cx,cy,cz,R,N,ceilY] of [
    [31.05,3.16,30.72,.56,16,4.55],   // Hero multi-tier chandelier over Charmstorm aisle
    [33.35,3.22,30.88,.38,12,4.72]    // Smaller receding sister chandelier toward Jewelry court
   ]){
    const big=R>.45,o=worldPt(cx,cy,cz),topO=worldPt(cx,ceilY,cz)
    // Turned brass ceiling medallion + slender central stem
    rim(top(o[0],ceilY,o[2]),big?.14:.10,big?.14:.10,.032,brass,brassLo,12)
    tubeSeg(topO,[o[0],cy-.18,o[2]],big?.012:.009,gold,cream,6)
    // 6 slender brass suspension spokes fanning to main hoop + upper crown ring
    const uR=R*.52,uY=cy+(big?.28:.21)
    for(let s=0;s<6;s++){
     const a=s*tau/6+.26
     const mainP=[o[0]+R*cos(a),cy+.03,o[2]-R*sin(a)],upP=[o[0]+uR*cos(a),uY,o[2]-uR*sin(a)]
     tubeSeg([o[0],ceilY-.04,o[2]],upP,.006,gold,cream,5)
     tubeSeg(upP,mainP,.006,cream,gold,5)
    }
    // Helper for double-beveled golden hoop ring
    const hoopRing=(rad,h,thick,ht,segs=24)=>{
     const rO=ring(segs,t=>[o[0]+(rad+thick)*cos(t),h-ht,o[2]-(rad+thick)*sin(t)])
     const rT=ring(segs,t=>[o[0]+(rad+thick)*cos(t),h+ht,o[2]-(rad+thick)*sin(t)])
     const rI=ring(segs,t=>[o[0]+(rad-thick)*cos(t),h+ht,o[2]-(rad-thick)*sin(t)])
     const rB=ring(segs,t=>[o[0]+(rad-thick)*cos(t),h-ht,o[2]-(rad-thick)*sin(t)])
     band(rO,rT,brass,honey);band(rT,rI,cream,gold);band(rI,rB,gold,brassLo);band(rB,rO,brassLo,gold)
    }
    hoopRing(R,cy,.022,big?.036:.028,24)
    hoopRing(uR,uY,.015,big?.022:.018,18)
    // Upper tier mini crystal prism drops
    const dropPalette=[[ice,aqua,pureWhite,lilac],[rose,blush,pureWhite,amethyst],[lilac,periwinkle,pureWhite,ice],[citrine,honey,pureWhite,rose]]
    for(let k=0;k<8;k++){
     const a=k*tau/8+.2,px=o[0]+uR*cos(a),pz=o[2]-uR*sin(a),len=big?.11:.08
     tubeSeg([px,uY-.02,pz],[px,uY-len,pz],.003,gold,cream,4)
     crystalDrop(px,uY-len-.035,pz,big?.030:.022,big?.062:.046,big?.030:.022,dropPalette[k%4],6)
    }
    // Main hoop finials, graduated faceted crystal prism drops & looped pearl festoons
    for(let k=0;k<N;k++){
     const a=k*tau/N,an=(k+1)*tau/N,px=o[0]+R*cos(a),pz=o[2]-R*sin(a)
     const len=(big?.13:.095)+(k%3)*(big?.055:.038)
     tubeSeg([px,cy-.03,pz],[px,cy-len,pz],.0035,gold,honey,4)
     crystalDrop(px,cy-len-(big?.048:.035),pz,big?.044:.032,big?.098:.072,big?.044:.032,dropPalette[k%4],6)
     // Tiny vertical brass crown pip on upper rim
     jewel((u=0,h=0,v=0)=>[px+u,cy+(big?.058:.044)+h,pz+v],.014,.024,.014,honey,brass,pureWhite,5)
     // Looped pearl & blush bead festoon swag between adjacent rim drops
     if(k%2===0)for(let m=1;m<6;m++){
      const t=m/6,ang=a+(an-a)*2*t,sag=(big?.125:.088)*sin(t*PI)
      jewel((u=0,h=0,v=0)=>[o[0]+R*cos(ang)+u,cy-.035-sag+h,o[2]-R*sin(ang)+v],.013,.014,.013,m%2?pearl:blush,lilac,pureWhite,5)
     }
    }
    // Radiant central 3D faceted 6-point opal-violet-and-white crystal star gem twinkling at chandelier core!
    const starY=cy-(big?.26:.20)
    const starR=big?.19:.13,starD=big?.065:.045
    // Crossed perpendicular 3D crystal starburst planes so it gleams brightly from any aisle angle
    star3d((u=0,h=0,v=0)=>[o[0]+u,starY+h,o[2]+v],starR,starD,pureWhite,blush,amethyst,6)
    star3d((u=0,h=0,v=0)=>[o[0]+v,starY+h,o[2]+u],starR,starD,pureWhite,ice,aqua,6)
    crystalDrop(o[0],starY-starR*.92,o[2],big?.042:.030,big?.095:.068,big?.042:.030,[ice,pureWhite,blush,amethyst,aqua,pureWhite],6)
   }
  }
  finishBatch('Charmstorm · prism canopy and crystal chandeliers')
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
 // Pass 2: sculpted faceted obsidian crest + Fresnel highlights enveloping the Nightsilk standing wave,
 // glowing backlit teal-lime collar, beveled steel-violet chassis & bright Mondomold plaque, glowing mold trays,
 // expressive lilac/amber operator with forehead brass goggles & brass ladle live pour, enriched Mutation Station
 // backdrop shelves, overhead dripping lime inspection pipe & warm amber caged lamps, and flush floor sheen.
 // u (local x) goes south along the trough, v (local z) west toward the spectator.
 // Crossing plate begins at u=2.25, wet well ends at v=±.65; north turn and Nightsilk run remain 100% clear.
 {
  const base=frame(-31.07,0,34.3,PI), tau=PI*2, rand=rng(6207)
  const ink=0x130d2c,black=0x080518,obsidian=0x050310,petrol=0x174470,grape=0x5d3b85,plumHi=0x7a3eb5,slate=0x64789c,
    teal=0x15a8b2,mint=0x5effec,cyan=0x28f6ff,emerald=0x16e896,blue=0x1488ff,ice=0xdcfcff,silver=0xb2c8e4,cream=0xfff0c4,
    orange=0xff7f1e,amber=0xff9c24,honey=0xffd22c,gold=0xffb828,brass=0xde9824,brassLo=0x824c14,peach=0xffb46c,
    coral=0xf54464,pink=0xff1f92,magenta=0xff34cc,lime=0xd8ff1a,violet=0x763cd6,lilac=0xc482ff,orchid=0xe4b8ff,white=0xfffef8
  // Opaque facets share `solid`, translucent lenses/jars share `glass`, and backlit halos/cones share `glow` (+1 draw call).
  const solid={pos:[],rgb:[]},glass={pos:[],rgb:[]},glow={pos:[],rgb:[]},colours=new Map()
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
   const j=(i+1)%r.length,k=facets ? .80+.16*cos((i+.5)*tau/r.length-1.45)+.04*sin(i*4) : 1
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
  const candy=[[lime,0xf2ff8a],[pink,0xff9ad6],[cyan,ice]]
  const resin=(pts,twist=.55)=>sweep(pts,9,twist,k=>{
   const [A,B]=candy[Math.floor(k/3)]
   return k%3===0?[B,A]:k%3===1?[A,A]:[A,B]
  })

  // ---- 1. CHUNKY BEVELED STEEL-VIOLET INDUSTRIAL PLINTH (12 existing sump faces, exact footprint) ---------------------
  const top=table(0,0,0), bezel=1.7*cos(PI/12)
  for(let i=0;i<12;i++){
   const a=(i+.5)*PI/6,side=eyePlane((bezel+.004)*sin(a),.204,(bezel+.004)*cos(a),a)
   const deck=(u,v,y)=>side(u,y-.204,v-bezel-.004)
   const light=[0x7d4b96,0x9d447c,0x524584,0x3c6f92][i%4]
   const midCol=[0x462a68,0x5c2b6e,0x342a5e,0x274c6b][i%4]
   // Beveled armored side wall with rich violet-indigo to steel-magenta gradient
   quad(side(-.424,-.182),side(.424,-.182),side(.424,.178),side(-.424,.178),ink,midCol,light,grape)
   // Upper & lower chunky beveled steel trim rails + glowing electric-cyan floor-grate under-lip
   quad(side(-.420,-.164,.006),side(.420,-.164,.006),side(.420,-.134,.006),side(-.420,-.134,.006),cyan,teal,mint,cyan)
   quad(side(-.420,.144,.006),side(.420,.144,.006),side(.420,.174,.006),side(-.420,.174,.006),slate,silver,cream,slate)
   // Chamfered top deck plates catching warm amber & cool cyan bounce
   const outer=bezel+.004
   quad(deck(-.424,outer,.382),deck(.424,outer,.382),deck(.270,1,.384),deck(-.270,1,.384),light,i%2?slate:petrol,grape,plumHi)
   // Gleaming corner brass hex bolts & glowing status pips
   for(const s of [-1,1]){
    const q=side(s*.352,.112,.008)
    egg(side(s*.352,.112,.003),.030,.030,.010,slate,silver,ink,6)
    egg(q,.022,.022,.022,brass,cream,brassLo,6)
    egg(side(s*.352,-.098,.006),.018,.018,.016,brass,honey,brassLo,6)
   }
   // Mottled industrial paint flecks (mango-amber, magenta, cyan-steel)
   for(let j=0;j<9;j++){
    const x=rand()*.74-.37,y=rand()*.26-.13
    tri(side(x,y,.005),side(x+.009,y+.016,.005),side(x+.015+rand()*.028,y+.004,.005),[orange,magenta,slate][j%3])
   }
   if(i===1){
    // Hero front face directly toward camera: BRIGHT torn-cream 'Mondomold' plaque + vivid teal spiral mold & pink coil
    const p=side(-.055,.006,.026)
    const plaque=eyePlane(...p,a)
    panel(plaque,.356,.116,.012,.028,0x341650,ink,plumHi)
    panel(eyePlane(...side(-.055,.006,.035),a),.334,.100,.014,.024,cream,peach,white)
    for(let j=0;j<24;j++){
     const x=rand()*.60-.3,s=j%2?-1:1
     tri(plaque(x,s*.098,.024),plaque(x+.014,s*(.082-rand()*.012),.024),plaque(x+.028,s*.104,.024),j%3?white:cream)
    }
    frame(...base.at(...side(-.055,.008,.054)),PI+a).plate('mondoword',760,170,mondoWord,0,0,0,.65,.19)
    // Teal spiral stamp + plump hot-pink extruded clay coil curling beneath the plaque
    const stamp=eyePlane(...side(.336,.016,.026),a)
    lathe(stamp,[[0,.098,.098,ink],[.022,.098,.098,teal],[.034,.090,.090,mint],[.040,.080,.080,0x065c6b]])
    coil(stamp,.070,.019,cyan,.044)
    sweep([[...stamp(0,-.072,.044),.023,teal],[...stamp(-.062,-.082,.050),.025,pink],[...stamp(-.096,-.066,.060),.025,magenta],[...stamp(-.154,-.100,.072),.023,pink],[...stamp(-.142,-.138,.076),.017,coral]])
   }else if(i===0){
    // Front-left face: 3 vivid glowing translucent resin cartridges (hot-pink, neon-lime, electric-cyan) + chrome caps & brass pips
    panel(side,.354,.152,.014,.034,0x221442,ink,silver)
    const vialCols=[[pink,magenta,0xffa6de],[lime,emerald,0xf6ff98],[cyan,blue,ice]]
    for(const k of [-1,0,1]){
     const point=(y,d=.016)=>side(k*.164,y,d)
     const [A,B,H]=vialCols[k+1]
     const pot=(x,h,y)=>side(k*.164+x,y,.014-.65*h)
     lathe(pot,[[-.134,.068,.068,slate],[-.104,.078,.078,silver],[-.088,.066,.066,A],[.084,.066,.066,B],[.098,.078,.078,silver],[.134,.068,.068,white]],10)
     for(let j=0;j<2;j++){
      const arc=t=>pot(.068*cos(t),.068*sin(t),-.086+.082*j+.075*t/PI)
      for(let s=0;s<7;s++){
       const m=arc(-s*PI/7),n=arc(-(s+1)*PI/7)
       m[1]+=.074;n[1]+=.074
       quad(m,n,[n[0],n[1]+.022,n[2]],[m[0],m[1]+.022,m[2]],H,A,white,H)
      }
     }
     rod(point(-.076,.062),point(.082,.062),.008,white,ice,.005,4)
     egg(point(.148,.024),.014,.014,.014,k===0?lime:k<0?pink:cyan,white,brass,5)
    }
   }else if(i!==2){
    // Side industrial diagnostic vents & glowing amber/emerald status pips
    for(let j=-2;j<=2;j++)quad(side(j*.115-.038,-.055,.007),side(j*.115+.017,-.055,.007),side(j*.115+.039,.055,.007),side(j*.115-.017,.055,.007),ink,petrol,j===0?emerald:cyan,teal)
    for(const sx of [-.24,0,.24])egg(side(sx,.112,.010),.014,.014,.012,sx===0?lime:amber,white,brassLo,5)
   }
  }

  // ---- 2. GLEAMING TURQUOISE ROTARY LIVE POUR COLLAR + BACKLIT TEAL-LIME RING + COOLANT COILS -------------------------
  // Seated flush over the near sump (r 0.78..1.14, y 0.38..0.58)
  const ring=(r,h,n=36)=>oval(top,r,r,h,n)
  band(ring(.76,.442),ring(.84,.462),lime,cyan)
  band(ring(.835,.462),ring(.848,.530),teal,mint,true)
  band(ring(.848,.530),ring(.874,.552),white,cyan,true)
  band(ring(.874,.552),ring(1.045,.552),petrol,silver,true)
  // Glowing emerald-to-cyan braided coolant coil wrapped cleanly around the outer base collar groove
  {
   const coilPts=Array.from({length:37},(_,i)=>{
    const a=i*tau/36
    return [1.072*sin(a),.408+.010*sin(a*6),1.072*cos(a),.024,i%3===0?emerald:i%3===1?cyan:mint]
   })
   sweep(coilPts,6)
   for(let i=0;i<12;i++){
    const a=i*PI/6
    egg([1.084*sin(a),.412,1.084*cos(a)],.028,.026,.028,brass,cream,brassLo,6)
   }
  }
  for(let i=0;i<16;i++){
   const a=i*PI/8,point=(t,r,y)=>[r*sin(a+t),y,r*cos(a+t)]
   const enamel=i%2===0?0x1ed4c8:0x149eb0
   const hiTop=i%2===0?mint:ice
   for(let j=0;j<3;j++){
    const t=-.188+j*.125,u=t+.125
    quad(point(t,1.046,.390),point(u,1.046,.390),point(u,1.046,.536),point(t,1.046,.536),petrol,teal,enamel,mint)
    quad(point(t,1.046,.536),point(u,1.046,.536),point(u,1.024,.572),point(t,1.024,.572),enamel,mint,hiTop,enamel)
    quad(point(t,1.024,.572),point(u,1.024,.572),point(u,.874,.572),point(t,.874,.572),hiTop,enamel,silver,i%2?cyan:cream)
    quad(point(t,.874,.572),point(u,.874,.572),point(u,.864,.536),point(t,.864,.536),ice,white,cyan,teal)
    // Bright illuminated amber-gold indicator slots
    if(i%2===0)quad(point(t+.014,1.052,.444),point(u-.014,1.052,.444),point(u-.014,1.052,.506),point(t+.014,1.052,.506),orange,honey,white,cream)
   }
   // Brass perimeter rivets + glowing cyan/lime status pips on the collar crown
   egg(point(.125,.952,.574),.028,.020,.028,gold,cream,brassLo,6)
   if(i%2===1)egg(point(0,.952,.576),.016,.014,.016,i%4===1?lime:cyan,white,emerald,5)
   // Four chunky knurled tangerine-orange & brass grip knobs on dark rubber isolators
   if(i%4===1){
    const f=table(...point(0,1.122,.384))
    lathe(f,[[0,.145,.145,ink],[.028,.138,.138,silver],[.054,.114,.114,black],[.108,.110,.110,plumHi],[.122,.078,.078,ink],[.132,.098,.098,orange],[.214,.100,.100,amber],[.232,.080,.080,honey]],10)
    for(let j=0;j<8;j++){
     const t=j*PI/4
     rod(f(.098*cos(t),.098*sin(t),.138),f(.098*cos(t),.098*sin(t),.214),.013,coral,cream,.011,4)
    }
    egg(f(0,0,.235),.048,.012,.048,honey,white,orange,6)
   }
  }

  // ---- 3. HERO GLOSSY BLACK CREST (faceted obsidian wave + electric-cyan/violet/cream Fresnel highlights & droplets) --
  // Cleanly envelopes art-goo.mjs's smooth standing wave (y 0.40..1.79, lz -0.62..+0.42) & chrome drop (0, 0.98, -0.45).
  {
   // Luminous backlit concentric pool surface & specular ripple crests (separates black wave cleanly from dark pool)
   const poolRing=(r,y,n=28)=>oval(top,r,r,y,n)
   band(poolRing(.45,.450),poolRing(.60,.458),obsidian,violet)
   band(poolRing(.60,.458),poolRing(.73,.466),0x160f35,cyan)
   band(poolRing(.73,.466),poolRing(.785,.472),emerald,lime)
   for(let i=0;i<4;i++){
    const t=i*1.62+.2,r=.47+i*.078
    const at=(a,k)=>[r*sin(a),.464+k,r*cos(a)]
    const rimC=[cyan,lime,magenta,white][i]
    for(let j=0;j<10;j++){
     const a=t+j*.19,b=a+.19
     const tip=at(b,.030*sin(PI*(j+1)/10))
     if(j<9)tri(at(a,0),at(b,0),tip,obsidian,ink,rimC)
     if(j>0)tri(at(a,0),tip,at(a,.030*sin(PI*j/10)),ink,rimC,white)
    }
   }
   // Sculpted 10-sided sharp-faceted obsidian wave sweeping upward and curling right toward the casting bench
   // Stations: [cx, cy, cz, rx, rz, tiltX (rad in y-z plane)]
   const crestSt=[
    [0,  .430,  .020, .480, .500,  .00],
    [0,  .680,  .090, .435, .455, -.14],
    [0,  .960,  .115, .388, .412, -.02],
    [0, 1.240,  .030, .348, .374,  .28],
    [0, 1.500, -.120, .308, .336,  .56],
    [0, 1.720, -.290, .268, .302,  .88],
    [0, 1.860, -.445, .218, .248, 1.28],
    [0, 1.720, -.565, .188, .206, 1.98],
    [0, 1.520, -.520, .182, .192, 2.55],
    [0, 1.390, -.452, .112, .114, 2.86],
   ]
   const N=10
   const crestRings=crestSt.map(([cx,cy,cz,rx,rz,tl],si)=>{
    const ct=cos(tl),st=sin(tl)
    return loop(N,(ang,k)=>{
     // Sharp faceted dorsal & frontal liquid ridge pinch for iconic GameCube angular specular planes
     const pinch=(k===0||k===5)?1.10:(k===2||k===7)?1.05:0.96
     const lx=rx*pinch*sin(ang), lz0=rz*pinch*cos(ang)
     // Rotate local radial vector in (y, z) plane by tilt `tl` so rings stay perpendicular to the sweeping hook
     const ly=cy+lz0*st, lz=cz+lz0*ct
     return [cx+lx,ly,lz]
    })
   })
   // Hand-authored obsidian + vivid Fresnel rim (electric cyan on camera-left, violet/magenta on right, hot cream ridge glints)
   for(let si=0;si<crestRings.length-1;si++){
    const r0=crestRings[si],r1=crestRings[si+1]
    for(let k=0;k<N;k++){
     const j=(k+1)%N
     let cA=obsidian,cB=black,cC=obsidian,cD=black
     if(k===0){
      // Leading camera-left sweeping silhouette edge: blazing electric-cyan to ice-white Fresnel rim!
      cA=si<2?teal:cyan; cB=0x140d30; cC=0x160f38; cD=si>5?white:ice
     }else if(k===9){
      // Back-left Fresnel edge separating silhouette cleanly from dark room behind
      cA=0x120b2c; cB=si<2?emerald:cyan; cC=si>4?white:mint; cD=0x140c34
     }else if(k===1){
      // Front-left faceted obsidian belly with angular prismatic cyan & cream-white reflection wedges
      if(si===2||si===5){cA=obsidian;cB=cyan;cC=white;cD=0x151034}
      else if(si===4||si===7){cA=0x100a28;cB=violet;cC=orchid;cD=obsidian}
      else{cA=obsidian;cB=0x151036;cC=0x1d1444;cD=obsidian}
     }else if(k===2){
      // Front-center glossy obsidian ridge with sharp violet-magenta & hot cream specular flashes
      if(si===1||si===4){cA=0x0d0820;cB=magenta;cC=pink;cD=0x160d34}
      else if(si===3||si===6){cA=0x120a2c;cB=white;cC=cream;cD=0x1a103e}
      else{cA=obsidian;cB=0x120d2c;cC=0x161038;cD=black}
     }else if(k===3){
      // Front-right faceted obsidian plane catching peacock-teal & electric-violet reflections
      if(si===2||si===5){cA=obsidian;cB=0x1c1240;cC=cyan;cD=teal}
      else if(si===4||si===7){cA=0x100826;cB=violet;cC=magenta;cD=0x140b30}
      else{cA=obsidian;cB=black;cC=0x160e36;cD=obsidian}
     }else if(k===4||k===5){
      // Right/outer hooked silhouette rim: vivid violet-to-magenta Fresnel edge + warm cream-white highlight on crown
      cA=si>4?magenta:violet; cB=obsidian; cC=0x140c32; cD=si>=5?cream:lilac
     }else if(k===6){
      // Underside hook shadow with subtle neon-lime/teal pool bounce
      cA=obsidian; cB=si<3?teal:violet; cC=si>5?cyan:0x140e34; cD=black
     }else{
      // Rear facets with cool indigo/cyan rim catch
      cA=obsidian; cB=0x140d34; cC=si>3?cyan:0x1a1440; cD=black
     }
     quad(r0[k],r0[j],r1[j],r1[k],cA,cB,cC,cD)
    }
   }
   disc([0,1.31,-.452],crestRings.at(-1),obsidian)
   // Razor-crisp raised Fresnel rim ribbons hugging the sweeping left & crown silhouette (+0.012m proud, zero z-fight)
   const leftRim=crestRings.slice(0,8).map((r,i)=>[r[0][0]-.008,r[0][1]+.006,r[0][2]+.014])
   const crownRim=crestRings.slice(2,9).map((r,i)=>[r[1][0]+.012,r[1][1]+.008,r[1][2]+.012])
   for(let i=0;i<leftRim.length-1;i++){
    const a=leftRim[i],b=leftRim[i+1]
    const w=i>4?.028:.038
    quad(a,b,[b[0]+w,b[1]-.012,b[2]-.018],[a[0]+w,a[1]-.012,a[2]-.018],i<2?mint:cyan,i>4?white:ice,violet,obsidian)
   }
   for(let i=0;i<crownRim.length-1;i++){
    const a=crownRim[i],b=crownRim[i+1]
    const w=.024
    quad(a,b,[b[0]+w,b[1]-.010,b[2]-.010],[a[0]+w,a[1]-.010,a[2]-.010],i%2?white:cream,i%2?ice:magenta,violet,obsidian)
   }
   // Mirrored obsidian hanging teardrop enclosing art-goo.mjs chrome drop at (0, 0.98, -0.45)
   sweep([[0,1.40,-.452,.072,obsidian],[0,1.30,-.450,.052,violet],[0,1.21,-.450,.064,cyan],[0,1.16,-.450,.086,obsidian]],8)
   const dropF=table(0,.98,-.45)
   const dropProf=[[-.25,.012,obsidian],[-.20,.088,0x120b2e],[-.11,.146,obsidian],[.00,.156,0x160e38],[.10,.134,obsidian],[.18,.082,violet],[.24,.044,cyan]]
   let dPrev
   for(const [dy,dr,dc] of dropProf){
    const dNext=oval(dropF,dr,dr,dy,10)
    if(dPrev){
     dPrev.forEach((p,k)=>{
      const j=(k+1)%10
      const A=k===0||k===9?cyan:k===1?white:k===2?ice:k===5?magenta:dc
      const B=k===0||k===9?white:k===1?cream:k===4?violet:dc
      quad(p,dPrev[j],dNext[j],dNext[k],A,B,B,A)
     })
    }else disc(dropF(0,0,-.26),dNext,obsidian)
    dPrev=dNext
   }
   // Hot cream-white specular crescent glint on teardrop belly
   quad([.06,1.06,-.31],[.11,1.08,-.33],[.12,.98,-.32],[.07,.95,-.30],white,ice,cream,cyan)
   // 14 rising iridescent ooze droplets & splash beads arcing around the black crest
   const droplets=[
    [.46,.62,.42,.038,cyan,white],[-.44,.70,.48,.042,lime,white],[.38,.94,.46,.032,magenta,orchid],
    [-.36,1.16,.44,.028,cyan,ice],[.54,.78,-.16,.040,lime,cream],[.44,1.12,-.32,.034,violet,white],
    [-.52,.66,-.28,.036,pink,white],[.28,1.42,.26,.026,ice,white],[-.24,1.54,-.12,.030,cyan,mint],
    [.58,.58,.12,.044,emerald,lime],[.24,.74,-.56,.036,magenta,pink],[-.18,.86,-.58,.032,cyan,white],
    [.18,1.76,-.24,.024,white,ice],[.32,1.26,-.52,.028,lime,white]
   ]
   for(const [dx,dy,dz,dr,dc,dh] of droplets){
    egg([dx,dy,dz],dr,dr*1.45,dr,dc,dh,obsidian,6)
   }
   // Additive backlit teal-and-lime pool halo & soft vertical rim-aura behind the black crest (makes crest POP off dark wall!)
   batch=glow
   const gRing=(r,y,n=28)=>oval(top,r,r,y,n)
   band(gRing(.54,.468),gRing(.84,.480),emerald,cyan)
   band(gRing(.84,.480),gRing(1.06,.476),lime,0x000000)
   // Vertical backlit silhouette separation curtain sitting behind the crest (camera-back arc)
   const arcN=14
   const auraLo=Array.from({length:arcN},(_,i)=>{const a=-PI*.75+i*PI*.92/(arcN-1);return [.76*sin(a),.47,.76*cos(a)]})
   const auraHi=Array.from({length:arcN},(_,i)=>{const a=-PI*.75+i*PI*.92/(arcN-1);return [.70*sin(a),1.48+.24*sin(PI*i/(arcN-1)),.70*cos(a)]})
   for(let i=0;i<arcN-1;i++){
    quad(auraLo[i],auraLo[i+1],auraHi[i+1],auraHi[i],i%2?teal:0x10a878,i%2?0x10a878:teal,0x000000,0x000000)
   }
   // Glowing amber collar slot wash
   band(gRing(1.055,.44),gRing(1.13,.48),0x8a4808,0x000000)
   batch=solid
  }

  // ---- 4. THREE LUMINOUS GOO-FEED CONDUITS BRIDGING COLLAR TO CASTING TRAYS -------------------------------------------
  for(let i=0;i<3;i++){
   const z=.14+i*.179,x=Math.sqrt(1.03-z*z)
   sweep([[x,.48,z,.076,ink],[x+.075,.524,z,.076,slate],[x+.155,.582,z,.072,silver],[1.171,.528,z,.076,petrol]],8)
   resin([[x,.512,z,.052,lime],[x+.085,.568,z,.048,pink],[x+.144,.598,z,.048,cyan],[1.171,.560,z,.050,lime]],.26)
   // Specular glass highlight filament along top of each feed conduit
   rod([x+.01,.558,z],[x+.14,.642,z],.008,white,ice,.007,4)
  }

  // ---- 5. UPGRADED MOLDING BENCH & THREE GLOWING TURQUOISE MOLD TRAYS (exact safe footprint, u < 2.25, |v| < 0.65) ----
  panel(table(1.581,.414,.213),.657,.425,.143,.055,0x352458,ink,slate)
  // Chunky beveled violet-steel armor skirt + glowing cyan side trim rails & brass rivets
  quad([.93,.435,.638],[2.23,.435,.638],[2.23,.542,.638],[.93,.542,.638],ink,0x2a1a4e,plumHi,grape)
  quad([.94,.448,.641],[2.22,.448,.641],[2.22,.466,.641],[.94,.466,.641],cyan,mint,white,cyan)
  for(let i=0;i<4;i++)egg([1.02+i*.39,.504,.642],.018,.018,.012,brass,cream,brassLo,6)
  for(const k of [-1,1]){
   rod([.956,.562,.213+k*.399],[2.212,.562,.213+k*.399],.019,cyan,white)
   for(let i=0;i<3;i++){
    const x=1.155+i*.428
    // Gleaming brushed-chrome hinge barrels & front spring-clasp latches with brass pivot pins
    rod([x-.128,.586,.212+k*.375],[x+.128,.586,.212+k*.375],.038,silver,white,.038,8)
    rod([x-.030,.586,.212+k*.375],[x+.030,.586,.212+k*.375],.042,brass,honey)
    if(k>0)panel(eyePlane(x,.568,.605,0),0.056,0.030,.022,.008,silver,slate,white)
   }
  }
  const die=(f,colour,fill)=>{
   panel(f,.206,.337,.056,.071,0x1d1338,black,colour)
   const a=oval(f,.180,.305,.058,24),b=oval(f,.160,.279,.074,24)
   band(a,b,colour,white,true)
   const socket=loop(24,t=>{
    const w=1+.14*cos(5*t+.6)-.12*sin(t)
    return f(.118*w*cos(t),.188*w*sin(t),.084)
   })
   const bed=socket.map(p=>p.map((x,k)=>x+(f(0,0,.058)[k]-f(0,0,.084)[k])))
   // Vivid glowing turquoise silicone mold liner!
   band(b,socket,0x0b7888,0x3effec,true)
   band(socket,bed,0x1cd4c8,0x094456,true)
   disc(f(0,0,.064),bed,fill)
  }
  const faceEye=(f,r,irisLo=0xb8d408,irisMid=lime,irisHi=0xfff866)=>{
   lathe(f,[[0,r,r,ink],[r*.16,r*.92,r*.92,irisLo],[r*.46,r*.80,r*.79,irisMid],[r*.58,r*.60,r*.60,irisHi]],12)
   const pupil=oval(f,r*.44,r*.46,r*.60,10)
   disc(f(0,0,r*.66),pupil,black)
   egg(f(-r*.20,r*.22,r*.662),r*.18,r*.19,r*.10,white,white,ice,5)
   egg(f(r*.18,-r*.16,r*.656),r*.08,r*.08,r*.05,cream,white,ice,4)
  }
  // Propped-open hinged turquoise upper mold lid on Tray 2
  const lid=eyePlane(2.011,.736,-.162,0,-.27)
  die((x,y,z)=>lid(x*.98,y*.58,z),mint,0x093a4e)
  for(let i=0;i<3;i++){
   const x=1.155+i*.428,f=table(x,.559,.216),c=[cyan,magenta,lime][i]
   die(f,c,i===2?pink:0x0a566a)
   const g=eyePlane(x,.649,.233,-.26,-.12)
   if(i===1){
    // Hero freshly molded TANGERINE mini goo creature: plump pebble body, 3 stubby toes, glowing golden-lime eye & electric-blue 3-part crest
    lathe(table(x,.643,.232),[[0,.126,.096,coral],[.064,.148,.112,orange],[.075,.146,.110,amber],[.14,.128,.098,orange],[.185,.104,.082,honey],[.224,.058,.054,cream]],12)
    for(const k of [-1,0,1]){
     const p=g(k*.084,.028,.068-(k===0?0:.022))
     egg(p,.050,.048,.058,orange,honey,coral)
     egg(g(k*.084,.016,.118-(k===0?0:.022)),.019,.020,.020,white,cream,honey,5)
     const end=g(k*.079,.262-.022*Math.abs(k),-.025)
     rod(g(k*.026,.204,-.021),end,.018,violet,blue,.036)
     egg(end,.038,.040,.035,blue,ice,cyan,6)
    }
    for(const k of [-1,1])for(let j=0;j<3;j++)egg(g(k*(.114-j*.017),.070+j*.04,.058),.018,.020,.018,amber,cream,orange,5)
    faceEye((u,h,d)=>g(u,.136+h,.083+d),.078,gold,honey,0xffff88)
    egg(g(0,.056,.110),.026,.026,.010,ink,black,coral,6)
    // Glossy vinyl catchlight on crown
    egg(g(-.05,.19,.072),.022,.014,.012,white,cream,honey,5)
   }else if(i===0){
    // Half-peeled mint-cyan & hot-pink swirl mini goo creature stretching out of its turquoise negative
    sweep([[x,.625,.089,.040,teal],[x-.019,.670,.118,.050,mint],[x-.033,.720,.214,.078,cyan],[x-.019,.764,.270,.088,mint]],9)
    egg([x-.018,.764,.264],.098,.088,.086,cyan,ice,teal)
    faceEye(eyePlane(x-.033,.779,.334,-.21,-.33),.062,gold,lime,white)
    coil(eyePlane(x-.012,.874,.284,-.15),.044,.014,magenta)
   }else{
    // Tray 2: Glistening NEON-PINK & LIME mini goo creature actively being poured!
    egg([x,.652,.207],.114,.054,.152,pink,0xff96d4,magenta)
    faceEye(eyePlane(x+.028,.688,.268,-.2,-.82),.068,gold,lime,0xffff99)
    for(const k of [-1,1])sweep([[x+k*.052,.668,.128,.024,magenta],[x+k*.080,.724,.127,.026,pink],[x+k*.064,.750,.121,.019,cream],[x+k*.040,.738,.120,.008,lime]],6)
    for(const k of [-1,0,1])egg([x+k*.060,.652,.370-.033*Math.abs(k)],.028,.026,.030,lime,white,emerald,6)
    egg([x,.672,.336],.014,.028,.028,lime,white,cyan,6)
    // Fresh glistening neon-lime ooze drips hugging the mold lip
    for(const [dx,dz,r] of [[-.08,.04,.024],[.09,.06,.022],[.02,-.06,.026]])egg([x+dx,.646,.21+dz],r,r*.7,r,lime,white,emerald,5)
   }
  }

  // ---- 6. EXPRESSIVE PURPLE-AND-AMBER ALIEN OPERATOR (curio0 matching existing group; high-contrast rim pop!) ---------
  // Vibrant lilac skin + warm amber accents, glowing golden cyclops eye, riveted brass goggles on forehead,
  // striped lime/gold/violet sleeve cuffs, speckled teal apron, pouring glistening neon-lime goo from a brass ladle!
  const apron=0x129c9c,apronHi=0x44f0e0,indigo=0x582cc2,berry=0xd43a74,skin=lilac,skinHi=orchid,skinLo=violet
  panel(table(1.964,.432,-.413),.265,.207,.1,.042,0x221642,petrol,plumHi)
  for(const s of [-1,1]){
   egg([1.97+s*.124,.563,-.394],.108,.069,.146,indigo,lilac,ink)
   rod([1.97+s*.126,.573,-.401],[1.97+s*.102,.774,-.376],.085,violet,lilac,.110)
  }
  const body=table(1.97,0,-.35)
  lathe(body,[[.645,.224,.180,petrol],[.713,.248,.200,teal],[.738,.252,.210,apronHi],[.754,.248,.212,apron],[.937,.220,.200,teal],[1.076,.255,.188,apronHi],[1.137,.176,.162,teal],[1.174,.106,.118,orchid]],12)
  // Apron straps with gleaming brass clasps
  for(const s of [-1,1]){
   const x=1.97+s*.134
   sweep([[x,.969,-.196,.038,apron],[x,1.085,-.181,.038,apronHi],[x,1.154,-.294,.039,teal],[x,1.133,-.434,.038,apron],[x,.902,-.485,.037,petrol]],5)
   egg([x,1.036,-.156],.028,.028,.016,gold,white,brassLo,6)
  }
  // Bib pocket + tucked brass-and-chrome squeegee + bright speckled goo drops + hot-pink spiral badge pin
  const bib=eyePlane(1.967,.898,-.15,-.11)
  panel(bib,.126,.074,.022,.018,teal,petrol,apronHi)
  rod(bib(.041,.008,.01),bib(.082,.100,.028),.014,gold,amber)
  rod(bib(-.034,.134,.026),bib(.116,.092,.026),.018,brass,honey)
  rod(bib(-.036,.146,.026),bib(.114,.104,.026),.010,silver,white)
  for(let i=0;i<30;i++){
   const t=rand()*tau,y=.761+.302*rand(),w=.004+.009*rand()
   egg(body(.240*cos(t),.204*sin(t),y),w,w*1.4,w,[lime,honey,magenta,cyan][i%4],white,apron,4)
  }
  coil(eyePlane(2.106,1.062,-.122),.048,.013,magenta)
  // Expressive sculpted lilac head with warm amber-peach cheeks, twin curled violet/amber antennae & striped paddle ears
  const head=eyePlane(1.923,1.312,-.286,-.251,.287)
  egg(head(0,0),.254,.220,.218,skin,skinHi,skinLo,12)
  egg(head(.003,-.126,.094),.166,.090,.128,peach,cream,amber,10)
  // Subtle warm amber rim-catch crown ridge so head silhouette pops cleanly off dark Mutation Station wall
  egg(head(0,.192,-.025),.175,.048,.135,orchid,white,lilac,10)
  for(const s of [-1,1]){
   // Bold amber/coral/lime/gold striped paddle ears
   const l=s===1 ? .80 : 1.02
   let prev
   for(const [u,h,r,C] of [[.171,-.021,.060,violet],[.255,.002,.086,amber],[.294,.021,.100,lime],[.34,.047,.104,coral],[.386,.064,.096,honey],[.426,.076,.078,magenta],[.458,.072,.040,cream],[.467,.069,.004,white]]){
    const next=loop(8,t=>head(s*(.171+(u-.171)*(s===1 ? .58 : 1)),h*l+r*l*cos(t)+(s<0 ? .039 : 0),.009+r*.59*sin(t)+(s===1 ? .59 : -.24)*(u-.2)))
    if(prev)band(prev,next,C,C,true)
    prev=next
   }
   // Twin curled royal-purple & glowing lilac antennae shoots with golden tip beads
   sweep([[...head(s*.080,.180,-.016),.046,indigo],[...head(s*.096,.282,-.006),.058,violet],[...head(s*.142,.348+(s<0?.016:0),.016),.064,lilac],[...head(s*.206,.366,.030),.066,orchid],[...head(s*.250,.324,.040),.056,lilac],[...head(s*.238,.270,.062),.044,violet],[...head(s*.192,.272,.068),.032,amber]],8)
   // Warm amber cheek freckles
   for(let j=0;j<3;j++)egg(head(s*(.122+.023*j),-.082+.016*(j%2),.166-.012*j),.011,.010,.008,amber,honey,coral,5)
   // Brass goggle side strap & rivet buckles
   rod(head(s*.174,.052,.166),head(s*.252,.092,.016),.040,brassLo,gold)
   egg(head(s*.208,.062,.152),.022,.028,.024,gold,white,brassLo,6)
  }
  // HUGE glowing golden cyclops eye (bright gold-amber to luminous yellow-white with twin specular sparkle glints!)
  faceEye((x,y,z)=>head(x,.026+y,.162+z),.158,amber,gold,0xffff99)
  // Chunky riveted BRASS GOGGLES perched on the forehead brow (clear of the golden cyclops eye so the eye pops!)
  {
   rod(head(-.175,.156,.142),head(.175,.156,.142),.024,brass,honey)
   for(const s of [-1,1]){
    const gog=(u,h,d)=>head(s*.082+u,.166+h,.162+d)
    lathe(gog,[[0,.066,.064,brassLo],[.022,.072,.070,brass],[.044,.070,.068,gold],[.056,.060,.058,cream],[.060,.050,.048,petrol]],10)
    batch=glass
    disc(gog(0,0,.058),oval(gog,.049,.047,.055,10),cyan)
    batch=solid
    tri(gog(-.028,.024,.062),gog(.014,.032,.062),gog(-.032,-.008,.062),white,ice,cyan)
    egg(gog(s*.064,0,.032),.013,.013,.013,cream,white,brassLo,5)
   }
   // Bridge clasp between twin brass goggle rings
   egg(head(0,.166,.206),.026,.020,.022,gold,white,brassLo,6)
  }
  // Sleek translucent protective eye-visor rim framing the golden cyclops eye
  const visor=(w,h,z)=>rect((x,y,d)=>head(x,y+.028,d),w,h,z,.048)
  band(visor(.214,.136,.176),visor(.216,.134,.254),brass,gold,true)
  band(visor(.216,.134,.254),visor(.202,.122,.260),cream,gold)
  band(visor(.202,.122,.260),visor(.192,.116,.256),teal,ice)
  batch=glass
  disc(head(0,.028,.268),visor(.192,.116,.256),ice)
  batch=solid
  tri(head(-.138,.134,.264),head(.045,.134,.264),head(-.184,.074,.264),white,ice,cyan)
  tri(head(.140,-.070,.264),head(.188,-.036,.264),head(.188,.012,.264),ice,cream,white)
  // Expressive determined mouth + cute bitten-lip cream fang
  sweep([[...head(-.086,-.124,.204),.008,berry],[...head(-.019,-.126,.220),.011,ink],[...head(.037,-.113,.219),.010,black],[...head(.082,-.117,.208),.018,ink]],6)
  egg(head(.067,-.138,.219),.026,.028,.018,white,cream,honey)

  // Arms, STRIPED SLEEVE CUFFS (lime/gold/violet/coral), vivid royal-purple 3-fingered gloves & tiny goo curl gag
  for(const s of [-1,1]){
   const left=s<0
   const shoulder=[1.94+s*.191,1.041,-.347],elbow=left?[1.581,.977,-.243]:[2.139,.969,-.294],
     wrist=left?[1.622,1.095,-.013]:[2.135,.981,-.136],palm=left?[1.628,1.108,.083]:[2.129,.958,-.064]
   rod(shoulder,elbow,.100,skin,skinHi,.104,8)
   egg(elbow,.105,.104,.110,skin,skinHi,skinLo)
   rod(elbow,wrist,.094,skinLo,skinHi,.074)
   // Bold multi-band striped workshop sleeve cuffs
   const frac=t=>elbow.map((x,j)=>x+(wrist[j]-x)*t)
   sweep([
    [...frac(.54),.096,indigo],[...frac(.63),.112,amber],[...frac(.72),.114,lime],
    [...frac(.82),.108,magenta],[...frac(.92),.102,honey],[...frac(1.02),.094,lime],[...frac(1.08),.088,violet]
   ],8)
   egg(palm,.096,.076,.086,violet,lilac,indigo)
   for(let k=-1;k<=1;k++){
    const [u,h,d]=palm,x=u+.045*k
    sweep([[x,h+.026,d+.012,.034,violet],[x+.004,h+.015,d+.068,.036,orchid],[x-.005,h-.021,d+.089,.032,lilac],[x-.009,h-.068,d+.082,.026,violet],[x,h-.084,d+.065,.015,indigo]],6)
   }
  }
  coil(eyePlane(2.138,.982,.018),.022,.007,lime)

  // Gleaming HAMMERED-BRASS LADLE / POURING PITCHER + GLISTENING NEON-LIME & CANDY LIVE POUR STREAM
  const cup=(u,h,d=0)=>[1.738+.52*u+.854*h,.953-.854*u+.52*h,.143+d]
  const jug=(u,d,h)=>cup(u,h,d)
  const mouth=oval(jug,.096,.095,.104,12)
  mouth[0]=cup(.102,.166,.005)
  const midRim=oval(jug,.088,.088,.010,12)
  const heel=oval(jug,.074,.074,-.125,12)
  // Hammered-brass ladle bowl lower body + clear glass upper meniscus window so neon-lime goo glows right through!
  band(heel,midRim,brass,gold,true)
  disc(jug(0,0,-.125),heel,brassLo)
  batch=glass
  band(midRim,mouth,lime,ice)
  batch=solid
  const lip=(points,r,c)=>sweep([...points,points[0]].map(p=>[...p,r,c]),5)
  lip(mouth,.009,gold);lip(midRim,.008,cream);lip(heel,.008,brass)
  // Riveted brass ladle handle gripped by the purple glove
  sweep([[...cup(-.078,-.088),.013,brass],[...cup(-.152,-.084),.015,gold],[...cup(-.168,-.022),.013,cream],[...cup(-.148,.062),.014,gold],[...cup(-.090,.074),.012,brass]])
  rod(cup(-.035,-.113,.066),cup(-.046,.084,.082),.008,white,cream,.004)
  // Glistening thick neon-lime (with hot-pink & electric-cyan candy ribbon glints) live pour into the pink mini-creature mold!
  resin([
   [...cup(.008,-.114),.066,lime],[...cup(.024,-.049),.054,lime],[...cup(.048,.024),.042,cyan],
   [...cup(.072,.096),.036,lime],[...mouth[0],.034,lime],[1.948,.916,.155,.030,lime],
   [1.959,.856,.165,.026,pink],[1.959,.792,.170,.024,lime],[1.953,.728,.181,.026,cyan],[1.958,.674,.191,.046,lime]
  ],.65)
  // Luminous neon-lime specular sheen & falling sparkle droplets along the pour stream
  rod([1.936,.920,.166],[1.946,.688,.204],.009,white,lime,.007,4)
  for(let i=0;i<7;i++)egg([1.942-.014*sin(i*1.3),.700+.038*i,.198-.008*i],.007,.012,.007,i%2?white:lime,white,cyan,4)
  batch=glow
  egg([1.96,.685,.198],.095,.055,.095,lime,emerald,0x000000,8)
  batch=solid

  // ---- 7. ENRICHED MUTATION STATION BACKDROP SHELVES, SPECIMEN JARS, BLISTER KITS & MONDOMOLD POTS --------------------
  // Mounted strictly on the east wall (plan x -28.9..-28.18 -> local z -2.17..-2.89, local x -1.72..+1.32),
  // zero collision with existing Mutation Station critters/floor tray, zero intrusion into Nightsilk or north turn.
  {
   const wallZ=-2.822
   // 7a. Chunky neon backlit rainbow header canopy & vertical glowing side trim framing MUTATION STATION
   panel(eyePlane(-.20,2.71,wallZ,0),1.54,.072,.26,.02,0x221642,ink,slate)
   const rb=[violet,blue,emerald,lime,honey,orange,pink]
   rb.forEach((c,i)=>{
    const x0=-1.68+i*(3.00/rb.length),x1=x0+3.00/rb.length
    quad([x0,2.635,wallZ+.24],[x1,2.635,wallZ+.24],[x1,2.675,wallZ+.24],[x0,2.675,wallZ+.24],c,c,white,c)
   })
   for(const sx of [-1.72,1.32]){
    quad([sx-.022,.44,wallZ+.02],[sx+.022,.44,wallZ+.02],[sx+.022,2.64,wallZ+.02],[sx-.022,2.64,wallZ+.02],violet,cyan,magenta,cyan)
   }
   // Three warm amber display spot-hoods along the canopy top
   for(const sx of [-1.05,-.20,.65]){
    const lf=table(sx,2.66,wallZ+.24)
    lathe(lf,[[0,.055,.055,ink],[-.05,.095,.095,brass],[-.085,.088,.088,amber],[-.095,.070,.070,white]],8)
    batch=glow
    band(oval(lf,.075,.075,-.09,8),oval(lf,.48,.22,-.98,8),0x9a5c14,0x000000)
    batch=solid
   }
   // 7b. Vivid neon backlit strip right behind the 8 upper-ledge mutant figurines (pops every figurine silhouette!)
   const backCols=[magenta,violet,cyan,emerald,lime,honey,orange,pink]
   backCols.forEach((c,i)=>{
    const x0=-1.56+i*.34,x1=x0+.32
    quad([x0,1.245,wallZ+.010],[x1,1.245,wallZ+.010],[x1,1.59,wallZ+.010],[x0,1.59,wallZ+.010],c,c,0x1d123a,0x1d123a)
   })
   // Glowing cyan under-lip along the main ledge front
   quad([-1.62,1.16,wallZ+.49],[1.24,1.16,wallZ+.49],[1.24,1.19,wallZ+.49],[-1.62,1.19,wallZ+.49],cyan,mint,white,cyan)
   // 7c. Four glowing glass specimen jars perched cleanly on the flanking ends of the upper ledge (clear of the 8 critters)
   for(const [jx,jc,je] of [[-1.56,lime,magenta],[-1.43,cyan,orange],[1.10,magenta,lime],[1.23,amber,cyan]]){
    const jf=table(jx,1.226,wallZ+.24)
    lathe(jf,[[0,.058,.058,brassLo],[.022,.060,.060,brass],[.032,.050,.050,jc],[.21,.050,.050,white],[.22,.058,.058,brass],[.255,.052,.052,gold]],10)
    egg([jx,1.345,wallZ+.24],.034,.044,.034,je,white,ink,6)
    egg([jx,1.355,wallZ+.282],.014,.014,.010,white,white,black,5)
    batch=glass
    lathe(jf,[[.030,.058,.058,ice],[.215,.058,.058,jc]],10,false)
    batch=solid
   }
   // 7d. Mid-wall backlit blister-pack take-home kit cards (flat on backboard y 0.78..1.10, behind floor hero tray)
   const kitSpecs=[[-1.40,orange,cyan],[-.80,cyan,magenta],[-.20,violet,lime],[.40,lime,orange],[.98,pink,honey]]
   for(const [kx,kc,ka] of kitSpecs){
    const kf=eyePlane(kx,.94,wallZ+.016,0)
    panel(kf,.21,.14,.018,.024,0x1a1236,ink,kc)
    // Glossy window well + tiny sculpted colorful mutant mini-figure inside
    quad(kf(-.17,-.10,.021),kf(.17,-.10,.021),kf(.17,.08,.021),kf(-.17,.08,.021),0x0c2438,0x0c2438,kc,ka)
    egg(kf(0,-.02,.042),.055,.065,.028,kc,white,ink,6)
    egg(kf(0,.01,.068),.024,.024,.012,lime,white,black,5)
    egg(kf(-.09,.04,.038),.024,.028,.018,ka,white,kc,5)
    egg(kf(.09,.04,.038),.024,.028,.018,ka,white,kc,5)
   }
   // 7e. Lower shelf tier tucked cleanly south of floor hero tray (lx +0.72..+1.26) with 3 golden-yellow Mondomold pots!
   panel(table(.98,.46,wallZ+.17),.32,.17,.04,.02,0x241646,ink,pink)
   for(const [px,lidC] of [[.75,pink],[.98,cyan],[1.21,lime]]){
    const pf=table(px,.50,wallZ+.17)
    lathe(pf,[[0,.082,.082,orange],[.03,.092,.092,honey],[.055,.094,.094,cream],[.125,.094,.094,white],[.14,.092,.092,honey],[.185,.088,.088,gold],[.205,.094,.094,lidC],[.235,.076,.076,white]],10)
    coil(eyePlane(px,.742,wallZ+.17,0,-PI/2),.058,.015,lidC)
   }
  }

  // ---- 8. OVERHEAD DRIPPING LIME INSPECTION PIPE & TWO WARM AMBER CAGED WORK LAMPS (high overhead y >= 3.15) ----------
  {
   // Overhead industrial pipe above the Mutation Station aisle with glowing green inspection glass & dripping lime goo
   const py=3.68, pz=-1.92
   rod([-1.75,py,pz],[-.58,py,pz],.22,petrol,magenta,.22,10)
   rod([.58,py,pz],[1.85,py,pz],.22,magenta,petrol,.22,10)
   for(const fx of [-1.62,-.58,.58,1.68]){
    const ff=eyePlane(fx,py,pz,PI/2)
    lathe(ff,[[-.06,.275,.275,ink],[-.04,.282,.282,brass],[.04,.282,.282,gold],[.06,.275,.275,ink]],10)
   }
   // Luminous cut-open neon-lime goo inspection pipe section
   rod([-.56,py,pz],[.56,py,pz],.175,emerald,lime,.175,10)
   rod([-.54,py+.09,pz+.10],[.54,py+.09,pz+.10],.032,white,cream,.032,6)
   batch=glass
   rod([-.56,py,pz],[.56,py,pz],.205,mint,ice,.205,10)
   batch=solid
   // Dripping acid-lime ooze curtains & hanging droplets under the inspection glass
   for(const [dx,len,r] of [[-.42,.38,.055],[-.18,.52,.064],[.08,.44,.058],[.34,.34,.050]]){
    sweep([[dx,py-.16,pz+.05,r,emerald],[dx,py-.16-len*.55,pz+.06,r*.45,lime],[dx,py-.16-len,pz+.06,r*.78,0xf0ff80]],6)
    egg([dx,py-.16-len-.06,pz+.06],r*.68,r*1.15,r*.68,lime,white,emerald,6)
   }
   // Two chunky warm amber caged ceiling lamps illuminating the black crest/machine and operator/pour!
   for(const [lx,ly,lz,coneH] of [[.12,3.26,-.36,1.35],[1.66,3.18,-.82,1.45]]){
    const lf=table(lx,ly,lz)
    rod([lx,ly+.48,lz],[lx,ly+.14,lz],.035,ink,slate,.035,6)
    lathe(lf,[[.16,.11,.11,ink],[.09,.28,.28,brassLo],[.02,.36,.36,brass],[-.02,.34,.34,orange],[-.09,.25,.25,honey],[-.14,.16,.16,white]],12)
    // Iron protective cage ribs around the glowing amber dome
    for(let k=0;k<6;k++){
     const ca=k*PI/3
     rod([lx+.32*cos(ca),ly-.01,lz+.32*sin(ca)],[lx+.15*cos(ca),ly-.15,lz+.15*sin(ca)],.014,ink,slate,.012,4)
    }
    batch=glow
    band(oval(lf,.28,.28,-.12,12),oval(lf,.92,.92,-coneH,12),0x7c4a0e,0x000000)
    batch=solid
   }
  }

  // ---- 9. FLUSH FLOOR CHEVRON & IRIDESCENT GOO-PUDDLE ACCENTS (y <= 0.046, 100% clear of Nightsilk & north turn) ------
  {
   // Luminous cyan under-grate glow arc hugging the camera-facing foot of the Mondomold plinth
   batch=glow
   const flN=14
   const flIn=Array.from({length:flN},(_,i)=>{const a=-.15+i*1.38/(flN-1);return [1.73*sin(a),.022,1.73*cos(a)]})
   const flOut=Array.from({length:flN},(_,i)=>{const a=-.15+i*1.38/(flN-1);return [2.18*sin(a),.022,2.18*cos(a)]})
   for(let i=0;i<flN-1;i++){
    quad(flIn[i],flIn[i+1],flOut[i+1],flOut[i],cyan,teal,0x000000,0x000000)
   }
   // Flush glowing amber-orange floor chevron accents on the left grating foreground (clear of rods, zero walk height)
   for(const cx of [.10,1.55]){
    for(const s of [-1,1]){
     quad([cx-.12,.044,2.92],[cx+.12,.044,2.92],[cx+.52,.044,2.92+s*.58],[cx+.28,.044,2.92+s*.58],orange,honey,0x000000,0x000000)
    }
   }
   batch=solid
   // Three paper-thin glossy iridescent goo-drip puddles tucked right against the sump base (strictly out of walk lanes)
   for(const [px,pz,pr,cA,cB] of [[1.15,1.42,.15,lime,emerald],[.52,1.74,.13,magenta,violet],[1.72,.82,.12,cyan,teal]]){
    const pf=table(px,.018,pz)
    const pRim=loop(10,t=>{const w=1+.18*sin(3*t+.5);return pf(pr*w*cos(t),pr*w*sin(t),0)})
    disc(pf(0,0,.005),pRim,cA)
    const pIn=loop(10,t=>{const w=.56+.12*cos(3*t);return pf(pr*w*cos(t),pr*w*sin(t),.007)})
    disc(pf(0,0,.009),pIn,cB)
    egg([px-.02,.026,pz+.02],pr*.22,.006,pr*.16,white,ice,cA,4)
   }
  }

  const finish=(b,alpha,anchor,name,scale=1,additive=false)=>{
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3))
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:alpha<1||additive,opacity:alpha,depthWrite:alpha===1&&!additive})
   if(additive)mat.blending=T.AdditiveBlending
   const m=new T.Mesh(geometry,mat)
   m.name=name
   m.position.copy(V(...anchor.at(0,0,0)));m.rotation.y=anchor.ry;m.scale.setScalar(scale)
   ctx.groups[GROUP].add(m)
  }
  finish(solid,1,base,'Mondomold • live pour')
  finish(glass,.22,base,'Mondomold • safety lens and pitcher')
  finish(glow,.54,base,'Mondomold • backlit glow & lamp pools',1,true)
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

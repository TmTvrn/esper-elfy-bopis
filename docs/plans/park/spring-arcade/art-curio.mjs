// Art Room (#45) seat: art-curio. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Curio and charm products plus the park store product lines, one feature display in each line's home zone.
//
//  OPAL ATELIER (A1, level 2, floor y 12.08, x 26..40, z 23..35). The room opens to the south, so every display faces south.
//    Charm row (z 31.3, faces south, between the knit-rail island z 28.55..29.45 and the north charm run z 34.05):
//      Charmstorm Studio (#37) x 28.0..31.4  |  Static Bloom dial (#39) x 32.0..34.2  |  blinkcase bag and charms (#40) x 34.8..37.0
//    Scent row (z 25.5, faces south, 1.9 m behind the frontage, 1.6 m from the east run at x 38.8):
//      Chrome Fang (#43) x 27.0..28.8 | Bad Apple (#44) x 29.1..30.9 | Odd Orchid pair (#123) x 31.2..33.0 | Velvet Chainsaw (#48) x 33.3..35.3 | Velvet Comet (#41) x 35.6..37.4
//      The two velvet cases are neighbours on purpose: Steven asked to explore the Chainsaw case alongside the earlier purse.
//    Bohemian Blends lettering (#79): a two-faced hanging plate over the knit-rail island, centre (33, 29).
//  GOO SLUICE (S3, level 0, x -40..-28, z 18..42): Mondomold feature island in the north nook, centre (-30.4, 36.2).
//  GRIN THEATRE (L1): Split Grins Glow Fangs mascot logo on the entrance header block above the name sign, centre (-30, 59.7).
// Aisles: both Opal Atelier rows leave at least 1.2 m to the island, the north run and the east run (1.4 m to the east run at the scent row); the west end of the charm
// row keeps a 2.0 m gap and the east end 3.0 m, so shoppers can still reach the north run.
// Not placed on purpose: Rare Candy Spark Twist (#52) is a snack/drink product and belongs in Pantry Row (see applied/curio.md).
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
const PI=Math.PI
const GROUP='curio1'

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
function nameWord(str,fg){return (a,cw,ch)=>{a.font=`900 ${ch*.7}px ${FONT}`;a.fillStyle=fg;a.textAlign='center';a.textBaseline='middle';a.fillText(str,cw/2,ch*.54,cw*.94)}}

export default function build(){
 const {put,sign,group}=ctx
 group(GROUP)
 const qy=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
 const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
 const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)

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
  const plate=(key,cw,ch,draw,u,h,v,w,hh)=>{
   const [X,Y,Z]=at(u,h,v),o=new T.Mesh(new T.PlaneGeometry(w,hh),canvasMat(key,cw,ch,draw))
   o.position.copy(V(X,Y,Z));o.rotation.y=ry;ctx.groups[GROUP].add(o)
  }
  const label=(str,u,h,v,w,hh,bg='#241338',fg='#ffe4b8')=>sign(str,...at(u,h,v),w,hh,bg,ry,fg)
  // a smooth tube through local points (u,h,v)
  const tube=(pts,r,c)=>ctx.tube(pts.map(p=>at(...p)),r,c,false,true)
  return {at,part,box,ball,disc,rod,col,ring,plate,label,tube,ry}
 }
 // Opal Atelier pedestal: dark body, pale top slab, a lit trim strip and a name plate on the front.
 function ped(f,w,d,body,trim,name,hp=.5){
  f.box(0,hp/2,0,w,hp,d,body)
  f.box(0,hp+.03,0,w+.08,.06,d+.08,'#f4e6d0')
  f.box(0,.09,d/2+.012,w-.1,.05,.01,trim,0,true)
  if(name)f.label(name,0,hp*.52,d/2+.014,Math.min(w-.3,1.9),.26)
 }
 const FY=12.08,SOUTH=-PI/2,NORTH=PI/2

 // ======================================================================================================================
 // CHARM ROW (z 31.3), north of the knit-rail island, in front of the charm run (A1/W)
 // ======================================================================================================================

 // ---- #37 Charmstorm Studio (keep): the whole board is the display. Lanes of teal in a purple tray, lettered charms on a cord.
 {
  const f=frame(29.7,FY,31.3,SOUTH)
  ped(f,3.4,1.1,'#4a1f7a','#ff4fb0','Charmstorm Studio')
  f.box(0,1.55,-.32,3.4,2.1,.14,'#5a2a90')                                       // purple tray board
  for(const [h,w,hh] of [[2.12,3.1,.74],[1.52,2.0,.5],[.93,3.1,.6]])f.box(0,h,-.24,w,hh,.04,'#18b4b2')   // three teal lanes
  f.box(0,2.46,-.2,3.0,.03,.03,'#ff4fa0')                                        // pink cord
  f.plate('charmstorm',1500,200,charmstormLetters,0,2.1,-.19,3.0,.62)
  f.plate('studio',720,120,studioTiles,0,1.52,-.19,1.9,.32)
  // lower lane: pink rope with the bead run, one loose glitter bead in its pocket
  f.box(-.3,.93,-.17,2.4,.07,.05,'#ff4fa0')
  f.box(.95,.93,-.17,.28,.07,.05,'#b8bfcb')                                     // silver rope end
  f.ball(-1.28,.95,-.1,.24,.22,.2,'#9a5fe0',false,'round')                        // fuzzy pom
  f.rod(-.88,.93,-.1,.15,.34,'#c9d2e4')                                          // chrome bead
  f.rod(-.5,.93,-.1,.14,.3,'#58d8d4')                                            // teal gel bead
  f.rod(-.14,.93,-.1,.14,.3,'#f48ac0')                                           // confetti bead
  f.rod(.24,.93,-.1,.15,.34,'#7ee02a')                                           // check bead
  f.disc(1.2,.93,-.2,.22,.03,'#0e8a86')
  f.rod(1.2,.93,-.1,.15,.32,'#ffd21a')
  for(const [u,h,w,hh] of [[-1.6,2.5,.3,.2],[1.6,.58,.3,.2]])f.ball(u,h,-.2,w,hh,.06,'#ff3f9f',false,'round')   // slime splats
  f.ball(-1.2,2.5,-.2,.07,.05,.04,'#ff3f9f')
  // loose letter charms and a cord roll on the counter
  ;['#f06bb0','#3ad6d0','#ffd21a','#9a5fe0','#7ee02a','#ff9a3c'].forEach((c,i)=>f.box(-1.2+i*.34,.64,.18,.2,.2,.14,c,(i%2?.2:-.15)))
  f.rod(1.1,.62,.3,.12,.2,'#ff4fa0')
 }

 // ---- #39 Static Bloom (salvage-element: the dial or earring idea only). A lit four-petal bloom dial, and two ear-cuff dials on navy horns.
 {
  const f=frame(33.1,FY,31.3,SOUTH)
  ped(f,2.2,1.1,'#14264d','#c8ff2a','Static Bloom')
  f.ball(0,.52,0,1.0,.24,.52,'#1a2f63',false,'dome')                              // knit mound
  const dial=(u,h,v,r)=>{
   f.disc(u,h,v,r,.1,'#d2d9df')                                                  // silver bezel
   f.disc(u,h,v+.012,r*.9,.1,'#18281a')
   f.disc(u,h,v+.02,r*.82,.1,'#5f8f10',true)
   for(const [dx,dy,w,hh] of [[0,.4,.26,.46],[0,-.4,.26,.46],[.4,0,.46,.26],[-.4,0,.46,.26]])
    f.ball(u+dx*r,h+dy*r,v+.07,r*w,r*hh,.05,'#d4ff3a',true)
   f.ball(u,h,v+.1,r*.14,r*.14,.06,'#e6ebf5')
   f.part('tri',u+r*.62,h+r*.72,v+.08,r*.26,r*.34,.03,'#ff6b5a',-.35,0,true)       // coral bolt
   f.box(u+r*1.05,h,v,r*.2,r*.5,r*.4,'#aab2bd')                                   // knurled nub
  }
  f.col(0,.5,-.3,.03,1.75,'#8a95a1')
  dial(0,2.3,-.3,.66)
  for(const [u,hh,ww,lean,dh,dr] of [[-.62,1.0,.36,.22,.92,.2],[.56,.8,.32,-.28,.76,.18]]){
   f.part('spire',u,.5+hh/2,0,ww,hh,ww,'#13264f',lean)                              // navy velvet horn
   dial(u+lean*-.12,dh+.2,.28,dr)
   for(const [R,c] of [[.27,'#f2f2f2'],[.24,'#16161c']])f.ring(u+lean*-.12-dr*1.15,dh+.2,.18,R*dr/.2*.8,2.2,c)   // striped cuff behind
  }
 }

 // ---- #40 blinkcase (salvage-element: the soft bag and the charms only; no wordmark). Holographic puffy bag and oval acrylic charms.
 {
  const f=frame(35.9,FY,31.3,SOUTH)
  ped(f,2.2,1.1,'#1c1250','#b78cff','blinkcase')
  f.box(0,1.6,-.45,2.2,2.3,.06,'#2a1a7a')                                       // indigo backdrop
  for(let i=0;i<5;i++)f.box(-.8+i*.4,.62,-.4,.34,.07,.04,['#ff7ad0','#ffd24a','#6ae0ff','#b78cff','#8dffb0'][i],0,true)
  // bag
  f.ball(-.28,.98,-.05,.66,.44,.34,'#b79af2',false,'round')
  const rnd=rng(40),pastel=['#dccbff','#f7bde8','#bfe3ff','#ffd9f6','#cfc0ff']
  for(let k=0;k<17;k++){const a=rnd()*6.28,r=Math.sqrt(rnd())*.82,u=-.28+cos(a)*r*.52,h=.98+sin(a)*r*.32;f.ball(u,h,.27-(r*r)*.07,.09+rnd()*.07,.09+rnd()*.06,.04,pastel[k%5])}
  for(let k=-8;k<=8;k++){const u=-.28+k*.07,h=1.22+.07*(1-(k/8)**2);f.box(u,h,.24,.045,.03,.05,k%2?'#d2d9df':'#8a95a1',0,false)}
  f.box(-.28,1.24,.18,1.1,.025,.04,'#6a46b8')                                    // zip opening
  f.box(.42,1.17,.27,.07,.16,.05,'#e6ebf5')                                       // slider
  f.ring(.42,1.06,.27,.05,3,'#d2d9df')
  // hero charm: planet and stars in a clear oval, hung from a silver arm
  f.col(.96,.5,-.1,.016,2.2,'#d2d9df')
  f.box(.84,2.7,-.1,.26,.03,.03,'#d2d9df')
  f.ball(.72,1.95,.04,.34,.54,.07,'#eadcff')
  f.ball(.72,1.95,.0,.37,.57,.05,'#f6b8ee')
  f.ring(.72,2.56,.06,.05,3,'#d2d9df')
  f.col(.72,2.56,.06,.008,.14,'#d2d9df')
  f.ball(.72,2.09,.1,.16,.16,.08,'#f08cd6')
  f.ring(.72,2.09,.12,.27,2,'#e6ebf5',false,1.1,.3)
  for(let k=0;k<10;k++){const a=rnd()*6.28,r=rnd();f.part('tri',.72+cos(a)*r*.24,1.66+Math.abs(sin(a))*r*.14,.1,.09,.09,.03,['#ff7ad0','#6ae0ff','#ffd24a','#b78cff'][k%4],rnd()*3)}
  // three small round charms on a rail
  f.rod(-.28,2.3,-.2,.012,1.0,'#d2d9df')
  ;[[-.6,'#6ae0ff'],[-.28,'#ff7ad0'],[.04,'#ffd24a']].forEach(([u,c])=>{f.col(u,2.06,-.2,.008,.24,'#d2d9df');f.ball(u,1.96,-.2,.1,.1,.03,c);f.ball(u,1.96,-.17,.06,.06,.03,'#f0e6ff')})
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

 // ---- #44 Bad Apple (rework): keep the purple and the spooky eyes, swap the apple for a simple invented fruit.
 //      The fruit here is a squat three-lobed "gloombulb" in glossy magenta with a lime ring orbiting it. No bite, no plaster, no apple.
 {
  const f=frame(30.0,FY,25.5,SOUTH)
  ped(f,1.8,1.2,'#1c1226','#c8ff2a','Bad Apple')
  f.ball(0,1.05,0,.46,.5,.4,'#a31d78')                                           // three overlapping lobes
  f.ball(-.33,.98,.02,.36,.43,.34,'#8f1a6c')
  f.ball(.33,.98,.02,.36,.43,.34,'#8f1a6c')
  f.ball(-.18,1.2,.34,.1,.14,.03,'#f2a6dc')                                       // gloss
  f.plate('badapple',420,230,nameWord('Bad Apple','#ffffff'),0,.96,.43,.78,.38)
  f.col(0,1.5,0,.3,.1,'#16101e')
  for(let k=-3;k<=3;k++)f.box(k*.082,1.55,.3,.05,.1,.03,k%2?'#16101e':'#ff3fa8')   // hazard collar
  f.ball(0,1.72,.04,.34,.22,.3,'#0c0614',false,'dome')                            // dark mouth
  for(const s of [-1,1])f.ball(s*.1,1.72,.16,.035,.1,.02,'#ffd21a',true,'seed',-s*.4)   // spooky eyes
  f.ball(.34,1.62,0,.2,.14,.26,'#7c3fe0',false,'stone')                           // purple gem cap, hinged open
  f.ball(-.12,1.98,0,.42,.26,.36,'#8a4df0',false,'stone',.5)
  f.box(.28,1.7,.04,.08,.1,.08,'#d9a63a')                                         // brass hinge
  f.ball(.55,2.05,0,.3,.07,.14,'#9be82a',false,'seed',.5)                         // lime leaf
  f.col(.5,1.78,0,.015,.22,'#d9a63a')
  f.disc(.62,1.9,.05,.1,.04,'#d9a63a')
  f.ring(0,1.25,0,.86,2.4,'#c8ff2a',true,1.32,.22)                                 // lime orbit
 }

 // ---- #123 Odd Orchid (keep the two characters; #124 logo and #125 scene stay reference only; name and logo are pending a GPT Image rethink).
 //      Two original alien friends in knits on one plinth between Bad Apple and Velvet Chainsaw: a tall teal one in a pink and lime stripe
 //      jumper with long braids and looped antennae, and a lilac one in a blue collared jumper with a heart cut-out and a faceted bubble helm.
 {
  const f=frame(32.1,FY,25.5,SOUTH)
  ped(f,1.8,1.2,'#5a2a5e','#ffd21a','(new name)')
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
  const f=frame(34.3,FY,25.5,SOUTH)
  ped(f,2.0,1.2,'#17101a','#ff2f8a','Velvet Chainsaw')
  f.box(0,.65,0,1.85,.3,.9,'#120c14')
  f.box(0,.81,0,1.68,.02,.72,'#7a1038')                                          // maroon velvet tray
  f.box(0,1.6,-.42,1.85,1.6,.12,'#120c14',0)                                     // lid, standing open
  f.plate('chainsaw',1100,620,chainsaw,0,1.85,-.35,1.75,.96)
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
  const f=frame(36.5,FY,25.5,SOUTH)
  ped(f,1.8,1.2,'#4a0f33','#ff5a8a','Velvet Comet')
  f.box(0,1.3,-.45,1.8,1.6,.08,'#5b1040')                                        // plum velvet drape
  f.plate('comet',900,360,comet,0,2.22,-.38,1.7,.68)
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
 //      A two-faced hanging plate over the knit-rail island, on brass posts at both ends of the island.
 {
  const top=FY+1.6                                                               // island top
  for(const u of [29.0,37.0])ctx.beam([u,top,29],[u,FY+3.7,29],.03,'#d9a63a')
  for(const [th,v] of [[SOUTH,.07],[NORTH,.07]]){
   const f=frame(33,FY,29,th)
   f.box(0,3.7,0,4.0,1.2,.1,'#14061a')
   f.plate('bohemian',1200,380,bohemian,0,3.7,v,3.92,1.12)
  }
 }

 // ======================================================================================================================
 // GOO SLUICE: Mondomold feature island (#62), now in the west outfall room of the Sluice (art-goo2 moved it)
 // ======================================================================================================================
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
   ring:(u,h,v,R,th,...r)=>raw.ring(...sc(u,h,v),R*K,th*K,...r),
   tube:(pts,r,c)=>raw.tube(pts.map(p=>sc(...p)),r*K,c),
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
 }

 // ======================================================================================================================
 // GRIN THEATRE: Split Grins Glow Fangs mascot logo (#78) on the entrance header above the name sign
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

// Art Room (#45) seat: art-water. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Products #181-197 "Slime and water toys" (Steven, Products 181-209 notes). Presentation only: no layout.json item,
// stock row or schedule row is touched.
//
//  WATER PLAY CORNER (Agate Lagoon S7, level 0, room b [-35.5, 42, 9.5, 10]), along the west wall, facing east into the 1.7 m aisle
//    between the wall and the S7/I island. The Sniffle cabinet (x -35.3..-34.5, z 47.55..49.05) stays untouched in the middle.
//    z 44.35..46.75  Splash Targets: the carnival knockdown game (hero). Navy table and basin, three tip-back alien targets,
//                    a swivel water gun, a scalloped awning with bulbs, header plate and the "Drop Trio" emblem above.
//    z 49.2..50.9    Triple Spray blasters on a pegboard (companion product) over the Puddlepuff float-ring tub and its logo.
//  SLIME DIVISION stretch lab + Sludge Wink placeholder: S7 east wall just outside the Goo Sluice exit (the sluice interior is full
//    after goo2), bench x -27.5..-26.62, z 45.65..47.85, facing west into the aisle; Wink plush shelf above it. Clear of Blue Basin
//    (z 47.95..49.65), the S7/E run (z to 45.5) and the S7/I island (east end x -28.75, 1.25 m aisle).

// Original names and art only: no playing cards, no Earth animals, no real marks. "Three Aces" is replaced by "Drop Trio";
// Tumbletub is replaced by "Puddlepuff"; the radiation trefoil of the old Slime Division logo is replaced by a spiral gauge.
import * as T from 'three'
import puddleArt from '../../../assets/logos/prevn32-puddlepuff-wall.jpg?inline'      // N32 Neon study, 2.56:1 crop
import tripleArt from '../../../assets/logos/prevn31-triple-spray-box.jpg?inline'     // N31 Neon study, box-front label
import {V,ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import {placeCast} from '../../people/sculpted-cast.mjs'
import {roundedRectPath} from '../../core/canvas.mjs'
import {requestRedraw} from '../../core/redraw.mjs'

const PI=Math.PI
const F=ctx.D.levels['0']+.08
const NAVY='#13306a', NAVY2='#1b3a86', LIME='#7fe030', SKY='#4fb4f0', WHITE='#f4fbff', ORANGE='#ff8a1f', RED='#f2493a', BLUE='#2f6fe8', GREEN='#6fd62a'

// ---- canvas plates ------------------------------------------------------------------------------------------------
const mats=new Map()
const imgLoader=new T.TextureLoader()
function canvasMat(key,cw,ch,draw,alpha=true){
 if(typeof draw==='string'&&!mats.has(key)){                 // preview: a flat image print instead of the drawn plate
  const t=imgLoader.load(draw,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  mats.set(key,new T.MeshBasicMaterial({map:t,transparent:alpha,alphaTest:alpha?.04:0,side:T.DoubleSide}))
 }
 if(!mats.has(key)){
  const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
  draw(cv.getContext('2d'),cw,ch)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  mats.set(key,new T.MeshBasicMaterial({map:t,transparent:alpha,alphaTest:alpha?.04:0,side:T.DoubleSide}))
 }
 return mats.get(key)
}
const FONT='"Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif'
const BLACK='"Arial Black","Trebuchet MS",Verdana,sans-serif'


// Alien droplet: a rounded drop with one big slit-pupil eye. Replaces the three ace-of-spades marks.
function drop(a,cx,cy,r,c,tilt=0){
 a.save();a.translate(cx,cy);a.rotate(tilt)
 a.beginPath();a.moveTo(0,-r*1.55);a.bezierCurveTo(r*.5,-r*.8,r*1.05,-r*.35,r*1.0,r*.35);a.bezierCurveTo(r*.95,r*1.0,r*.5,r*1.25,0,r*1.25)
 a.bezierCurveTo(-r*.5,r*1.25,-r*.95,r*1.0,-r,r*.35);a.bezierCurveTo(-r*1.05,-r*.35,-r*.5,-r*.8,0,-r*1.55);a.closePath()
 a.fillStyle=c;a.fill();a.lineWidth=r*.16;a.strokeStyle='#ffffff';a.stroke()
 a.fillStyle='rgba(255,255,255,.35)';a.beginPath();a.ellipse(-r*.45,-r*.15,r*.16,r*.42,.35,0,tau);a.fill()
 a.fillStyle='#ffffff';a.beginPath();a.ellipse(0,r*.28,r*.55,r*.42,0,0,tau);a.fill()
 a.fillStyle='#0b1a40';a.beginPath();a.ellipse(r*.04,r*.3,r*.13,r*.34,0,0,tau);a.fill()
 a.fillStyle='#ffffff';a.beginPath();a.arc(r*.0,r*.18,r*.05,0,tau);a.fill()
 a.restore()
}

// #192-derived emblem. Keeps the deep blue vignette, the wet grass line, the white bevel, the lime and blue palette and the
// glossy water ribbons. New: three alien droplets instead of aces, no sprinkler head, name "Drop Trio" over a lime "Splash" banner.
function emblem(a,W,H){
 const g=a.createRadialGradient(W/2,H*.42,W*.06,W/2,H*.5,W*.78);g.addColorStop(0,'#2358b8');g.addColorStop(.5,'#0b2a6b');g.addColorStop(1,'#020822')
 a.fillStyle=g;a.fillRect(0,0,W,H)
 const shield=inset=>{a.beginPath();a.moveTo(70+inset,112+inset);a.lineTo(140+inset,66+inset);a.lineTo(372-inset,66+inset);a.lineTo(442-inset,112+inset);a.lineTo(442-inset,332-inset);a.lineTo(256,478-inset*1.4);a.lineTo(70+inset,332-inset);a.closePath()}
 shield(0);a.lineJoin='round';a.lineWidth=20;a.strokeStyle='#ffffff';a.stroke();a.fillStyle='#0d2d72';a.fill()
 shield(14);a.lineWidth=7;a.strokeStyle='#58d83a';a.stroke()
 // water ribbons fanning out behind the drops
 a.lineCap='round'
 for(const [sx,c1x,c1y,ex,ey,w] of [[256,190,240,96,222,12],[256,170,200,118,160,9],[256,322,240,416,222,12],[256,342,200,394,160,9],[256,256,180,256,92,8]]){
  a.strokeStyle='#bff0ff';a.lineWidth=w;a.beginPath();a.moveTo(sx,312);a.quadraticCurveTo(c1x,c1y,ex,ey);a.stroke()
  a.strokeStyle='#ffffff';a.lineWidth=w*.3;a.beginPath();a.moveTo(sx,312);a.quadraticCurveTo(c1x,c1y-4,ex,ey-4);a.stroke()
 }
 for(const [x,y,r] of [[100,205,6],[84,178,4],[412,205,6],[430,176,4],[200,112,5],[318,112,5],[128,140,4],[386,140,4]]){a.fillStyle='#d8f6ff';a.beginPath();a.arc(x,y,r,0,tau);a.fill()}
 // the three droplets, centre one raised and bigger
 drop(a,188,206,40,'#58d83a',-.22);drop(a,324,206,40,'#ff4a3a',.22);drop(a,256,176,52,'#2a7bff',0)
 // wet grass line
 for(let i=0;i<40;i++){
  const x=104+i*7.2, h=26+((i*37)%18), lean=((i*53)%11-5)
  a.fillStyle=i%3?'#2fae35':'#7be34a';a.beginPath();a.moveTo(x-5,330);a.lineTo(x+lean,330-h);a.lineTo(x+5,330);a.closePath();a.fill()
 }
 // name: chunky white, navy outline, then a lime banner
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 a.font=`900 74px ${BLACK}`;a.lineWidth=16;a.strokeStyle='#0a1d52';a.strokeText('DROP TRIO',256,372,320);a.fillStyle='#ffffff';a.fillText('DROP TRIO',256,372,320)
 a.fillStyle='#0a1d52';a.beginPath();a.moveTo(112,412);a.lineTo(400,412);a.lineTo(376,452);a.lineTo(136,452);a.closePath();a.fill();a.strokeStyle='#ffffff';a.lineWidth=5;a.stroke()
 a.font=`900 44px ${BLACK}`;a.fillStyle='#9cf03a';a.fillText('SPLASH',256,433,210)
 drop(a,256,468,9,'#2a7bff',0)
}

// Puddlepuff logo: #196 Tumbletub's graphic style (puffy inflatable letters, one colour each, bobbing on a clear water line)
// under a new name, with a ringed-planet float as the central symbol in place of the floating rings.
function puddlepuff(a,W,H){
 const cols=['#ffc61a','#3fc7ee','#ff6fa8','#2f5be0','#9a6cf0','#5fd896','#ff7b5a','#48b8f2','#ffc61a','#ff6fa8']
 // ringed planet float behind the middle letters
 const px=W/2, py=H*.2, pr=H*.17
 a.save();a.translate(px,py);a.rotate(-.35)
 a.strokeStyle='#8fe8ff';a.lineWidth=pr*.34;a.beginPath();a.ellipse(0,0,pr*2.05,pr*.62,0,Math.PI,tau);a.stroke()
 const pg=a.createRadialGradient(-pr*.35,-pr*.35,pr*.1,0,0,pr);pg.addColorStop(0,'#fff2a0');pg.addColorStop(1,'#ffb420');a.fillStyle=pg;a.beginPath();a.arc(0,0,pr,0,tau);a.fill()
 a.strokeStyle='#ffffff';a.lineWidth=5;a.stroke()
 a.strokeStyle='#8fe8ff';a.lineWidth=pr*.34;a.beginPath();a.ellipse(0,0,pr*2.05,pr*.62,0,0,Math.PI);a.stroke()
 a.strokeStyle='rgba(255,255,255,.7)';a.lineWidth=pr*.07;a.beginPath();a.ellipse(0,0,pr*2.05,pr*.62,0,.25,Math.PI-.25);a.stroke()
 a.restore()
 for(const [x,y,r,c] of [[W*.17,H*.24,26,'#ff6fa8'],[W*.83,H*.26,30,'#9a6cf0'],[W*.09,H*.5,14,'#3fc7ee'],[W*.93,H*.5,16,'#ffc61a'],[W*.3,H*.12,12,'#5fd896'],[W*.72,H*.1,14,'#ff7b5a']]){
  a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,tau);a.fill();a.fillStyle='rgba(255,255,255,.55)';a.beginPath();a.arc(x-r*.3,y-r*.3,r*.3,0,tau);a.fill()
 }
 const str='PUDDLEPUFF', n=str.length
 let px2=H*.5;a.font=`900 ${px2}px ${FONT}`
 const wd=[...str].map(c=>a.measureText(c).width), tot=wd.reduce((u,v)=>u+v,0)
 if(tot>W*.9){px2*=W*.9/tot;a.font=`900 ${px2}px ${FONT}`;for(let i=0;i<n;i++)wd[i]=a.measureText(str[i]).width}
 let x=(W-wd.reduce((u,v)=>u+v,0))/2
 a.textBaseline='middle';a.textAlign='center';a.lineJoin='round'
 ;[...str].forEach((c,i)=>{
  const cx=x+wd[i]/2, cy=H*.58+((i%2)?-1:1)*H*.025, rot=((i*7)%5-2)*.035
  a.save();a.translate(cx,cy);a.rotate(rot)
  a.strokeStyle='rgba(10,50,110,.55)';a.lineWidth=px2*.2;a.strokeText(c,px2*.02,px2*.035)
  a.strokeStyle=cols[i];a.lineWidth=px2*.16;a.strokeText(c,0,0);a.fillStyle=cols[i];a.fillText(c,0,0)
  a.fillStyle='rgba(255,255,255,.6)';a.beginPath();a.ellipse(-wd[i]*.2,-px2*.22,wd[i]*.1,px2*.08,-.5,0,tau);a.fill()
  a.restore();x+=wd[i]
 })
 // clear water line across the lower letters
 a.beginPath();a.moveTo(0,H*.74)
 for(let i=0;i<=24;i++)a.lineTo(W*i/24,H*.74+Math.sin(i*.9)*H*.025)
 a.lineTo(W,H);a.lineTo(0,H);a.closePath();a.fillStyle='rgba(126,222,246,.62)';a.fill()
 a.strokeStyle='rgba(255,255,255,.85)';a.lineWidth=5;a.beginPath()
 for(let i=0;i<=24;i++){const y=H*.74+Math.sin(i*.9)*H*.025;i?a.lineTo(W*i/24,y):a.moveTo(0,y)}
 a.stroke()
}

// Slime Division logo (#183): keep the lime dripping SLIME, the riveted steel DIVISION with the slime-filled O, SPECIMEN 07
// tag and hazard strip. The radiation trefoil is replaced by a spiral gauge.
function slimeDivision(a,W,H,flavour='',fc='#ff9a1f'){
 a.fillStyle='#1b1030';roundedRectPath(a,0,0,W,H,H*.07);a.fill()
 const pipe=(x0,y0,x1,y1,c,w)=>{a.strokeStyle=c;a.lineWidth=w;a.lineCap='round';a.beginPath();a.moveTo(x0,y0);a.quadraticCurveTo((x0+x1)/2-H*.05,(y0+y1)/2,x1,y1);a.stroke()}
 pipe(W*.06,H*.55,W*.1,H*.2,'#ff8a1f',H*.05);pipe(W*.04,H*.62,W*.08,H*.34,'#2a6cf0',H*.04);pipe(W*.94,H*.4,W*.9,H*.7,'#ff8a1f',H*.05);pipe(W*.96,H*.3,W*.93,H*.6,'#2a6cf0',H*.04)
 // spiral gauge
 const gx=W*.14, gy=H*.17, gr=H*.1
 a.fillStyle='#c8ced6';a.beginPath();a.arc(gx,gy,gr*1.2,0,tau);a.fill();a.fillStyle='#ffd21a';a.beginPath();a.arc(gx,gy,gr,0,tau);a.fill()
 a.strokeStyle='#1b1030';a.lineWidth=gr*.2;a.beginPath();for(let t=0;t<=1;t+=.02){const rr2=gr*.15+gr*.7*t, an=t*tau*1.6;t?a.lineTo(gx+rr2*cos(an),gy+rr2*sin(an)):a.moveTo(gx+rr2*cos(an),gy+rr2*sin(an))};a.stroke()
 // SLIME
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 a.font=`900 ${H*.4}px ${FONT}`
 a.strokeStyle='#3a1560';a.lineWidth=H*.07;a.strokeText('SLIME',W*.5,H*.35,W*.72)
 a.fillStyle='#a4f01c';a.fillText('SLIME',W*.5,H*.35,W*.72)
 a.fillStyle='rgba(255,255,255,.45)';a.fillRect(W*.2,H*.2,W*.6,H*.018)
 for(const [dx,dl] of [[.2,.12],[.31,.08],[.43,.16],[.55,.09],[.66,.13],[.78,.1]]){
  a.fillStyle='#a4f01c';roundedRectPath(a,W*dx,H*.4,W*.022,H*dl,W*.011);a.fill();a.beginPath();a.arc(W*dx+W*.011,H*(.4+dl),W*.018,0,tau);a.fill()
 }
 // DIVISION on riveted steel
 const pg=a.createLinearGradient(0,H*.5,0,H*.72);pg.addColorStop(0,'#eef1f4');pg.addColorStop(1,'#9aa2ad')
 a.fillStyle=pg;roundedRectPath(a,W*.1,H*.5,W*.8,H*.2,H*.025);a.fill();a.strokeStyle='#2b2f38';a.lineWidth=5;a.stroke()
 a.fillStyle='#ff8a1f'
 for(const k of [.2,.38,.62,.8]){a.save();a.translate(W*k,H*.6);a.rotate(.5);a.fillRect(-W*.006,-H*.07,W*.012,H*.14);a.fillRect(W*.014,-H*.07,W*.01,H*.14);a.restore()}
 a.fillStyle='#2a2f3a';a.font=`900 ${H*.17}px ${BLACK}`;a.fillText('DIVISION',W*.5,H*.6,W*.74)
 a.fillStyle='#8b94a0'
 for(const [x,y] of [[.12,.52],[.88,.52],[.12,.68],[.88,.68]]){a.beginPath();a.arc(W*x,H*y,H*.012,0,tau);a.fill()}
 // SPECIMEN 07 tag
 a.fillStyle='#ff8a1f';roundedRectPath(a,W*.68,H*.06,W*.22,H*.14,H*.02);a.fill();a.fillStyle='#1b1030';a.font=`900 ${H*.04}px ${BLACK}`;a.fillText('SPECIMEN',W*.77,H*.1)
 a.font=`900 ${H*.075}px ${BLACK}`;a.fillText('07',W*.77,H*.16)
 // hazard strip
 a.fillStyle='#ffd21a';roundedRectPath(a,W*.2,H*.76,W*.6,H*.1,H*.015);a.fill()
 a.save();roundedRectPath(a,W*.2,H*.76,W*.6,H*.1,H*.015);a.clip();a.fillStyle='#1b1030'
 for(let i=-4;i<18;i++){a.beginPath();a.moveTo(W*.2+i*W*.03,H*.86);a.lineTo(W*.2+i*W*.03+W*.015,H*.86);a.lineTo(W*.2+i*W*.03+W*.04,H*.76);a.lineTo(W*.2+i*W*.03+W*.025,H*.76);a.fill()}
 a.restore()
 a.fillStyle='#ffd21a';a.fillRect(W*.29,H*.77,W*.42,H*.08);a.fillStyle='#1b1030';a.font=`900 ${H*.04}px ${BLACK}`;a.fillText('NON-HAZARDOUS COMPOUND.',W*.5,H*.81,W*.4)
 if(flavour){a.fillStyle=fc;roundedRectPath(a,W*.3,H*.89,W*.4,H*.08,H*.02);a.fill();a.fillStyle='#1b1030';a.font=`900 ${H*.055}px ${BLACK}`;a.fillText(flavour,W*.5,H*.93,W*.36)}
}

// Sludge Wink drip lettering (#185): pink dripping SLUDGE over a toxic lime splash, punk-black outline.
function sludgeWord(a,W,H){
 a.fillStyle='#b8f01c';a.beginPath();a.moveTo(0,H*.55)
 for(let i=0;i<=12;i++)a.lineTo(W*i/12,H*(.35+((i*37)%5)*.04))
 a.lineTo(W,H*.9);for(let i=12;i>=0;i--)a.lineTo(W*i/12,H*(.82+((i*19)%4)*.05));a.closePath();a.fill()
 a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
 a.font=`900 ${H*.62}px ${FONT}`;a.strokeStyle='#14101e';a.lineWidth=H*.12;a.strokeText('Sludge',W*.5,H*.46,W*.92);a.fillStyle='#ff4f9c';a.fillText('Sludge',W*.5,H*.46,W*.92)
 a.fillStyle='rgba(255,255,255,.5)';a.fillRect(W*.12,H*.24,W*.7,H*.025)
 for(const x of [.2,.36,.52,.7,.82]){a.fillStyle='#ff4f9c';roundedRectPath(a,W*x,H*.62,W*.03,H*.2,W*.015);a.fill();a.beginPath();a.arc(W*x+W*.015,H*.84,W*.022,0,tau);a.fill()}
}

// Small plates: header strips and labels.
function header(a,W,H,txt,fg,bg,rim,sub){
 a.fillStyle=bg;roundedRectPath(a,0,0,W,H,H*.18);a.fill();a.lineWidth=H*.07;a.strokeStyle=rim;a.stroke()
 a.fillStyle=fg;a.textAlign='center';a.textBaseline='middle';a.font=`900 ${H*(sub?.5:.62)}px ${BLACK}`
 a.fillText(txt,W*.5,H*(sub?.38:.52),W*.9)
 if(sub){a.font=`700 ${H*.22}px ${FONT}`;a.fillStyle=rim;a.fillText(sub,W*.5,H*.76,W*.9)}
}
function tankDecal(a,W,H){drop(a,W*.2,H*.5,H*.22,'#58d83a',-.2);drop(a,W*.5,H*.46,H*.27,'#2a7bff',0);drop(a,W*.8,H*.5,H*.22,'#ff4a3a',.2)}

export default function build(){
 const {put,box,beam,tube}=ctx
 const G=ctx.group('water0')
 const M=(geo,mat,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.copy(V(x,y,z));m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);G.add(m);return m}
 const plate=(key,cw,ch,draw,x,y,z,w,h,angle)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),canvasMat(key,cw,ch,draw));o.position.copy(V(x,y,z));o.rotation.y=angle;G.add(o);return o}
 const sph=new T.SphereGeometry(1,18,12), cube=new T.BoxGeometry(1,1,1), cyl=new T.CylinderGeometry(1,1,1,24)
 const glass=(c,o=.4)=>new T.MeshStandardMaterial({color:c,transparent:true,opacity:o,roughness:.12,depthWrite:false,side:T.DoubleSide})
 const gloss=(c)=>new T.MeshStandardMaterial({color:c,roughness:.28})
 const foamMat=new T.MeshBasicMaterial({color:'#eefcff',transparent:true,opacity:.86,side:T.DoubleSide,depthWrite:false})
 const rippleMat=new T.MeshBasicMaterial({color:'#d6f7ff',transparent:true,opacity:.74,side:T.DoubleSide,depthWrite:false})
 // Lightweight horizontal ripple & foam strips (y = 0, upward normals, placed +0.005..0.011 m proud of water)
 function crescentGeo(R,w,arc,segs=14){
  const pos=[],idx=[]
  for(let i=0;i<=segs;i++){
   const t=i/segs, a=(t-.5)*arc, hw=w*.5*sin(t*PI), ca=cos(a), sa=sin(a)
   pos.push((R-hw)*ca,0,(R-hw)*sa, (R+hw)*ca,0,(R+hw)*sa)
   if(i<segs){const k=i*2;idx.push(k,k+2,k+1, k+1,k+2,k+3)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(idx);g.computeVertexNormals();return g
 }
 function ovalFoamGeo(rx,rz,w,segs=32){
  const pos=[],idx=[]
  for(let i=0;i<=segs;i++){
   const t=i/segs, a=t*tau, wi=w*(.72+.28*sin(a*5)), ca=cos(a), sa=sin(a)
   pos.push((rx-wi)*ca,0,(rz-wi)*sa, rx*ca,0,rz*sa)
   if(i<segs){const k=i*2;idx.push(k,k+2,k+1, k+1,k+2,k+3)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(idx);g.computeVertexNormals();return g
 }
 const ringFoamGeo=(R,w,segs=24)=>ovalFoamGeo(R+w*.5,R+w*.5,w,segs)
 const col=(x,y,z,r,h,c,lit=false)=>put('post',x,y+h/2,z,r,h,r,c,0,0,0,lit)
 const ball=(x,y,z,rx,ry,rz,c,lit=false,kind='round')=>put(kind,x,y,z,rx,ry,rz,c,0,0,0,lit)
 const E=PI/2, S=0, N=PI, Wd=-PI/2            // sign angles: faces east, south, north, west

 // =====================================================================================================================
 //  WATER PLAY CORNER, west wall of Agate Lagoon
 // =====================================================================================================================
 const WALL=-35.5
 const ZC=45.55                                   // game centre line
 // ---- floor mat and throw line --------------------------------------------------------------------------------------
 box(-33.95,F+.012,ZC,.9,.024,2.5,'#1d4fa6'); box(-34.37,F+.014,ZC,.06,.028,2.5,'#7fe030'); box(-33.55,F+.014,ZC,.04,.028,2.5,'#f4fbff')
 for(let i=0;i<5;i++)box(-33.95,F+.028,ZC-1.0+i*.5,.2,.01,.34,'#9fd8ff')       // five foot pads: stand here

 // ---- Splash Targets table and basin --------------------------------------------------------------------------------
 const TT=F+.7
 box(-34.96,TT-.025,ZC,1.0,.05,2.4,NAVY)                                              // open-edge table top (0.65 m clear underneath)
 box(-34.455,TT-.02,ZC,.02,.03,2.42,LIME,0,0,0,true)                                  // lime trim under the open front lip
 box(-35.12,F+.36,ZC,.03,.58,2.24,NAVY2)                                              // recessed modesty panel (0.64 m deep knee clearance)
 for(const sz of [-1,1]){box(-35.42,F+.325,ZC+sz*1.12,.07,.65,.07,'#0b2150');box(-34.56,F+.325,ZC+sz*1.12,.07,.65,.07,'#0b2150')}
 box(-35.30,F+.14,ZC,.24,.03,2.2,'#0b2150')                                           // rear stretcher rail (clear of front footrests)
 plate('skirt',1024,160,(a,w,h)=>header(a,w,h,'SPLASH TARGETS','#9cf03a','#0b2150','#ffffff','TIP THEM BACK WITH THE WATER GUN'),-35.10,F+.38,ZC,2.0,.31,E)
 // basin: open-top navy tray with a 4-sided rim lip so the water & ripples read cleanly
 const BY=TT
 box(-34.97,BY+.02,ZC,.84,.04,2.1,NAVY2)
 for(const sz of [-1,1])box(-34.97,BY+.1,ZC+sz*1.03,.86,.16,.05,NAVY2)
 box(-35.39,BY+.1,ZC,.05,.16,2.01,NAVY2);box(-34.55,BY+.1,ZC,.05,.16,2.01,NAVY2)
 for(const sz of [-1,1])box(-34.97,BY+.185,ZC+sz*1.03,.90,.02,.08,'#27489c')          // north/south lighter rim lips
 box(-35.385,BY+.185,ZC,.07,.02,1.98,'#27489c');box(-34.555,BY+.185,ZC,.07,.02,1.98,'#27489c')   // west/east lighter rim lips
 const SWY=BY+.1
 box(-34.97,BY+.095,ZC,.76,.01,1.98,SKY,0,0,0,true)                                   // water (top at SWY)
 // subtle directional crescent ripples & pale-foam edges inside the basin (+0.005..0.011 m proud of SWY)
 for(const [x,z,w,d] of [[-35.335,ZC,.022,1.92],[-34.605,ZC,.022,1.92],[-34.97,ZC-.975,.74,.022],[-34.97,ZC+.975,.74,.022]])
  M(new T.PlaneGeometry(w,d),foamMat,x,SWY+.005,z,1,1,1,-PI/2,0,0)
 M(crescentGeo(.074,.014,3.2,14),foamMat,-34.62,SWY+.006,ZC,1,1,1,0,PI,0)             // foam collar on water side of gun post
 M(crescentGeo(.12,.011,1.7,12),rippleMat,-34.62,SWY+.008,ZC,1,1,1,0,PI,0)
 for(const [R,w,arc,dy] of [[.14,.016,2.2,.007],[.22,.013,1.8,.009],[.30,.010,1.4,.011]])
  M(crescentGeo(R,w,arc,14),rippleMat,-35.20,SWY+dy,ZC,1,1,1,0,0,0)                   // concentric wake from middle target splash
 for(const [x,z,R,w,arc,ry,dy] of [
  [-35.20,ZC-.72,.11,.014,2.0,.1,.007],
  [-35.20,ZC-.72,.18,.010,1.4,.2,.009],
  [-35.16,ZC+.68,.12,.011,1.5,-.25,.007],
  [-34.92,ZC-.36,.10,.010,1.4,-.5,.008],
  [-34.90,ZC+.38,.11,.010,1.4,.45,.008]
 ])M(crescentGeo(R,w,arc,12),rippleMat,x,SWY+dy,z,1,1,1,0,ry,0)
 // water gun on a lime swivel at the front, aiming at the middle target
 col(-34.62,BY+.04,ZC,.06,.16,LIME);col(-34.62,BY+.2,ZC,.075,.03,'#0b2150')
 beam([-34.5,BY+.31,ZC],[-35.0,BY+.38,ZC],.04,NAVY2)
 box(-34.62,BY+.27,ZC,.14,.08,.07,LIME)
 put('post',-34.52,BY+.31,ZC,.045,.05,.045,LIME,0,0,E)
 for(const x of [-34.82,-34.94])put('post',x,BY+.365,ZC,.05,.035,.05,LIME,0,0,E)
 put('post',-35.02,BY+.385,ZC,.025,.04,.025,'#e8f4ff',0,0,E)
 box(-34.66,BY+.42,ZC,.08,.05,.045,'#ff8a1f')                                         // top sight / trigger knob
 // water arc to the middle target and the splash around it
 tube([[-35.04,BY+.39,ZC],[-35.12,BY+.48,ZC],[-35.2,BY+.43,ZC],[-35.27,BY+.33,ZC]],.012,'#cdf3ff',true,true)
 for(const [dx,dy,dz,r] of [[-.02,.16,.06,.014],[.03,.2,-.07,.012],[-.01,.27,.12,.016],[.05,.1,.16,.012],[0,.32,-.1,.013],[.04,.24,.2,.011],[-.03,.12,-.15,.013],[.02,.4,.0,.012],[.06,.3,-.2,.01]])
  ball(-35.27+dx,BY+.33+dy,ZC+dz,r,r,r,'#e8faff',true,'seed')
 for(let k=0;k<7;k++){const an=k*tau/7;ball(-35.2+.05*cos(an),BY+.12,ZC+.16*sin(an),.018,.012,.018,'#ffffff',true,'seed')}

 // ---- three tip-back alien knockdown targets ------------------------------------------------------------------------
 // Authored upright at a hinge (hx, hy, hz); a tilt about the north axis tips the top toward the wall. lx is thickness (east), ly is up.
 const HX=-35.24, HY=BY+.2
 function target(zh,tilt,pal,variant){
  const ca=cos(tilt), sa=sin(tilt), k=1.35
  const P=(lx,ly)=>[HX+k*(lx*ca-ly*sa), HY+k*(lx*sa+ly*ca)]
  const part=(kind,lx,ly,dz,sx,sy,sz,c,lit=false,rzx=0)=>{const [x,y]=P(lx,ly);put(kind,x,y,zh+dz*k,sx*k,sy*k,sz*k,c,0,0,tilt+rzx,lit)}
  const [skin,dark]=pal
  // hinge brackets and the pin
  for(const s of [-1,1])box(HX,HY-.02,zh+s*.16,.07,.08,.04,'#0b2150')
  put('post',HX,HY,zh,.02,.34,.02,LIME,PI/2,0,0)
  part('box',0,.05,0,.04,.1,.2,dark)                                       // neck tab
  // chest hit pad: white target disc with a ring, facing the player
  part('post',.03,.15,0,.075,.025,.075,WHITE,false,E);part('post',.045,.15,0,.045,.025,.045,dark,false,E);part('post',.06,.15,0,.02,.025,.02,WHITE,false,E)
  if(variant==='cyclops'){                                                  // one big eye, antenna with a glowing tip
   part('round',0,.33,0,.026,.2,.17,skin)
   part('round',.03,.35,0,.03,.085,.085,'#ffffff');part('round',.065,.35,0,.02,.04,.04,'#0b1a40')
   part('box',.012,.2,0,.02,.04,.1,dark)
   const [x1,y1]=P(0,.52), [x2,y2]=P(0,.6);beam([x1,y1,zh],[x2,y2,zh],.011,dark);const [x3,y3]=P(0,.62);ball(x3,y3,zh,.04,.04,.04,ORANGE,true,'seed')
  }else if(variant==='dome'){                                               // tall dome, three small eyes, bent antennae
   part('round',0,.34,0,.026,.23,.15,skin)
   for(const dz of [-.07,0,.07])part('round',.028,.4-(dz===0?.0:.03),dz,.022,.04,.04,'#ffffff')
   for(const dz of [-.07,0,.07])part('round',.05,.4-(dz===0?.0:.03),dz,.012,.02,.02,'#0b1a40')
   part('box',.014,.22,0,.02,.025,.1,dark)
   for(const s of [-1,1]){const [x1,y1]=P(0,.55), [x2,y2]=P(0,.63);beam([x1,y1,zh+s*.09],[x2,y2,zh+s*.15],.01,dark);const [x3,y3]=P(0,.65);ball(x3,y3,zh+s*.16,.03,.03,.03,'#ffe14a',true,'seed')}
  }else{                                                                    // wide spikehorn with a toothy grin
   part('round',0,.31,0,.026,.17,.19,skin)
   for(const s of [-1,1]){const [x,y]=P(0,.5);put('spire',x,y,zh+s*.12*k,.045*k,.14*k,.045*k,dark,-s*.4,0,tilt)}
   part('round',.03,.37,0,.03,.06,.06,'#ffe14a');part('round',.058,.37,0,.015,.04,.015,'#0b1a40')
   part('box',.03,.2,0,.02,.04,.2,'#4a0f12')
   for(const dz of [-.07,-.02,.03,.08])part('box',.042,.22,dz,.012,.025,.03,'#ffffff')
  }
 }
 target(ZC-.72,.5,[RED,'#7a1d18'],'spike')       // taken a hit and mid-tip
 target(ZC,.95,[BLUE,'#143a8e'],'dome')         // knocked back
 target(ZC+.72,0,[GREEN,'#2f7a14'],'cyclops')    // still standing
 // splash star where the middle target was hit
 box(-35.3,BY+.27,ZC,.02,.09,.2,'#d8f6ff',0,0,0,true)

 // ---- backboard, awning, bulbs, header, emblem ----------------------------------------------------------------------
 box(WALL+.03,F+1.46,ZC,.05,1.5,2.5,'#cfe6fa')                                     // backboard
 box(WALL+.058,F+.78,ZC,.012,.04,2.5,LIME,0,0,0,true)
 for(let i=0;i<10;i++)box(WALL+.062,F+.9+.0,ZC-1.15+i*.255,.012,.03+(i%2)*.0,.12,'#1c4aa8')   // carnival rail ticks
 for(let i=0;i<10;i++)box(WALL+.062,F+1.28,ZC-1.15+i*.255,.012,.5,.05,i%2?'#9cf03a':'#ffd21a')   // stripes behind the targets
 const nS=12
 for(let i=0;i<nS;i++){                                                              // striped awning, sloping down toward the player
  const z=ZC-1.2+(i+.5)*2.4/nS
  put('box',WALL+.3,F+2.27,z,.55,.035,2.4/nS+.002,i%2?WHITE:LIME,0,0,-.36)
  put('round',WALL+.53,F+2.15,z,.1,.085,2.4/nS*.52,i%2?'#4d8fe8':ORANGE)           // scallop
 }
 for(let i=0;i<nS+1;i++){const z=ZC-1.2+i*2.4/nS;ball(WALL+.56,F+2.04,z,.022,.022,.022,i%3?'#fff2b0':'#ffb0d0',true,'seed')}  // bulb string
 plate('hdr-targets',1024,160,(a,w,h)=>header(a,w,h,'SPLASH TARGETS','#9cf03a','#0b2150','#ffffff','KNOCK THE ALIENS BACK'),WALL+.07,F+1.88,ZC,1.7,.27,E)
 for(const [dz,c,l] of [[1.0,'#58d83a',true],[1.1,'#2a7bff',true],[1.2,'#4a1a1a',false]])ball(WALL+.085,F+1.88,ZC+dz,.035,.035,.035,c,l,'seed')   // hit lamps
 plate('emblem',512,512,emblem,WALL+.07,F+3.1,ZC,1.22,1.22,E)                    // #192-derived emblem, header for the water-toy corner
 box(WALL+.045,F+3.1,ZC,.03,1.3,1.3,'#061738')

 // ---- Triple Spray blasters on a pegboard (companion product) ----------------------------------------------------------
 const ZN=50.05                                                                       // north group centre
 box(WALL+.035,F+1.5,ZN,.05,1.16,1.7,'#14336f')
 for(let r=0;r<10;r++)for(let c=0;c<12;c++)if((r+c)%2===0)ball(WALL+.065,F+.98+r*.11,ZN-.78+c*.14,.007,.007,.007,'#7fa8ec',false,'seed')
 plate('hdr-triple',1024,128,(a,w,h)=>header(a,w,h,'TRIPLE SPRAY','#ffffff','#0b2150','#9cf03a','THREE JETS · DROP TRIO SPLASH'),WALL+.075,F+2.15,ZN,1.5,.2,E)
 // A blaster is authored along u (muzzle at +u, drawn to the south), y up, v toward the shopper (east).
 const tankMat=glass('#8fe0ff',.5), tankGeo=cyl
 function blaster(cx,cy,cz,pal){
  const [body,pump,cap]=pal
  const B=(u,y,v)=>[cx+v,cy+y,cz-u]
  const bx=(u,y,v,l,h,w,c,lit=false)=>{const [X,Y,Z]=B(u,y,v);put('box',X,Y,Z,w,h,l,c,0,0,0,lit)}
  bx(-.02,-.01,.0,.4,.085,.07,body)                                                  // body
  bx(-.15,-.1,0,.05,.16,.06,body)                                                    // grip
  bx(-.1,-.09,.035,.012,.07,.03,ORANGE)                                              // trigger
  bx(.02,-.075,.0,.2,.035,.075,pump)                                                 // pump handle
  for(let i=0;i<5;i++)bx(-.05+i*.04,-.075,.04,.012,.025,.01,'#4aa010')
  // clear tank with a water line, aliens on its side
  const [tx,ty,tz]=B(-.02,.1,.0);M(tankGeo,tankMat,tx,ty,tz,.07,.3,.07,PI/2,0,0)
  bx(-.02,.075,0,.27,.04,.1,SKY,true)
  const [dx,dy,dz]=B(-.02,.115,.075);const d=new T.Mesh(new T.PlaneGeometry(.2,.07),canvasMat('tankdecal',384,128,tankDecal));d.position.copy(V(dx,dy,dz));d.rotation.y=E;G.add(d)
  const [cx2,cy2,cz2]=B(-.16,.175,0);put('post',cx2,cy2,cz2,.028,.03,.028,cap)
  // three-jet turret
  bx(.2,.0,0,.04,.11,.11,cap)
  const [ux,uy,uz]=B(.225,0,0);put('post',ux,uy,uz,.085,.04,.085,cap,PI/2,0,0)
  for(const [a,c] of [[0,'#2a7bff'],[2.1,LIME],[4.2,'#ff4a3a']]){const [nx,ny,nz]=B(.255,.035*sin(a+.6),.035*cos(a+.6));put('post',nx,ny,nz,.018,.04,.018,c,PI/2,0,0)}
 }
 // N31 boxed Triple Spray stock: three flat boxes down each side of the blasters, the package illustration on every front
 for(const zb of [ZN-.6,ZN+.6])for(let r=0;r<3;r++){
  const yb=F+1.2+r*.32
  put('box',WALL+.11,yb,zb,.08,.2,.31,'#1d5fd0')
  const l=new T.Mesh(new T.PlaneGeometry(.3,.2),canvasMat('triplebox',256,171,tripleArt));l.position.copy(V(WALL+.152,yb,zb));l.rotation.y=E;G.add(l)
 }
 blaster(WALL+.14,F+1.15,ZN,['#2a6fd6',LIME,'#ff8a1f'])
 blaster(WALL+.14,F+1.47,ZN,['#ff8a1f','#2a7bff','#7fe030'])
 blaster(WALL+.14,F+1.79,ZN,['#7a4ce0',LIME,'#ff8a1f'])
 for(let i=0;i<3;i++){beam([WALL+.07,F+1.07+i*.32,ZN-.22],[WALL+.12,F+1.07+i*.32,ZN-.22],.008,'#e8e8f0');beam([WALL+.07,F+1.07+i*.32,ZN+.14],[WALL+.12,F+1.07+i*.32,ZN+.14],.008,'#e8e8f0')}

 // ---- Puddlepuff float-ring tub (Tumbletub #196 style, new name and symbol) -----------------------------------------------
 // Open-knee stand (0.68 m clear height, 0.50 m clear depth, 1.50 m wide between end legs; flush clear of Sniffle sightlines)
 const TY=F+.72
 box(WALL+.34,TY-.02,ZN,.66,.04,1.66,NAVY)                                            // open-edge cantilevered table deck
 box(WALL+.68,TY-.02,ZN,.022,.03,1.66,LIME,0,0,0,true)                                // bright lime open front lip
 box(WALL+.09,F+.34,ZN,.16,.68,1.50,NAVY)                                             // recessed rear support wall
 for(const sz of [-1,1])box(WALL+.30,F+.34,ZN+sz*.78,.54,.68,.06,'#0b2150')           // outer end frames only (recessed from front edge)
 plate('puddle-stand',768,112,(a,w,h)=>header(a,w,h,'PUDDLEPUFF','#ffffff','#2f8fd0','#ffffff'),WALL+.175,F+.38,ZN,1.2,.17,E)
 // Oval mint tub with crisp raised hollow rim (top F+.848) cleanly separated from recessed water (PWY = F+.812)
 const PX=WALL+.33, PWY=TY+.092
 M(cyl,gloss('#9be7d0'),PX,TY+.039,ZN,.288,.078,.718)                                 // tub lower oval hull
 const rimShape=new T.Shape();rimShape.absellipse(0,0,.302,.732,0,tau,false,0)
 const rimHole=new T.Path();rimHole.absellipse(0,0,.256,.686,0,tau,true,0)
 rimShape.holes.push(rimHole)
 const rimGeo=new T.ExtrudeGeometry(rimShape,{depth:.044,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1,curveSegments:24})
 M(rimGeo,gloss('#b2f2de'),PX,TY+.08,ZN,1,1,1,-PI/2,0,0)                              // raised rolled oval rim lip
 M(cyl,new T.MeshStandardMaterial({color:'#52cce8',roughness:.18}),PX,PWY-.006,ZN,.258,.012,.688)   // recessed glossy water surface
 // Pale-foam oval shoreline edge hugging the inner tub wall (+0.005 m proud of PWY)
 M(ovalFoamGeo(.253,.683,.020,32),foamMat,PX,PWY+.005,ZN)
 // Three bobbing inflatable float rings with crisp inner/outer waterline foam collars
 const ringGeo=new T.TorusGeometry(.118,.040,12,28)
 const outerCollar=ringFoamGeo(.164,.014,24), innerCollar=ringFoamGeo(.068,.012,18)
 const floats=[
  ['#ffc61a',.002,49.59,.012,.06,.04,0],
  ['#2f7be8',-.018,49.94,.014,-.05,-.05,.04],
  ['#9a6cf0',.014,50.29,.011,.05,.03,-.04]
 ]
 for(const [c,dx,z,dy,rx,ry,rz] of floats){
  M(ringGeo,gloss(c),PX+dx,PWY+dy,z,1,1,1,PI/2+rx,ry,rz)
  M(outerCollar,foamMat,PX+dx,PWY+.007,z)
  M(innerCollar,foamMat,PX+dx,PWY+.007,z)
 }
 // Ringed-planet float at the north end with waterline foam collar & directional ripple
 M(sph,gloss('#ffb420'),PX,PWY+.085,50.61,.095,.095,.095)
 M(new T.TorusGeometry(.15,.022,12,28),gloss('#8fe8ff'),PX,PWY+.085,50.61,1,1,1,PI/2+.22,0,.25)
 M(ringFoamGeo(.056,.013,18),foamMat,PX,PWY+.007,50.61)
 M(crescentGeo(.095,.012,2.0,12),rippleMat,PX,PWY+.009,50.61,1,1,1,0,-1.2,0)
 // Directional concentric crescent ripple arcs around the bobbing float rings (+0.009..0.011 m proud of PWY)
 for(const [dx,z,R,w,arc,ry,dy] of [
  [.002,49.59,.192,.013,1.35,-PI/2,.009],
  [.002,49.59,.212,.009,.95,-PI/2+.15,.011],
  [-.018,49.94,.188,.014,1.65,.25,.009],
  [-.018,49.94,.218,.010,1.2,.15,.011],
  [-.018,49.94,.186,.010,1.1,PI-.3,.010],
  [.014,50.29,.188,.013,1.5,PI+.35,.009],
  [.014,50.29,.214,.009,1.05,PI+.25,.011]
 ])M(crescentGeo(R,w,arc,14),rippleMat,PX+dx,PWY+dy,z,1,1,1,0,ry,0)
 for(const [dz,dx,r,c] of [[-.58,.08,.020,'#ffffff'],[.14,.16,.018,'#ffffff'],[-.24,-.15,.016,'#e8faff']])ball(PX+dx,PWY+.010,ZN+dz,r,r,r,c,true,'seed')
 plate('puddlepuff',512,200,puddleArt,WALL+.06,F+2.7,ZN,1.55,.605,E)

 // =====================================================================================================================
 //  SLIME DIVISION stretch lab and the Sludge Wink placeholder: S7 east wall, just outside the Goo Sluice exit
 //  (the sluice interior is full after goo2). Authored in bench-local coordinates (x along the bench, z toward the wall,
 //  front faces -z) and rotated 90 degrees onto the east wall: it faces west into the aisle.
 // =====================================================================================================================
 const XW=-26.62, ZB=46.75, XB=-38.5, ZBK=39.84                       // wall face, bench centre along the wall, authoring origin
 const R=(x,z)=>[XW+(z-ZBK), ZB-(x-XB)]
 const lbox=(x,y,z,w,h,d,c,lit=false)=>{const [X,Z]=R(x,z);put('box',X,y,Z,d,h,w,c,0,0,0,lit)}
 const lball=(x,y,z,rx,ry,rz,c,lit=false,kind='round')=>{const [X,Z]=R(x,z);put(kind,X,y,Z,rz,ry,rx,c,0,0,0,lit)}
 const lbeam=(a,b,r,c)=>{const [X1,Z1]=R(a[0],a[2]),[X2,Z2]=R(b[0],b[2]);beam([X1,a[1],Z1],[X2,b[1],Z2],r,c)}
 const ltube=(pts,r,c,lit=false,sm=false)=>tube(pts.map(([x,y,z])=>{const [X,Z]=R(x,z);return [X,y,Z]}),r,c,lit,sm)
 const lplate=(key,cw,ch,draw,x,y,z,w,h)=>{const [X,Z]=R(x,z);return plate(key,cw,ch,draw,X,y,Z,w,h,Wd)}
 const BZ=39.4, BT=F+.8
 // lab bench: steel top, black body, orange hazard kick
 lbox(-38.5,BT-.04,BZ,2.2,.07,.88,'#aeb6c2')
 lbox(-38.5,F+.37,BZ,2.1,.74,.8,'#1f1736');lbox(-38.5,F+.06,BZ,2.12,.09,.82,'#ff8a1f')
 for(let i=0;i<8;i++)lbox(-39.45+i*.25,F+.085,BZ-.411,.12,.03,.01,'#1b1030')
 // header: the Slime Division logo, kept as drawn, trefoil swapped for a spiral gauge
 lplate('slimediv',1024,640,(a,w,h)=>slimeDivision(a,w,h),-38.5,F+3.55,ZBK-.02,1.9,1.19)
 // hero: Jellykeep, a translucent jelly creature with a key, boot and coins sealed inside
 const [jx,jz]=R(-39.22,BZ+.02)
 col(jx,BT,jz,.33,.025,'#1b1030')
 placeCast(G,'jellykeep',V(jx,BT+.025,jz),[.64,.72,.64],Wd)
 // new pack: the Stretch Pot. A squat square tub, ribbed black lid with a yellow pull-ring, label on the front
 const pot=(x,y,z,slime,flavour,fc)=>{
  lbox(x,y+.085,z,.2,.17,.2,slime)
  lplate('pot-'+flavour,512,320,(a,w,h)=>slimeDivision(a,w,h,flavour,fc),x,y+.085,z-.101,.17,.108)
  lbox(x,y+.185,z,.215,.04,.215,'#14101f')
  const [X,Z]=R(x,z);put('band',X,y+.215,Z,.045,.045,.045,'#ffd21a',E,0,0)
 }
 lbox(-38.32,BT+.045,BZ,1.0,.09,.46,'#2b2250');lbox(-38.32,BT+.1,BZ+.2,1.0,.2,.22,'#2b2250')
 const flav=[['#a4f01c','JELLYKEEP','#ff9a1f'],['#8a3fe0','QUIVER GLOP','#ff9a1f'],['#ff4fa0','PINK POUR','#ffd21a'],['#2fd0e8','COOL CHILL','#ff9a1f']]
 for(let i=0;i<4;i++){pot(-38.67+i*.23,BT+.2,BZ+.2,...flav[i]);pot(-38.67+i*.23,BT+.09,BZ-.06,...flav[(i+1)%4])}
 // Quiver Glop pack character: a pink comma-creature spilling from a bucket
 const [qx,qz]=R(-37.61,BZ-.11)
 placeCast(G,'jelly_gardener',V(qx,BT,qz),[.38,.52,.39],Wd)
 // stretch gauge: a ruler rail, and one slime strand pulled from an open pot up to the hook
 lbox(-37.45,BT+.55,BZ+.32,.06,1.1,.04,'#aeb6c2')
 for(let i=0;i<10;i++)lbox(-37.415,BT+.1+i*.1,BZ+.32,.012,.05,.03,i%2?'#ffd21a':'#1b1030')
 lbeam([-37.45,BT+1.08,BZ+.32],[-37.66,BT+1.08,BZ+.32],.02,'#aeb6c2');lball(-37.66,BT+1.06,BZ+.32,.03,.03,.03,'#ffd21a',false,'seed')
 ltube([[-37.65,BT+.38,BZ+.2],[-37.62,BT+.7,BZ+.26],[-37.65,BT+.95,BZ+.31],[-37.66,BT+1.05,BZ+.32]],.012,'#b6f43a',false,true)
 { const [X,Z]=R(-38.3,BZ-.8);put('post',X,F+.01,Z,.45,.014,.3,'#9ae83a');const [X2,Z2]=R(-37.7,BZ-.95);put('post',X2,F+.012,Z2,.22,.014,.16,'#8a3fe0') }

 // Sludge Wink placeholder (#185): plush lettering on a wall shelf above the bench. A W with the face, a heart-and-bandage
 // charm hanging from the K, punk spikes, a slime teardrop. Name and product type are still open.
 const WX=-38.5, WZ=39.68, WY=F+1.78, FUR='#f1e8d4'
 lbox(WX,WY-.03,WZ-.02,1.3,.04,.42,'#14101e');lbox(WX,WY-.01,WZ-.2,1.32,.025,.02,'#ff4f9c')
 const wl=(x0,pts,r=.04)=>{for(const [p,q] of pts)lbeam([x0+p[0],WY+p[1],WZ-.12],[x0+q[0],WY+q[1],WZ-.12],r,FUR)}
 wl(WX-.52,[[[0,.42],[.08,0]],[[.08,0],[.17,.26]],[[.17,.26],[.26,0]],[[.26,0],[.34,.42]]],.045)    // W
 lball(WX-.35,WY+.25,WZ-.17,.05,.028,.013,'#8a3fe0',true);lball(WX-.35,WY+.25,WZ-.18,.008,.024,.006,'#14101e')   // purple almond eye, slit pupil
 lbox(WX-.35,WY+.31,WZ-.17,.12,.012,.01,'#14101e')                                                  // lid line: the wink
 lball(WX-.37,WY+.17,WZ-.17,.012,.022,.01,'#7fe030',true)                                           // slime teardrop
 for(let i=0;i<5;i++){const [X,Z]=R(WX-.52+i*.085,WZ-.12);put('spire',X,WY+.46,Z,.02,.1,.02,i%2?'#ff4f9c':'#14101e')}   // punk crest
 wl(WX-.12,[[[0,0],[0,.42]]])                                                                       // I
 wl(WX-.02,[[[0,0],[0,.42]],[[0,.42],[.16,0]],[[.16,0],[.16,.42]]])                                // N
 wl(WX+.28,[[[0,0],[0,.42]],[[0,.21],[.17,.42]],[[0,.21],[.17,0]]])                                // K
 // charm: ring, chain, a bigger black heart with a pink bandage cross hanging from the K's foot
 const kx=WX+.45, ky=WY
 lbeam([kx,ky-.02,WZ-.12],[kx,ky-.12,WZ-.13],.005,'#cfd6e0')
 lball(kx,ky-.13,WZ-.13,.014,.014,.014,'#cfd6e0',false,'seed')
 lbeam([kx,ky-.14,WZ-.13],[kx+.01,ky-.22,WZ-.15],.005,'#cfd6e0')
 const hx=kx+.012, hy=ky-.34, hz=WZ-.16
 lball(hx-.045,hy+.04,hz,.055,.055,.03,'#1b1722',false,'seed');lball(hx+.045,hy+.04,hz,.055,.055,.03,'#1b1722',false,'seed')
 {const [X,Z]=R(hx,hz);put('spire',X,hy-.04,Z,.1,.13,.03,'#1b1722',0,0,PI)}
 lbox(hx,hy+.01,hz-.032,.14,.035,.01,'#ff8bc0');lbox(hx,hy+.01,hz-.034,.035,.14,.01,'#ff8bc0')
 lplate('sludge-word',512,200,sludgeWord,WX,WY+.9,ZBK-.02,1.1,.43)
}

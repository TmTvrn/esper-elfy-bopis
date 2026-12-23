// Art Room (#45) seat: art-goo. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Studio #12 Quiver Glop and #14 Galltank (keep), #80 black goo "Nightsilk" (rework). All in the Goo Sluice, S3 (x -40..-28, z 18..42).
// The sluice is built in theatre.mjs at plan (-34,0,18): local sluice x/z + (-34, +18) = plan. Authored in sluice-local metres via L().
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {placeCast} from '../../people/sculpted-cast.mjs'
import asphaltInsertUrl from '../../../assets/logos/asphalt-jelly-insert.png?inline'
import blueBasinBackUrl from '../../../assets/logos/blue-basin-backplate.png?inline'
import gunkPortholeUrl from '../../../assets/logos/gunkworks-porthole.png?inline'
import blackLagoonUrl from '../../../assets/logos/black-lagoon-goo.png?inline'
import {turnY} from '../../core/quaternions.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {requestRedraw} from '../../core/redraw.mjs'

const L=(x,y,z)=>[x-34,y,z+18]

const imgLoader=new T.TextureLoader(), imgTexs=new Map(), imgMats=new Map()
function imgTex(url){
  if(!imgTexs.has(url)){const t=imgLoader.load(url,requestRedraw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;imgTexs.set(url,t)}
  return imgTexs.get(url)
}
function imgMat(url,side=T.DoubleSide,alphaTest=0){
  const k=url+'|'+side+'|'+alphaTest
  if(!imgMats.has(k))imgMats.set(k,new T.MeshBasicMaterial({map:imgTex(url),transparent:alphaTest>0,alphaTest,side}))
  return imgMats.get(k)
}

// A small sky/softbox cube map so glossy black and chrome have something to reflect. Dark, with bright strips,
// so the goo stays black and only the edges and crests flash.
function sky(){
  const faces=[]
  for(let f=0;f<6;f++){
    const c=document.createElement('canvas');c.width=c.height=96
    const a=c.getContext('2d')
    if(f===2){a.fillStyle='#b9d6e0';a.fillRect(0,0,96,96);a.fillStyle='#ffffff';a.fillRect(20,20,56,56)}
    else if(f===3){a.fillStyle='#171126';a.fillRect(0,0,96,96)}
    else{
      const g=a.createLinearGradient(0,0,0,96)
      g.addColorStop(0,'#5a8aa0');g.addColorStop(.48,'#e9dcc0');g.addColorStop(.52,'#1b2a35');g.addColorStop(1,'#0a0f18')
      a.fillStyle=g;a.fillRect(0,0,96,96)
      a.fillStyle='#ffffff';a.fillRect(10+(f*13)%40,14,16,44)
      a.fillStyle='#46e0cf';a.fillRect(62,22,10,30)
    }
    faces.push(c)
  }
  const t=new T.CubeTexture(faces);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true
  return t
}

// ======================================================================================================================
// goo2 seat (Products #158-176): canvas artwork helpers. Flat plates only; everything is drawn here, nothing is a copied image.
// ======================================================================================================================
const PI=Math.PI
const FONT2='"Arial Rounded MT Bold","Arial Black","Trebuchet MS",Verdana,Arial,sans-serif'
const SERIF='Georgia,"Times New Roman",serif'
const plateMats=new Map()
function plateMat(key,cw,ch,draw){
  if(!plateMats.has(key)){
    const cv=document.createElement('canvas');cv.width=cw;cv.height=ch
    draw(cv.getContext('2d'),cw,ch)
    const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
    plateMats.set(key,new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,side:T.DoubleSide}))
  }
  return plateMats.get(key)
}
function rng(seed){let s=seed;return()=>((s=(s*16807)%2147483647)/2147483647)}
function shade(hex,k){ // k in -1..1, lighten or darken a #rrggbb
  const n=parseInt(hex.slice(1),16),c=[n>>16&255,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(k>0?v+(255-v)*k:v*(1+k)))))
  return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')
}
// A slime drip: round-capped stem and a bead at the end.
function drip(a,x,y,len,w,col){
  a.strokeStyle=col;a.fillStyle=col;a.lineCap='round';a.lineWidth=w
  a.beginPath();a.moveTo(x,y);a.lineTo(x,y+len);a.stroke()
  a.beginPath();a.arc(x,y+len,w*.85,0,PI*2);a.fill()
}

// #158 logo LOOK (cream drippy capitals with teal lower halves and drips, an orange sun, ripples on black), drawn on a round slip cover.
// The two words are one constant so the name can be swapped back in one line: ['BLACK','LAGOON'] is the original, see applied/goo2.md.
const TIN_WORDS=['NIGHT','SILK']
function tinLid(a,cw,ch){
  const R=cw/2,rand=rng(158)
  a.save();a.beginPath();a.arc(R,R,R,0,PI*2);a.clip()
  a.fillStyle='#0b0e13';a.fillRect(0,0,cw,ch)
  for(let i=0;i<520;i++){a.fillStyle=`rgba(255,255,255,${.015+.03*rand()})`;a.fillRect(rand()*cw,rand()*ch,60+120*rand(),1.5)}   // brushed metal grain
  // sun on a ripple
  a.fillStyle='#f4a62a';a.beginPath();a.arc(R,ch*.215,cw*.085,PI,PI*2);a.fill()
  a.strokeStyle='#ff4fa0';a.lineWidth=4
  for(const [w,h] of [[.15,.014],[.2,.02]]){a.beginPath();a.ellipse(R,ch*.215,cw*w,ch*h,0,0,PI*2);a.stroke()}
  a.textAlign='center';a.textBaseline='alphabetic';a.lineJoin='round'
  const rows=[[TIN_WORDS[0],ch*.455,cw*.22],[TIN_WORDS[1],ch*.7,cw*.24]]
  for(const [word,base,size] of rows){
    a.font=`900 ${size}px ${FONT2}`
    let px=size;const wd=a.measureText(word).width;if(wd>cw*.74){px=size*cw*.74/wd;a.font=`900 ${px}px ${FONT2}`}
    a.strokeStyle='#04070a';a.lineWidth=px*.12;a.strokeText(word,R,base)
    a.fillStyle='#f2ecd2';a.fillText(word,R,base)
    a.save();a.beginPath();a.rect(0,base-px*.32,cw,px);a.clip()                       // the teal lower third
    const g=a.createLinearGradient(0,base-px*.32,0,base);g.addColorStop(0,'#2ec8b8');g.addColorStop(1,'#0f8f94')
    a.fillStyle=g;a.fillText(word,R,base);a.restore()
    a.fillStyle='rgba(255,170,40,.9)';a.fillRect(R-wd*.4,base-px*.74,px*.12,px*.045)   // an amber glint on the first letter
    // drips off the baseline, with ripples where they land
    const x0=R-wd/2,n=word.length
    for(let i=0;i<n;i++){
      if(rand()<.35)continue
      const x=x0+wd*(i+.3+.4*rand())/n,len=px*(.18+.28*rand())
      drip(a,x,base-px*.1,len,px*.075,'#1fb9b0')
      a.strokeStyle='rgba(120,230,220,.55)';a.lineWidth=2.5
      a.beginPath();a.ellipse(x,base-px*.1+len+px*.07,px*.16,px*.04,0,0,PI*2);a.stroke()
      a.beginPath();a.ellipse(x,base-px*.1+len+px*.07,px*.26,px*.065,0,0,PI*2);a.stroke()
    }
  }
  a.strokeStyle='rgba(120,230,220,.4)';a.lineWidth=2.5
  for(let i=0;i<7;i++){a.beginPath();a.ellipse(R+(rand()-.5)*cw*.5,ch*(.84+.06*rand()),cw*(.03+.04*rand()),ch*.008,0,0,PI*2);a.stroke()}
  a.restore()
}

// #160 Blue Basin: the printed lower panel of the box (the tilt icon at left, serif lettering at right).
function basinFront(a,cw,ch){
  a.fillStyle='#1d3a6b';a.fillRect(0,0,cw,ch)
  a.strokeStyle='rgba(235,235,225,.85)';a.lineWidth=5;a.lineCap='round';a.lineJoin='round'
  a.save();a.translate(cw*.13,ch*.5);a.rotate(-.3)                         // the tilt icon: a tipped basin outline
  a.beginPath();a.ellipse(0,0,cw*.075,ch*.26,0,0,PI*2);a.stroke()
  a.beginPath();a.moveTo(-cw*.045,-ch*.12);a.lineTo(-cw*.045,ch*.08);a.moveTo(0,-ch*.2);a.lineTo(0,ch*.12);a.moveTo(cw*.04,-ch*.12);a.lineTo(cw*.04,ch*.08);a.stroke();a.restore()
  a.beginPath();a.arc(cw*.13,ch*.5,cw*.1,.5,1.9);a.stroke()               // rocking arrow
  a.beginPath();a.moveTo(cw*.13+cw*.1*Math.cos(1.9),ch*.5+cw*.1*Math.sin(1.9));a.lineTo(cw*.05,ch*.8);a.stroke()
  a.fillStyle='#f4efe0';a.textAlign='center';a.textBaseline='middle'
  a.font=`bold ${ch*.42}px ${SERIF}`;a.fillText('BLUE BASIN',cw*.62,ch*.36,cw*.5)
  a.fillStyle='#e8622c';a.save();a.translate(cw*.62,ch*.6);a.rotate(PI/4);a.fillRect(-7,-7,14,14);a.restore()
  a.strokeStyle='rgba(235,235,225,.7)';a.lineWidth=3
  a.beginPath();a.moveTo(cw*.4,ch*.6);a.lineTo(cw*.595,ch*.6);a.moveTo(cw*.645,ch*.6);a.lineTo(cw*.84,ch*.6);a.stroke()
  a.fillStyle='#f4efe0';a.font=`${ch*.2}px ${FONT2}`;a.fillText('TIDE PUZZLE',cw*.62,ch*.8,cw*.36)
}
function basinHead(a,cw,ch){
  a.fillStyle='#10264a';a.fillRect(0,0,cw,ch)
  a.fillStyle='#f4efe0';a.textAlign='center';a.textBaseline='middle'
  a.font=`bold ${ch*.52}px ${SERIF}`;a.fillText('BLUE BASIN',cw/2,ch*.4,cw*.88)
  a.strokeStyle='rgba(235,235,225,.7)';a.lineWidth=4
  a.beginPath();a.moveTo(cw*.2,ch*.8);a.lineTo(cw*.46,ch*.8);a.moveTo(cw*.54,ch*.8);a.lineTo(cw*.8,ch*.8);a.stroke()
  a.fillStyle='#e8622c';a.save();a.translate(cw/2,ch*.8);a.rotate(PI/4);a.fillRect(-10,-10,20,20);a.restore()
  a.fillStyle='#bcd2ee';a.font=`${ch*.15}px ${FONT2}`;a.fillText('POCKET TIDE PUZZLE  ·  TILT TO CARRY THE TOKEN HOME',cw/2,ch*.94,cw*.85)
}

// #170 crop: the F badge only, redrawn. A shield in steel and orange, the F cut out of a field of foam beads.
function fBadge(a,cw,ch){
  const sh=(i)=>{a.beginPath();a.moveTo(40+i,40+i);a.lineTo(cw-40-i,40+i);a.lineTo(cw-40-i,ch*.66);a.lineTo(cw/2,ch-40-i*1.4);a.lineTo(40+i,ch*.66);a.closePath()}
  sh(0);a.fillStyle='#d8dde2';a.fill();sh(14);a.fillStyle='#e5461b';a.fill();sh(30);a.fillStyle='#14181e';a.fill()
  // F built from slanted bars
  const F=()=>{a.beginPath()
    a.moveTo(cw*.26,ch*.2);a.lineTo(cw*.8,ch*.2);a.lineTo(cw*.76,ch*.34);a.lineTo(cw*.45,ch*.34);a.lineTo(cw*.43,ch*.44)
    a.lineTo(cw*.7,ch*.44);a.lineTo(cw*.66,ch*.57);a.lineTo(cw*.39,ch*.57);a.lineTo(cw*.34,ch*.8);a.lineTo(cw*.2,ch*.8);a.closePath()}
  a.save();F();a.fillStyle='#e5461b';a.fill();a.clip()
  const rand=rng(170)
  a.fillStyle='#f3ead0'
  for(let i=0;i<140;i++){const x=cw*(.2+.6*rand()),y=ch*(.2+.3*rand()),r=9+10*rand();a.beginPath();a.arc(x,y,r,0,PI*2);a.fill()}
  a.fillStyle='rgba(255,255,255,.55)'
  for(let i=0;i<40;i++){a.beginPath();a.arc(cw*(.2+.6*rand())-3,ch*(.2+.3*rand())-3,3,0,PI*2);a.fill()}
  a.restore()
  F();a.strokeStyle='#05070a';a.lineWidth=7;a.lineJoin='round';a.stroke()
}

// #173 Gunkworks logo, refined: nine plain capitals (the old W and K were hard to read), one porthole O, no hazard trefoil.
function gunkWord(a,cw,ch){
  const word='GUNKWORKS',cols=['#8cf01f','#8b3fd6','#ff7a1a','#2f8cff','#c6ff2a','#8cf01f','#8b3fd6','#ff7a1a','#2f8cff'],rand=rng(173)
  const cell=cw/9.4,x0=cw*.02,base=ch*.8,px=ch*.78
  a.textAlign='center';a.textBaseline='alphabetic';a.lineJoin='round';a.font=`900 ${px}px ${FONT2}`
  // slime drips first, so the letters sit on top
  for(let i=0;i<16;i++){drip(a,x0+cell*(.2+9*rand()),base-px*.2,px*(.1+.2*rand()),px*.07,['#8cf01f','#8b3fd6','#c6ff2a'][i%3])}
  ;[...word].forEach((c,i)=>{
    const cx=x0+cell*(i+.5)+cell*.35*(i>=5?.0:0)
    if(c==='O'){
      a.fillStyle='#05050a';a.beginPath();a.arc(cx,base-px*.36,px*.43,0,PI*2);a.fill()
      a.fillStyle='#aab3bd';a.beginPath();a.arc(cx,base-px*.36,px*.38,0,PI*2);a.fill()
      a.fillStyle='#8cf01f';a.beginPath();a.arc(cx,base-px*.36,px*.29,0,PI*2);a.fill()
      a.fillStyle='rgba(255,255,255,.5)';a.beginPath();a.arc(cx-px*.1,base-px*.46,px*.07,0,PI*2);a.fill()
      a.fillStyle='#4aa30f';for(const [dx,dy,r] of [[.08,-.3,.05],[-.12,-.2,.035],[.12,-.12,.04]]){a.beginPath();a.arc(cx+px*dx,base-px*(.36-dy*1.0),px*r,0,PI*2);a.fill()}
      for(let k=0;k<8;k++){a.fillStyle='#6b7480';const t=k*PI/4;a.beginPath();a.arc(cx+Math.cos(t)*px*.34,base-px*.36+Math.sin(t)*px*.34,px*.025,0,PI*2);a.fill()}
      return
    }
    const sx=Math.min(1,cell*.9/a.measureText(c).width)                                   // squeeze wide letters into their cell
    a.save();a.translate(cx,base);a.scale(sx,1)
    a.strokeStyle='#07050d';a.lineWidth=px*.13;a.strokeText(c,0,0)
    const g=a.createLinearGradient(0,-px*.75,0,0);g.addColorStop(0,shade(cols[i],.35));g.addColorStop(.5,cols[i]);g.addColorStop(1,shade(cols[i],-.3))
    a.fillStyle=g;a.fillText(c,0,0)
    a.fillStyle='rgba(255,255,255,.4)';a.fillRect(-cell*.3,-px*.66,cell*.18,px*.05)
    a.restore()
    if('UNR'.includes(c)){a.fillStyle='#aab3bd';a.strokeStyle='#07050d';a.lineWidth=5      // a pipe clamp at the cap line
      a.fillRect(cx-cell*.3,base-px*.74,cell*.6,px*.05);a.strokeRect(cx-cell*.3,base-px*.74,cell*.6,px*.05)}
  })
}
function gunkStrip(a,cw,ch){
  a.fillStyle='#07050d';a.beginPath();a.roundRect?a.roundRect(0,0,cw,ch,ch*.2):a.rect(0,0,cw,ch);a.fill()
  a.fillStyle='#e8e2cc';a.fillRect(ch*.1,ch*.12,cw-ch*.2,ch*.76)
  a.fillStyle='#ffd51a';a.beginPath();a.moveTo(ch*.5,ch*.2);a.lineTo(ch*.85,ch*.8);a.lineTo(ch*.15,ch*.8);a.closePath();a.fill()
  a.fillStyle='#07050d';a.font=`900 ${ch*.5}px ${FONT2}`;a.textAlign='center';a.textBaseline='middle';a.fillText('!',ch*.5,ch*.58)
  a.fillText('EXPERIMENTAL KIT',cw*.5,ch*.46,cw*.56)
  a.fillStyle='#ff7a1a';a.fillRect(cw*.8,ch*.2,cw*.1,ch*.6);a.fillStyle='#07050d';a.fillText('01',cw*.85,ch*.5,cw*.08)
  for(let i=0;i<22;i++){a.fillStyle=i%2?'#07050d':'#ff7a1a';a.fillRect(cw*.2+i*cw*.027,ch*.7,cw*.0135,ch*.14)}
}
function gunkHead(a,cw,ch){
  gunkWord(a,cw,ch*.78)
  a.save();a.translate(cw*.22,ch*.78);gunkStrip(a,cw*.56,ch*.2);a.restore()
}

export default function build(){
  const {put,group}=ctx
  const G=group('goo0')
  gloxnor(G)
  const env=sky()
  const std=(color,o={})=>new T.MeshStandardMaterial({color,envMap:env,roughness:.12,metalness:0,envMapIntensity:1,...o})
  const gooM=std(0x05060a,{roughness:.07,envMapIntensity:1.15})
  const chromeM=std(0xe4edf0,{roughness:.05,metalness:1,envMapIntensity:1.5})
  const pinkM=std(0xff4f98,{roughness:.1,envMapIntensity:.7})
  const pinkLtM=std(0xffb2d3,{roughness:.1,envMapIntensity:.5})
  const eyeM=std(0xfff3fa,{roughness:.05,envMapIntensity:.9})
  const glassM=new T.MeshStandardMaterial({color:0xd3ecd2,transparent:true,opacity:.34,roughness:.05,envMap:env,envMapIntensity:1.2,depthWrite:false})
  const greenM=std(0x86e22a,{roughness:.2,envMapIntensity:.4})

  const sph=new T.SphereGeometry(1,20,14), cyl=new T.CylinderGeometry(1,1,1,28), cube=new T.BoxGeometry(1,1,1)
  const dome=new T.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2)
  // Mesh in plan coordinates (same mirror as ctx.put).
  const M=(geo,mat,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{
    const m=new T.Mesh(geo,mat);m.position.copy(V(x,y,z));m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);G.add(m);return m
  }
  // A smooth tapering tube along a plan-space path, with rounded ends: reads as poured, glossy ooze.
  function ooze(pts,r0,r1,mat,segs=32){
    const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
    const fr=cv.computeFrenetFrames(segs,false), ring=14, pos=[], idx=[]
    for(let i=0;i<=segs;i++){
      const p=cv.getPointAt(i/segs), r=r0+(r1-r0)*i/segs
      for(let j=0;j<ring;j++){
        const a=j/ring*Math.PI*2, n=fr.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(fr.binormals[i],sin(a))
        pos.push(p.x+n.x*r,p.y+n.y*r,-(p.z+n.z*r))
        if(i<segs){const k=i*ring+j,k2=i*ring+(j+1)%ring;idx.push(k,k2,k+ring,k2,k2+ring,k+ring)}
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
    const m=new T.Mesh(g,mat);m.material=mat.clone();m.material.side=T.DoubleSide;G.add(m)
    for(const [i,r] of [[0,r0],[1,r1]]){const p=cv.getPointAt(i);M(sph,mat,p.x,p.y,p.z,r,r,r)}
  }
  const glint=(x,y,z,w,h,d,c,ry=0,rz=0)=>put('seed',x,y,z,w,h,d,c,0,ry,rz,true)
  const CHROME='#f2fbfb'

  // ======================================================================================================
  // #80 BLACK GOO "Nightsilk": the rework. A second channel on the dry east bank, across the grating from the
  // green tank; the same overhead pipes weep it into a curbed trough that runs into a round glossy pool.
  // Walk clearance: curb x 2.3..3.6 leaves 1.25 m to the shelf runs (plan x -29.0 = local 5.0) and the plates bridge it.
  // ======================================================================================================
  const iron=0x14202e, steel=0x426575, rust=0xbd5738
  const cx=2.95
  // Curb: low iron plinth with a chrome lip, lipped in teal at night.
  const [px,,pz]=L(cx,0,8.75)
  put('box',px,.19,pz,1.3,.38,13.0,iron)                         // plinth z 2.25..15.25
  for(const s of [-1,1]){
    put('box',px+s*.6,.4,pz,.1,.06,13.0,0x2c4256)
    M(cube,chromeM,px+s*.6,.44,pz,.05,.025,13.0)               // chrome lip
  }
  for(const z of [2.3,15.2]){const [,,q]=L(0,0,z);put('box',px,.4,q,1.3,.06,.1,0x2c4256);M(cube,chromeM,px,.44,q,1.2,.025,.05)}
  // The liquid, lamp ports and shop belong to one opaque lit-by-colour mesh.
  nightsilk(G)
  // Crossing plates: three steel plates with amber guides bridge the trough to the shelf runs.
  for(const z of [4.3,9.9,13.6]){
    const [X,,Z]=L(cx,0,z)
    put('box',X,.425,Z,1.8,.05,.9,steel)
    put('box',X,.455,Z-.36,1.8,.012,.06,rust);put('box',X,.455,Z+.36,1.8,.012,.06,rust)
    for(let i=-2;i<=2;i++)put('box',X+i*.36,.455,Z,.1,.012,.7,0x1c2e3e)
  }
  // Pool: a round glossy sump at the end of the trough, with a chrome rim and swirl.
  {
    // Sized to leave 1.2 m to the Mutation Station display on the east wall (plan x -29.0, z 33..36).
    const [X,,Z]=L(2.93,0,16.3)
    put('post',X,.19,Z,1.7,.38,1.7,iron)
    M(cyl,gooM,X,.41,Z,.76,.045,.76)
    M(new T.TorusGeometry(1,.035,8,40),chromeM,X,.44,Z,.8,.8,.8,Math.PI/2)
    for(const [r,a0,arc] of [[.6,.3,2.6],[.42,2.9,2.4],[.25,5.0,3.0]]){
      const m=M(new T.TorusGeometry(r,.022,6,28,arc),chromeM,X,.452,Z,1,1,1,Math.PI/2,0,a0);m.rotation.order='XYZ'
    }
    // The pressure crest and chrome pour share the Mondomold solid batch.
  }
  // Header plate on a short brass post at the head of the trough, facing the entrance.
  {
    const [X,,Z]=L(3.0,0,2.05)
    put('post',X-.62,.45,Z,.05,.9,.05,0xb0743d);put('post',X+.62,.45,Z,.05,.9,.05,0xb0743d)
    ctx.sign('NIGHTSILK',X,.84,Z,1.2,.26,'#05070c',0,'#dff7f5')
  }

  // ======================================================================================================
  // #12 QUIVER GLOP (keep, goo area only): Neon low-poly jelly_gardener sculpt on the green tank brim between the two green falls.
  // ======================================================================================================
  {
    const [X,,Z]=L(-3.12,0,12.76)
    // Grounded elliptical hooped timber brim plinth sitting squarely on the green tank (y 1.335), clear of rails & hoops.
    put('post',X,1.36,Z,.50,.08,.70,0x5b6b7a)
    put('post',X,1.42,Z,.47,.06,.66,0x8a5a36)
    // Pastel mint-cream deck contrast collar & glossy cranberry-pink jelly splash rim under jelly_gardener's boots.
    const mintCollarM=std(0xe8faee,{roughness:.24,emissive:0x9ad8b6,emissiveIntensity:.48,envMapIntensity:.65})
    M(cyl,mintCollarM,X,1.454,Z,.43,.01,.61)
    M(new T.TorusGeometry(1,.036,8,32),pinkM,X,1.460,Z,.45,.63,.45,Math.PI/2)
    // Lighter pastel mint-cream arched backdrop medallion + soft blush-cream contrast halo directly behind jelly_gardener.
    const arch=(w,h)=>{const s=new T.Shape();s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h);s.absarc(0,h,w,0,Math.PI,false);s.closePath();return s}
    const [bx,,bz]=L(-3.407,0,12.78)
    const frameGeo=new T.ExtrudeGeometry(arch(.72,1.47),{depth:.022,bevelEnabled:false});frameGeo.translate(0,0,-.011)
    const frameM=std(0x9a6d3f,{roughness:.34,metalness:.55,envMapIntensity:.85})
    const bFrame=new T.Mesh(frameGeo,frameM);bFrame.position.copy(V(bx,1.46,bz));bFrame.rotation.y=Math.PI/2;G.add(bFrame)
    const mintBackM=new T.MeshStandardMaterial({color:0xecfaef,emissive:0xb4e5c8,emissiveIntensity:.58,roughness:.36,metalness:0,side:T.DoubleSide})
    const bFace=new T.Mesh(new T.ShapeGeometry(arch(.68,1.44),28),mintBackM);bFace.position.copy(V(bx+.014,1.49,bz));bFace.rotation.y=Math.PI/2;G.add(bFace)
    const haloM=new T.MeshStandardMaterial({color:0xffd8e8,emissive:0xff9bc8,emissiveIntensity:.44,transparent:true,opacity:.34,roughness:.25,depthWrite:false,side:T.DoubleSide})
    const bHalo=new T.Mesh(new T.CircleGeometry(1,32),haloM);bHalo.position.copy(V(bx+.019,2.66,bz));bHalo.scale.set(.62,.94,1);bHalo.rotation.y=Math.PI/2;G.add(bHalo)
    // Flanking glossy cranberry-pink jelly splash beads & rim catchlight.
    for(const [dz,dy,r] of [[-.56,2.85,.052],[-.62,2.42,.042],[.58,2.18,.048]]){
      const [dx,,dzz]=L(-3.08,0,12.76+dz);M(sph,pinkM,dx,dy,dzz,r,r*1.55,r)
    }
    glint(X+.30,1.485,Z-.18,.085,.025,.05,CHROME)
    // Wired from park-cast.mjs (zero new GLB bytes): scaled up gracefully (2.34 m tall) on the brim perch, facing east (+x).
    placeCast(G,'jelly_gardener',V(X,1.44,Z),[1.45,2.34,.95],Math.PI/2)
    // Unobstructive name plate mounted low on the front tank rim (below the boots & rail sightline in standing & cart eye).
    const [sx,,sz]=L(-2.22,0,12.76)
    for(const dz of [-.36,.36]){
      put('post',sx-.06,1.38,sz+dz,.032,.34,.032,0xb0743d)
      put('box',sx-.15,1.46,sz+dz,.18,.032,.032,0xb0743d)
    }
    put('box',sx-.012,1.44,sz,.02,.23,.97,0x3b1830)
    ctx.sign('QUIVER GLOP',sx,1.44,sz,.95,.21,'#ff4f98',Math.PI/2,'#fff3fa')
  }

  // ======================================================================================================
  // #14 GALLTANK (keep, Gloop display toy): Neon Batch-3 polished spout_tortoise_b3_v2 GLB pouring into a glass beaker.
  // Stands in the 1 m pocket between the W and I runs (plan x -29..-28.15, z 25.5..26.5).
  // ======================================================================================================
  {
    const cx=-28.60, cz=25.97, yaw=-Math.PI*.36
    // Low dark-iron & brass-rimmed floor pad inside the 1 m pocket.
    put('box',cx,.02,cz,.78,.04,.9,0x14202e)
    put('box',cx,.042,cz,.8,.012,.92,0xb0743d)
    // Shared park-cast.mjs registry entry (spout_tortoise_b3_v2.glb); 3/4 pose faces west-southwest toward aisle.
    placeCast(G,'spout_tortoise',V(cx,.04,cz),[.8,.9,.86],yaw)
    // Pouring lime ooze stream emerging from the hollow spout bore, arcing cleanly over the lower lip into beaker center.
    const fwd=(d)=>[cx+d*sin(yaw),cz-d*cos(yaw)]
    const [s0x,s0z]=fwd(.398), [s1x,s1z]=fwd(.448), [s2x,s2z]=fwd(.470), [bx,bz]=fwd(.475)
    const pourM=std(0x98f22c,{roughness:.12,emissive:0x428c0a,emissiveIntensity:.38,envMapIntensity:.85})
    const meniscusM=std(0xc6ff4a,{roughness:.08,emissive:0x7be018,emissiveIntensity:.55,envMapIntensity:1.0})
    const beakerGlassM=new T.MeshStandardMaterial({color:0xdff6df,transparent:true,opacity:.38,roughness:.05,envMap:env,envMapIntensity:1.35,depthWrite:false,side:T.DoubleSide})
    ooze([[s0x,.752,s0z],[s1x,.730,s1z],[s2x,.510,s2z],[bx,.185,bz]],.027,.019,pourM,18)
    // Specular catchlights along the aisle-facing edge of the pouring stream.
    glint(s2x+.022*sin(yaw),.62,s2z-.022*cos(yaw),.022,.085,.022,CHROME)
    glint(bx+.021*sin(yaw),.34,bz-.021*cos(yaw),.018,.06,.018,CHROME)
    // Level iron & brass beaker coaster flush with the pad edge (stays inside S3/I front line x -29.15, zero aisle protrusion).
    put('post',bx,.02,bz,.108,.04,.108,0x14202e)
    put('post',bx,.041,bz,.112,.012,.112,0xb0743d)
    // Glass beaker sitting cleanly on the y 0.048 coaster: thick base, tapered glass wall, chrome rim collar & mid-band.
    M(cyl,beakerGlassM,bx,.055,bz,.084,.014,.084)
    M(new T.CylinderGeometry(1,.89,1,24,1,true),beakerGlassM,bx,.178,bz,.094,.26,.094)
    M(new T.TorusGeometry(.095,.0085,8,28),chromeM,bx,.308,bz,1,1,1,Math.PI/2)
    M(new T.TorusGeometry(.0915,.0035,6,28),chromeM,bx,.245,bz,1,1,1,Math.PI/2)
    // Lime ooze fill, bright clinging meniscus collar, and central pour splash crown.
    M(cyl,greenM,bx,.126,bz,.080,.128,.080)
    M(cyl,meniscusM,bx,.191,bz,.081,.012,.081)
    M(new T.TorusGeometry(.080,.009,8,28),meniscusM,bx,.195,bz,1,1,1,Math.PI/2)
    M(sph,meniscusM,bx,.198,bz,.034,.016,.034)
    M(new T.TorusGeometry(.042,.007,6,20),meniscusM,bx,.197,bz,1,1,1,Math.PI/2)
    // wall-mounted header on the east wall behind it, facing west
    ctx.sign('GALLTANK',-28.17,1.22,cz,.9,.2,'#0f2a3a',-Math.PI/2,'#c8ff5a')
  }
  // ======================================================================================================
  // Products #155 ASPHALT JELLY (keep the colourful product and logo; preserve the clear case lid, the asphalt-textured
  // base and the yellow clasp). #156 logo / #157 scene are references only (the logo is reused; the scene's people and
  // web furniture are not). Placed in the goo area: the open carry case on a low plinth in the 1 m pocket between the
  // S3/I and S3/E runs, and the five-pad gel "course" laid flat on the floor in front of those runs.
  // ======================================================================================================
  {
    group('goo0')
    const rr=i=>{const v=sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
    const pads=[['#9a3cff',-29.55,27.3],['#1fc8ff',-29.85,28.4],['#8cf01f',-29.55,29.5],['#ffa21a',-29.85,30.6],['#ff2d9c',-29.55,31.7]]
    const gel=new Map(pads.map(([c])=>[c,new T.MeshStandardMaterial({color:c,transparent:true,opacity:.86,roughness:.06,envMap:env,envMapIntensity:.8,depthWrite:false})]))
    pads.forEach(([c,x,z],i)=>{
      const m=gel.get(c)
      M(sph,m,x,.028,z,.34,.03,.3)
      for(let k=0;k<5;k++){const a=k*1.2566+i*.7+.3,d=.27+.05*rr(i*5+k);M(sph,m,x+cos(a)*d,.026,z+sin(a)*d,.15+.03*rr(k+i),.026,.14+.03*rr(k*3+i))}
    })
    // violet pad: its south lip curls up into the light (peeling and rerouting)
    M(sph,gel.get('#9a3cff'),-29.55,.12,26.86,.3,.025,.16,-.95)
    // dashed yellow lane markers follow the S bend, seen through the gel
    for(let i=0;i<4;i++)for(let k=0;k<3;k++){
      const [,x0,z0]=pads[i],[,x1,z1]=pads[i+1],t=(k+.5)/3+.0
      put('box',x0+(x1-x0)*t,.06,z0+(z1-z0)*t,.06,.012,.2,'#ffd51a',0,Math.atan2(x1-x0,z1-z0),0)
    }
    // case: charcoal speckled base with five splat-shaped wells and a yellow clasp, on a low plinth
    const cx=-28.7, cz=30.0
    put('box',cx,.27,cz,.5,.54,1.0,0x14202e)
    put('box',cx,.545,cz,.54,.02,1.04,0x426575)
    put('box',cx,.615,cz,.36,.12,.9,0x3b3b44)
    for(let i=0;i<70;i++)put('box',cx+(rr(i)-.5)*.34,.677,cz+(rr(i+99)-.5)*.88,.014,.008,.014,i%3?0x5a5a62:0xb0743d)
    for(let i=0;i<5;i++){
      const z=cz-.36+i*.18
      put('stone',cx,.676,z,.24,.022,.15,0x121216);put('stone',cx+.02,.676,z+.04,.16,.022,.1,0x121216);put('stone',cx-.02,.676,z-.045,.15,.022,.09,0x121216)
    }
    put('box',cx-.18,.62,cz,.045,.09,.16,0xffc61a)                          // yellow clasp (separate 3D geometry)
    put('box',cx-.2,.62,cz,.02,.05,.1,0xe0a000)
    // N54 Asphalt Jelly printed insert card tucked directly behind the physical clear hinged lid
    {
      const backer=new T.MeshStandardMaterial({color:0x1b1c22,roughness:.85})
      M(cube,backer,cx+.228,.805,cz,.012,.355,.9,0,0,-.2)
      const ins=new T.Mesh(new T.PlaneGeometry(.52,.34),imgMat(asphaltInsertUrl,T.DoubleSide))
      ins.position.copy(V(cx+.214,.805,cz));ins.rotation.order='ZYX';ins.rotation.set(0,-PI/2,-.2);G.add(ins)
    }
    // clear hinged lid, fully raised on the east edge (separate physical transparent pane & rims in front of the N54 insert)
    const lid=new T.MeshStandardMaterial({color:0xdff3f8,transparent:true,opacity:.26,roughness:.05,envMap:env,envMapIntensity:1.2,depthWrite:false,side:T.DoubleSide})
    M(cube,lid,cx+.196,.8,cz,.018,.36,.92,0,0,-.2)
    M(cube,lid,cx+.202,.99,cz,.04,.03,.94,0,0,-.2)                          // top rim
    M(cube,lid,cx+.17,.62,cz,.05,.03,.94)                                   // hinge rim
    put('box',cx+.232,.99,cz,.03,.032,.14,0xffc61a,0,0,-.2)                 // yellow clasp catch on the lid rim
    // logo header on the east wall: black asphalt-aggregate ASPHALT over five-colour gel JELLY
    const cv=document.createElement('canvas');cv.width=512;cv.height=300
    const a=cv.getContext('2d');a.textAlign='center';a.textBaseline='middle'
    a.fillStyle='#141418';a.fillRect(0,0,512,300)
    a.font='bold 112px Impact, "Arial Black", sans-serif';a.lineJoin='round'
    a.lineWidth=14;a.strokeStyle='#08080a';a.strokeText('ASPHALT',256,84,490);a.fillStyle='#3c3c42';a.fillText('ASPHALT',256,84,490)
    a.fillStyle='#ffc61a';for(const x of [92,236,436])a.fillRect(x-6,28,14,110)
    a.font='bold 150px "Arial Rounded MT Bold", "Arial Black", sans-serif'
    'JELLY'.split('').forEach((ch,i)=>{
      const c=['#ff2d9c','#ffa21a','#8cf01f','#1fc8ff','#9a3cff'][i],x=64+i*96
      a.lineWidth=12;a.strokeStyle='#0a0a0c';a.strokeText(ch,x,214);a.fillStyle=c;a.fillText(ch,x,214)
      a.fillStyle='rgba(255,255,255,.45)';a.fillRect(x-30,178,36,10)
    })
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const lg=new T.Mesh(new T.PlaneGeometry(1.5,.88),new T.MeshBasicMaterial({map:tex}))
    lg.position.copy(V(-28.17,2.7,30.0));lg.rotation.y=-Math.PI/2;G.add(lg)
  }
  // ======================================================================================================
  // N14: TRACE GOO DRIP FROM SUSPENDED FIGURE / OVERHEAD LEAKS TO COLLECTORS & DRY ROUTE
  // Every settled residue element sits directly beneath a gravity drip path in theatre.mjs (sluice) or
  // the Nightsilk overhead pipe weep, keeping the amber dry grating walkway (local x -1.775..+1.775,
  // amber guides |x| 1.745..1.935) 100% clean, obvious, and slip-free.
  // ======================================================================================================
  {
    group('goo0')
    const slimeGlossM=std(0x6bd826,{roughness:.08,emissive:0x265c0a,emissiveIntensity:.26,envMapIntensity:1.05})
    const slimeAcidM=std(0xb9f536,{roughness:.06,emissive:0x62a810,emissiveIntensity:.42,envMapIntensity:1.15})
    const slimeDeepM=std(0x1f6e38,{roughness:.09,emissive:0x0b2e16,emissiveIntensity:.18,envMapIntensity:.95})
    const tealEdgeM=std(0x28c7b8,{roughness:.08,emissive:0x10544e,emissiveIntensity:.28,envMapIntensity:1.1})
    const brassLipM=std(0xd49b46,{roughness:.24,metalness:.82,envMapIntensity:1.25})
    const amberDryM=std(0xffc24d,{roughness:.28,emissive:0xc97b18,emissiveIntensity:.28,envMapIntensity:.65})
    const drainIron=0x0c141d

    const coneG=new T.ConeGeometry(1,1,8)
    const ringG=new T.TorusGeometry(1,.16,6,20)
    const ringThinG=new T.TorusGeometry(1,.09,6,24)

    // Settled catchment meniscus puddle + raised rim collar (optional central splash crown for heavy falls).
    const splashPool=(lx,ly,lz,r,matPool,matRim,crown=false)=>{
      const [X,,Z]=L(lx,0,lz)
      M(cyl,matPool,X,ly,Z,r,.016,r)
      M(ringThinG,matRim,X,ly+.009,Z,r*.94,r*.94,r*.42,PI/2)
      if(crown){
        M(ringG,matRim,X,ly+.014,Z,r*.46,r*.46,r*.34,PI/2)
        M(sph,matRim,X,ly+.021,Z,r*.18,r*.11,r*.18)
      }
    }
    // Hanging lip-drip icicle with glossy top cling collar and terminal droplet bead.
    const lipIcicle=(lx,lyTop,lz,len,r,matStem,matTip)=>{
      const [X,,Z]=L(lx,0,lz)
      M(sph,matStem,X,lyTop,Z,r*1.45,r*.72,r*1.45)
      M(coneG,matStem,X,lyTop-len*.5,Z,r,len,r,PI)
      M(sph,matTip,X,lyTop-len,Z,r*.75,r*1.05,r*.75)
    }

    // 1. GLOXNOR (suspended/braced overhead figure, theatre.mjs L606-698) -> WEST GREEN COLLECTOR TANK (y 1.335).
    // Braced left-hand runoff fingers (z 4.53), forearm drip (-3.64, 4.96), jaw/chin/crown drools (z 6.12..6.28),
    // and west flank cascades (-4.37, -4.00 at z 6.19).
    for(const [lx,lz,r,crown] of [
      [-3.57,4.53,.17,false],[-3.26,4.53,.18,false],[-2.94,4.53,.17,false],[-2.63,4.53,.16,false],
      [-3.64,4.96,.24,true],
      [-3.67,6.28,.21,false],[-3.32,6.28,.28,true],[-2.97,6.28,.22,false],[-3.06,6.12,.24,true],
      [-4.37,6.19,.24,false],[-4.00,6.19,.22,false]
    ]) splashPool(lx,1.343,lz,r,slimeGlossM,slimeAcidM,crown)

    // Gloxnor cheek drip (-2.56, 3.45 -> 2.48, 6.21) hits the upper rust/iron tank rail (x -2.51..-2.47, y 1.60/1.48),
    // wraps a glossy rim splash collar, hangs lip icicles inboard into the tank, and pools directly below at y 1.343.
    {
      const [rx,,rz]=L(-2.51,0,6.21)
      M(sph,slimeGlossM,rx,1.628,rz,.095,.055,.15)
      M(sph,slimeAcidM,rx+.02,1.535,rz,.085,.065,.13)
      lipIcicle(-2.57,1.47,6.17,.135,.028,slimeGlossM,slimeAcidM)
      lipIcicle(-2.55,1.48,6.26,.105,.022,slimeGlossM,slimeAcidM)
      splashPool(-2.58,1.343,6.21,.22,slimeGlossM,slimeAcidM,true)
    }

    // 2. OVERHEAD CUT-PIPE LEAK (2.54, 5.12, 5.79) -> RAISED CATCH BASIN (2.54, 3.80, 4.78) -> WEST TANK DUMP (-3.64, 9.42).
    // Brimming glossy meniscus inside the raised catch basin + east-rim (collector-side, x >= 2.92) splash collars & icicles.
    splashPool(2.54,3.848,4.64,.44,slimeGlossM,slimeAcidM,true)
    for(const [ang,len,r] of [[-.28,.19,.03],[.12,.25,.034],[.46,.22,.028],[.68,.33,.036]]){
      const lx=2.54+.655*cos(ang), lz=4.78+.655*sin(ang)
      const [X,,Z]=L(lx,0,lz)
      M(sph,slimeGlossM,X,3.808,Z,.062,.038,.072)
      lipIcicle(lx,3.79,lz,len,r,slimeGlossM,slimeAcidM)
    }
    // Traced basin-rim overflow drip at (3.05, 5.20) clears the z=4.3 crossing plate (ends z 4.75) and lands directly
    // inside the east Nightsilk collector trough (x 2.30..3.60), >1.0 m clear of the dry walkway.
    {
      const [dx,,dz]=L(3.05,0,5.20)
      M(sph,slimeAcidM,dx,2.22,dz,.042,.072,.042)
      splashPool(3.05,.448,5.20,.16,slimeGlossM,slimeAcidM,true)
    }
    // Copper return dump into west green tank (-3.64, 2.66 -> 1.29, 9.42): prominent glossy catchment splash collar.
    splashPool(-3.64,1.344,9.42,.46,slimeGlossM,slimeAcidM,true)
    for(const [dx,dz,r] of [[.44,-.20,.055],[-.38,.32,.048],[.24,.45,.044]]){
      const [X,,Z]=L(-3.64+dx,0,9.42+dz)
      M(sph,slimeAcidM,X,1.348,Z,r,.022,r)
    }

    // 3. WEST TANK RECEDING FALLS (x -2.95), WALL SPOUTS (z 11.5, 13.9, 16.3) & RIB RIM DRIPS (x -2.60).
    // Radii at z 11.9 (0.19) and z 13.6 (0.17) stay cleanly clear of Quiver Glop's plinth (z 12.10..13.42 at x -2.95).
    for(const [lz,r] of [[9.9,.34],[11.9,.19],[13.6,.17],[15.0,.30],[16.15,.28],[17.1,.26]]){
      splashPool(-2.95,1.343,lz,r,slimeGlossM,slimeAcidM,true)
    }
    for(const lz of [11.5,13.9,16.3]){
      splashPool(-2.88,1.343,lz,.26,slimeGlossM,slimeAcidM,true)
      splashPool(-3.28,1.343,lz-.15,.15,slimeGlossM,slimeAcidM,false)
    }
    // Rib edge drips over the west tank top rail (skip z=12.73 directly beside Quiver Glop's plinth & front sign).
    for(const lz of [2.61,7.25,9.98,14.83,16.33,17.68]){
      const [rx,,rz]=L(-2.51,0,lz)
      M(sph,slimeGlossM,rx,1.622,rz,.075,.042,.11)
      M(sph,slimeGlossM,rx+.03,1.505,rz,.065,.045,.095)
      lipIcicle(-2.55,1.46,lz,.13,.024,slimeGlossM,slimeAcidM)
      splashPool(-2.60,1.343,lz,.18,slimeGlossM,slimeAcidM,false)
    }
    // West tank lower copper-pipe weep icicles (x -2.23, y 0.50) & subtle edge-catch droplets tucked into the tank-foot
    // drain slot at x -2.085 (strictly WEST of the brass drain-lip curb x -2.021..-2.069, zero intrusion on dry lane).
    for(const [lz,len] of [[2.65,.15],[4.60,.17],[6.25,.16],[10.05,.14],[15.35,.15]]){
      lipIcicle(-2.23,.505,lz,len,.022,slimeGlossM,slimeAcidM)
      const [ex,,ez]=L(-2.085,0,lz)
      M(cyl,slimeDeepM,ex,.014,ez,.024,.012,.085)
      M(sph,slimeAcidM,ex,.021,ez,.016,.01,.045)
    }

    // 4. EAST OVERHEAD PIPE WEEP (x 3.45) -> NIGHTSILK TROUGH RIM SPLASH COLLARS, LIP ICICLES & RECESSED EAST DRAIN.
    // Splash collars and impact rings are part of the liquid surface above.
    // Recessed east collector drain channel between east rust curb (x 2.075) and Nightsilk plinth (x 2.30), z 2.35..14.55.
    // Stays cleanly south of the sump base (z 14.6) and skips slats under the three crossing plates (z 4.3, 9.9, 13.6).
    {
      const [dx,,dz]=L(2.185,0,8.45)
      put('box',dx,.009,dz,.21,.018,12.2,drainIron)
      for(let z=2.5;z<=14.4;z+=.28){
        if((z>3.8&&z<4.8)||(z>9.4&&z<10.4)||(z>13.1&&z<14.1))continue
        const [gx,,gz]=L(2.185,0,z)
        put('box',gx,.020,gz,.19,.008,.065,0x1c2a41)
      }
    }
    // West trough lip over-spill collars (under crest curls z 6.95, 7.45 and mid-run z 11.4), outer plinth icicles,
    // and settled catchment meniscus puddles inside the recessed east drain gutter (x 2.21, >= 0.14 m east of brass lip).
    for(const [lz,len] of [[6.95,.19],[7.45,.15],[11.4,.17]]){
      const [wx,,wz]=L(2.34,0,lz)
      M(sph,gooM,wx,.452,wz,.07,.034,.115)
      lipIcicle(2.285,.415,lz,len,.021,gooM,tealEdgeM)
      lipIcicle(2.285,.412,lz+.08,len*.72,.016,gooM,gooM)
      splashPool(2.21,.015,lz,.078,gooM,tealEdgeM,false)
    }
    // Settled green edge-catch puddle in the recessed east drain channel near the overhead catch basin (z 5.18).
    splashPool(2.20,.015,5.18,.072,slimeDeepM,slimeAcidM,false)

    // 5. UNMISTAKABLE DRY ROUTE FRAMING: brushed brass drain-lip separators along the outer rust curbs (|x| 2.045)
    // and clean warm-amber dry-edge highlight strips hugging the outer grating edge (|x| 1.755).
    // Full length z 2.05..17.95 on west side; east side stops cleanly before the sump base (z 14.55 outer / 14.95 inner).
    {
      const [wlx,,wlz]=L(-2.045,0,10.0)
      M(cube,brassLipM,wlx,.044,wlz,.048,.024,15.9)
      const [wdx,,wdz]=L(-1.755,0,10.0)
      M(cube,amberDryM,wdx,.041,wdz,.026,.012,15.9)

      const [elx,,elz]=L(2.045,0,8.30)
      M(cube,brassLipM,elx,.044,elz,.048,.024,12.5)
      const [edx,,edz]=L(1.755,0,8.50)
      M(cube,amberDryM,edx,.041,edz,.026,.012,12.9)
    }

    // 6. PASS 2 SLUICE DEPTH (0 extra draw calls — all instanced ctx.put):
    //    - Industrial pipework: bolted brass/iron flanges, valve handwheels, pressure-gauge collars & ceiling lamp halos
    //    - Layered bubbling green goo surface domes with specular lime/chartreuse caps & tank apron porthole polish
    //    - Deeper wet-vs-dry contrast on Nightsilk trough (cyan-teal lip filament, sculpted obsidian wave sheen, weep collars)
    //    - Crisp amber walkway curb framing & painted contact shadows along tank/plinth feet (strictly |x| >= 1.785)
    {
      const putL=(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,lit=false)=>put(kind,...L(x,y,z),w,h,d,c,rx,ry,rz,lit)
      const IRON_D=0x0d151f, IRON_M=0x1e2c3a, BRASS_B=0xf0b23c, BRASS_D=0xb87a2e, COP_HI=0xe86b24
      const VAL_RED=0xd9482e, DIAL_CR=0xf5efd8, LAMP_LO=0xffd95c, LAMP_HI=0xfff0a0
      const AO_SHAD=0x050a0e, AO_CURB=0x060d14, AMBER_HI=0xffcb45, AMBER_SD=0xe07a22

      // 6a. Hero cut-pipe mouth hollow bolted copper-brass flange collar (2.54, 5.12, 5.79) & neck clamp collars
      putL('band',2.54,5.12,5.83,.70,.70,3.4,IRON_D,0,0,0)
      putL('band',2.54,5.12,5.71,.69,.69,2.8,COP_HI,0,0,0)
      putL('band',2.54,5.12,5.70,.61,.61,2.6,COP_HI,0,0,0)
      putL('band',2.54,5.12,5.69,.53,.53,2.2,BRASS_D,0,0,0)
      putL('band',2.54,5.12,5.67,.47,.47,1.8,IRON_D,0,0,0)
      for(let k=0;k<8;k++){
        const a=k*PI/4+PI/8, bx=2.54+.63*cos(a), by=5.12+.63*sin(a)
        putL('box',bx,by,5.70,.16,.16,.11,COP_HI,0,0,a)
        putL('post',bx,by,5.63,.058,.085,.058,BRASS_B,PI/2)
        putL('seed',bx,by,5.585,.030,.030,.016,0xffe89c,0,0,0,true)
      }
      for(const cz2 of [6.19,6.98]){
        putL('band',2.54,5.12,cz2,.68,.68,3.2,IRON_M,0,0,0)
        for(let k=0;k<6;k++){
          const a=k*PI/3
          putL('post',2.54+.72*cos(a),5.12+.72*sin(a),cz2,.032,.055,.032,BRASS_B,0,0,a-PI/2)
        }
      }

      // 6b. Bolted flange collars on foreground arched pipe ribs & overhead side mains + ceiling bulkhead lamp halos
      const ribs=[2.53,7.17,9.9,12.65,14.75,16.25,17.6]
      ribs.forEach((rz,i)=>{
        const r=.365-.018*i, ry=9.17-i*.72
        // Warm luminous ceiling bulkhead lamp core + brass bezel ring
        const lr=.27-i*.018
        putL('post',0,ry-.745,rz,lr,.036,lr,LAMP_HI,0,0,0,true)
        putL('band',0,ry-.728,rz,lr*1.12,lr*1.12,1.15,BRASS_D,PI/2)
        if(i>4)return
        // Bolted brass/iron elbow flanges at upper arch shoulders & lower side bends
        for(const s of [-1,1]){
          putL('band',s*1.27,ry-.39,rz,r+.098,r+.098,1.25,BRASS_D,0,s*.48,0)
          putL('band',s*2.32,4.74,rz,r+.084,r+.084,1.2,IRON_M,PI/2-.35,0,s*.28)
          for(let k=0;k<6;k++){
            const a=k*PI/3, rad=r+.092
            putL('seed',s*2.32+rad*cos(a)*.65,4.74+rad*sin(a)*.5,rz-rad*.72,.028,.028,.028,BRASS_B)
          }
        }
      })
      // Side pendant lamp luminous cores + overhead main pipe flange bolt studs
      for(const s of [-1,1]){
        for(let z=s<0?8:3;z<18;z+=2.5){
          putL('post',s*3.86,3.505,z,.27,.028,.27,LAMP_LO,0,0,0,true)
          putL('band',s*3.86,3.525,z,.35,.35,1.1,BRASS_D,PI/2)
        }
        for(const mx of [3.45,4.43]){
          for(const mz of [2.57,6.17,10.17,13.57]){
            putL('band',s*mx,4.68,mz,.475,.475,1.15,BRASS_D,0,0,0)
            for(let k=0;k<6;k++){
              const a=k*PI/3
              putL('seed',s*mx+.47*cos(a),4.68+.47*sin(a),mz-.065,.026,.026,.026,BRASS_B)
            }
          }
        }
      }

      // 6c. Industrial valve handwheels (instanced torus + 3 crossed spokes + brass hub) & brass pressure-gauge collars
      const valveWheel=(vx,vy,vz,r,facing,col=VAL_RED)=>{
        // facing: 'z' faces south, 'x' faces aisle east/west
        const ry=facing==='x'?PI/2:0
        putL('band',vx,vy,vz,r,r,1.55,col,0,ry,0)
        putL('post',vx,vy,vz,r*.24,.09,r*.24,BRASS_B,facing==='z'?PI/2:0,0,facing==='x'?PI/2:0)
        for(let k=0;k<3;k++){
          const a=k*PI/3
          if(facing==='z') putL('post',vx,vy,vz,.022,r*1.92,.022,IRON_M,0,0,a)
          else putL('post',vx,vy,vz,.022,r*1.92,.022,IRON_M,a,0,0)
        }
        // Mounting stem back into pipe
        if(facing==='z') putL('post',vx,vy,vz+.11,.045,.20,.045,IRON_D,PI/2)
        else putL('post',vx+(vx>0?.11:-.11),vy,vz,.045,.20,.045,IRON_D,0,0,PI/2)
      }
      const gaugeCollar=(gx,gy,gz,r,facing)=>{
        const ry=facing==='x'?PI/2:0
        const rxC=facing==='z'?PI/2:0, rzC=facing==='x'?PI/2:0
        const dn=facing==='z'?[0,0,-.042]:[gx>0?-.042:.042,0,0]
        putL('post',gx,gy,gz,r*1.12,.068,r*1.12,IRON_D,rxC,0,rzC)
        putL('band',gx+dn[0]*.7,gy,gz+dn[2]*.7,r*1.06,r*1.06,1.3,BRASS_B,0,ry,0)
        putL('post',gx+dn[0],gy,gz+dn[2],r*.90,.018,r*.90,DIAL_CR,rxC,0,rzC,true)
        // Red needle + brass center pin
        putL('box',gx+dn[0]*1.28,gy+r*.22,gz+dn[2]*1.28,facing==='z'?.018:.012,r*.66,facing==='x'?.018:.012,0xd82820,0,0,facing==='z'?-.55:0,true)
        putL('seed',gx+dn[0]*1.32,gy,gz+dn[2]*1.32,.022,.022,.022,BRASS_B)
      }
      // 5 hero valves: cut-pipe neck, copper return pipe, east & west mains, west tank lower feed manifold (all clear of dry lane)
      valveWheel(1.88,5.12,6.45,.26,'x',VAL_RED)
      valveWheel(2.14,3.76,7.45,.24,'x',COP_HI)
      valveWheel(3.04,4.48,4.35,.26,'x',VAL_RED)
      valveWheel(-3.04,4.48,8.45,.25,'x',COP_HI)
      valveWheel(-2.14,.61,3.22,.135,'x',VAL_RED)
      // 5 brass pressure gauges: cut-pipe collar, east main, copper return elbow, and 2 west tank stanchions (clear of Quiver Glop)
      gaugeCollar(3.22,5.38,6.18,.18,'z')
      gaugeCollar(3.45,4.16,3.45,.17,'z')
      gaugeCollar(1.65,4.02,8.92,.16,'z')
      gaugeCollar(-2.34,1.32,4.19,.13,'x')
      gaugeCollar(-2.34,1.32,8.07,.13,'x')

      // 6d. West green tank: layered bubbling goo surface domes with specular lime/chartreuse caps & tank apron portholes
      // Top liquid surface bubbles (y 1.338), strictly skipping Quiver Glop plinth footprint (z 11.95..13.60)
      for(let i=0;i<34;i++){
        const bz=2.45+i*.445
        if(bz>11.95&&bz<13.60)continue
        const bx=-2.48-.88*((Math.sin(i*2.37)+1)*.5)
        const br=.105+.155*(Math.sin(i*4.13)**2)*(bz<10.5?1.12:.85)
        const bh=br*(.78+.22*(i%3)/2)
        // Base emerald meniscus collar -> buoyant glowing dome -> offset cream-lime specular highlight cap
        putL('band',bx,1.344,bz,br*1.04,br*1.04,.85,0x2f9418,PI/2)
        putL('dome',bx,1.338,bz,br,bh,br,i%3?0x9ef51c:0xc8ff2c,0,0,0,true)
        putL('seed',bx+br*.30,1.338+bh*.68,bz-br*.26,br*.34,br*.14,br*.24,0xfbffae,0,.35,-.45,true)
      }
      // Foreground bay glass-behind bubbles + stanchion copper-orange corner bolts + glowing lower apron porthole frames
      for(let i=0;i<=8;i++){
        const rz=2.25+1.94*i
        // Bold orange-copper corner rivet bolts at top & knee of each angled tank stanchion (echoing 02.png struts)
        putL('post',-2.44,1.56,rz,.068,.06,.068,COP_HI,0,0,PI/2)
        putL('seed',-2.405,1.56,rz,.036,.036,.036,0xffc966,0,0,0,true)
        putL('post',-2.165,.57,rz,.062,.06,.062,COP_HI,0,0,PI/2)
        putL('seed',-2.132,.57,rz,.034,.034,.034,0xffc966,0,0,0,true)
        if(i===8)continue
        // Lower tank apron beveled copper-orange porthole lamp bezel & bright glowing warm-gold core
        const lz=rz+.90
        putL('box',-2.086,.34,lz,.032,.36,.44,0xc85528)
        putL('box',-2.074,.34,lz,.024,.30,.38,IRON_D)
        putL('seed',-2.068,.34,lz,.028,.135,.27,0xffe46e,0,0,0,true)
        putL('box',-2.050,.34,lz,.024,.31,.034,IRON_D)
        // Larger translucent-look lime domes visible behind the front tank window (skip Quiver Glop sign zone z 12.15..13.35)
        for(let j=0;j<3;j++){
          const tz=rz+.38+j*.56
          if(tz>12.15&&tz<13.35)continue
          const r=(i<4?.16:.12)+.065*(Math.sin(i*3.1+j*2.2)**2)
          const h=.78+.28*(Math.sin(i*1.7+j*2.9)**2)
          putL('dome',-2.25,h,tz,r*.88,r*.44,r*.88,0x49b814,0,0,-PI/2)
          putL('dome',-2.235,h+.01,tz,r*.80,r*.41,r*.80,j%2?0xb8f81e:0x8ee616,0,0,-PI/2,true)
          putL('seed',-2.165,h+r*.36,tz-r*.22,.022,r*.24,r*.30,0xfcffb6,0,0,0,true)
        }
      }

      // 6e. Nightsilk trough wet-vs-dry contrast: electric cyan-teal specular lip filament, sculpted obsidian wave sheen & weep collars
      for(const [z0,z1] of [[2.32,3.82],[4.78,9.42],[10.38,13.12],[14.08,15.20]]){
        putL('box',2.348,.456,(z0+z1)/2,.018,.012,z1-z0,0x3feae0,0,0,0,true)
        putL('box',3.552,.454,(z0+z1)/2,.014,.010,z1-z0,0x278a8c,0,0,0,true)
      }

      // 6f. Deepened dry amber grating walkway framing & painted tank/plinth contact shadows (STRICTLY |x| >= 1.785, zero encroachment on |x| < 1.775)
      // Recessed dark-navy curb shadow channels under/between the amber dash blocks
      putL('box',-1.86,.0365,10.0,.145,.006,15.9,AO_CURB)
      putL('box',1.86,.0365,8.50,.145,.006,12.9,AO_CURB)
      // Dark seam grooves separating amber rail from N14 brass drain-lip rails (|x| = 1.985)
      putL('box',-1.985,.037,10.0,.040,.008,15.9,AO_SHAD)
      putL('box',1.985,.037,8.30,.040,.008,12.5,AO_SHAD)
      // Luminous warm-amber top specular caps & orange chamfer edges on every curb dash block (west i=0..19, east i=0..15)
      for(let i=0;i<20;i++){
        const dz=2.45+i*.79
        putL('box',-1.84,.052,dz,.088,.005,.36,AMBER_HI,0,0,0,true)
        putL('box',-1.895,.044,dz,.018,.014,.37,AMBER_SD)
        if(dz<=14.4){
          putL('box',1.84,.052,dz,.088,.005,.36,AMBER_HI,0,0,0,true)
          putL('box',1.895,.044,dz,.018,.014,.37,AMBER_SD)
        }
      }
      // Bolted brass rivets along both N14 brass drain-lip rails (|x| = 2.045)
      for(let z=2.35;z<=17.65;z+=1.2){
        putL('post',-2.045,.058,z,.018,.010,.018,BRASS_B)
        if(z<=14.35) putL('post',2.045,.058,z,.018,.010,.018,BRASS_B)
      }
      // Painted ambient-occlusion contact shadow strips strictly OUTSIDE brass drain-lips (|x| > 2.07)
      // West tank foot contact shadow + subtle wet-emerald edge sheen tucked west of the -2.045 brass drain-lip
      putL('box',-2.115,.006,10.0,.090,.008,15.9,AO_SHAD)
      for(let i=0;i<8;i++){
        const sz=2.65+i*1.94
        putL('box',-2.095,.012,sz,.022,.006,.48,0x217a36)
      }
      // East Nightsilk plinth foot contact shadow + round sump base contact shadow ring (all x >= 2.03)
      putL('box',2.275,.006,8.40,.060,.008,12.3,AO_SHAD)
      putL('post',2.93,.005,16.3,.90,.008,.90,AO_SHAD)
    }
  }
  // Night: teal curb edges along the black goo trough, plus subtle night-readability eye/constellation glints and local accents.
  {
    const gn=group('night0')
    const [X,,Z]=L(cx,0,8.75)
    for(const s of [-1,1])put('box',X+s*.63,.43,Z,.025,.02,13.0,0x2fd0c0,0,0,0,true)
    // N14 night dry-route vs. wet-collector contrast: crisp warm-amber grating edge filaments + subtle west-tank splash glints.
    {
      const [wnx,,wnz]=L(-1.758,0,10.0)
      put('box',wnx,.049,wnz,.014,.008,15.8,0xffbe4a,0,0,0,true)
      const [enx,,enz]=L(1.758,0,8.50)
      put('box',enx,.049,enz,.014,.008,12.8,0xffbe4a,0,0,0,true)
      for(const [lx,lz,r] of [[-3.64,9.42,.42],[-2.58,6.21,.20],[-3.32,6.28,.25],[-2.95,9.9,.31],[-2.95,11.9,.18],[-2.95,13.6,.16],[-2.95,15.0,.27]]){
        const [gx,,gz]=L(lx,0,lz)
        put('band',gx,1.356,gz,r,r,.24,0x9ef532,PI/2,0,0,true)
      }
    }
    // Sump rim night highlights
    const [px2,,pz2]=L(2.93,0,16.3)
    put('band',px2,.46,pz2,.78,.78,.28,'#2fd0c0',PI/2,0,0,true)
    // Black Lagoon / Nightsilk specimen case night eyes, under-glow nodes & soft teal fill
    put('band',-28.7,1.115,19.78,.11,.11,.45,'#48f5e0',PI/2,0,0,true)
    put('seed',-28.72,1.125,19.78,.024,.014,.024,'#ffffff',0,0,0,true)
    for(const [dx,dz] of [[-.22,-.18],[.22,-.18],[-.22,.18],[.22,.18]])put('seed',-28.7+dx,.905,19.78+dz,.032,.012,.032,'#46f2de',0,0,0,true)
    const lCase=new T.PointLight('#46e8d6',2.6,4.5,2);lCase.position.copy(V(-29.15,1.45,19.78));gn.add(lCase)
    // Soft night rim accents on Quiver Glop (west tank) and Gunkworks porthole
    const [qx,,qz]=L(-2.62,0,12.76)
    const lQuiv=new T.PointLight('#ff7ab8',2.4,4.8,2);lQuiv.position.copy(V(qx,2.65,qz));gn.add(lQuiv)
    const lGunk=new T.PointLight('#9bff2a',1.8,3.6,2);lGunk.position.copy(V(-36.25,1.3,38.55));gn.add(lGunk)
    group('goo0')
  }
  // ======================================================================================================
  // goo2 seat, Products #158-176 (new verdicts). Rough blocking, same 'goo0' group.
  //   #158-159 Black Lagoon tin (look kept, radio retired): entrance pocket of the Sluice, beside the Nightsilk header.
  //   #160 Blue Basin: Agate Lagoon (S7), east side, beside the S7/I island (home of its stock).
  //   #169-170 Foam blaster (F badge only): exit pocket on the Sluice east wall.
  //   #171-174 Gunkworks: west outfall room of the Sluice, facing the Mondomold island (art-curio.mjs).
  //   #175-176 Mondomold spiral press retired (removed in art-curio.mjs).
  // ======================================================================================================
  {
    group('goo0')
    
    const qz=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a)
    const qx=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
    // frame(cx,fy,cz,th): local u runs along (-sin th, cos th), local v runs out of the front along (cos th, sin th), h is up.
    function frame(cx,fy,cz,th,k=1){            // k scales the whole local space (positions and sizes)
      const ry=th+PI/2,tx=-sin(th),tz=cos(th),nx=cos(th),nz=sin(th)
      const at=(u,h,v)=>[cx+(u*tx+v*nx)*k,fy+h*k,cz+(u*tz+v*nz)*k]
      const part=(kd,u,h,v,w,hh,d,c,roll=0,tilt=0,lit=false)=>{
        const [X,Y,Z]=at(u,h,v)
        if(!roll&&!tilt)put(kd,X,Y,Z,w*k,hh*k,d*k,c,0,ry,0,lit)
        else put(kd,X,Y,Z,w*k,hh*k,d*k,c,turnY(ry).multiply(qz(roll)).multiply(qx(tilt)),0,0,lit)
      }
      const box=(u,h,v,w,hh,d,c,roll=0,lit=false)=>part('box',u,h,v,w,hh,d,c,roll,0,lit)
      const ball=(u,h,v,w,hh,d,c,lit=false,kind='seed',roll=0)=>part(kind,u,h,v,w,hh,d,c,roll,0,lit)
      const disc=(u,h,v,r,t,c,lit=false)=>part('post',u,h,v,r,t,r,c,0,PI/2,lit)            // round plate facing out of the front
      const col=(u,h0,v,r,len,c,lit=false)=>part('post',u,h0+len/2,v,r,len,r,c,0,0,lit)      // upright cylinder, h0 is its foot
      const tube=(pts,r,c)=>ctx.tube(pts.map(p=>at(...p)),r*k,c,false,true)
      // a flat canvas plate; flip faces the back of the frame
      const plate=(key,cw,ch,draw,u,h,v,w,hh,flip=false)=>{
        const [X,Y,Z]=at(u,h,v),o=new T.Mesh(new T.PlaneGeometry(w*k,hh*k),plateMat(key,cw,ch,draw))
        o.position.copy(V(X,Y,Z));o.rotation.y=ry+(flip?PI:0);G.add(o);return o
      }
      // a glossy mesh in frame coordinates; ql is an optional local rotation
      const mesh=(geo,mat,u,h,v,sx,sy,sz,ql)=>{
        const [X,Y,Z]=at(u,h,v),m=new T.Mesh(geo,mat);m.position.copy(V(X,Y,Z));m.scale.set(sx*k,sy*k,sz*k)
        m.quaternion.copy(turnY(ry));if(ql)m.quaternion.multiply(ql);G.add(m);return m
      }
      return {at,part,box,ball,disc,col,tube,plate,mesh,ry,k}
    }
    const torusG=new T.TorusGeometry(1,.06,10,40)
    const flatQ=qx(PI/2)                                                              // lies a torus flat (axis up)
    const domeM=new T.MeshStandardMaterial({color:0xe8f6fa,transparent:true,opacity:.16,roughness:.04,envMap:env,envMapIntensity:1.3,depthWrite:false,side:T.DoubleSide})
    const coverM=new T.MeshStandardMaterial({color:0xcfe8ff,transparent:true,opacity:.1,roughness:.1,envMap:env,envMapIntensity:.25,depthWrite:false})
    const lidM=std(0xaab3bd,{roughness:.25,metalness:.9,envMapIntensity:1.1})
    const rr=rng(158)

    // ====================================================================================================
    // #158-159 BLACK LAGOON / NIGHTSILK specimen case (N21). Keep the #158 logo LOOK, retire the radio treatment (#159).
    // Collectible hinged glass specimen case on the same plinth footprint (1.24 m collector clearance to the trough curb
    // at x -30.4 preserved): riveted gunmetal base, front hinged latches, rear hinges, clear glass walls & lid, living
    // black goo with aware teal-iris eye swirl, reaching tendril, teal constellation nodes & floor uplights, plus framed N21 plaque.
    // ====================================================================================================
    {
      const f=frame(-28.7,0,19.78,PI,1.15)       // front faces west, toward the entrance; u runs south; 1.15 scale
      const kk=f.k
      f.box(0,.3,0,.8,.6,.8,'#0b1118')
      f.box(0,.62,0,.86,.04,.86,'#8fa2ad')
      f.box(0,.075,.402,.62,.03,.01,'#2fd0c0',0,true)                                  // teal edge, same as the Nightsilk curb
      ctx.sign('NIGHTSILK TIN',-29.173,.33*kk,19.78,.62*kk,.17*kk,'#05070c',-PI/2,'#dff7f5')
      // Collectible hinged specimen case: riveted gunmetal base tray, corner posts, top hinged collar, front clasps & rear hinges
      const GUN='#1b222a', GUN2='#2d3742', BRASS='#b08d57'
      f.box(0,.71,0,.68,.14,.56,GUN)                                                   // heavy gunmetal base
      f.box(0,.775,0,.7,.02,.58,GUN2)                                                  // lower glass gasket rim
      for(const su of [-1,1])for(const sv of [-1,1]){
        f.box(su*.32,.96,sv*.26,.04,.38,.04,GUN2)                                      // four corner pillars
        f.ball(su*.33,.67,sv*.27,.014,.014,.014,BRASS)                                 // brass corner rivets
        f.ball(su*.33,1.13,sv*.27,.014,.014,.014,BRASS)
      }
      for(let i=0;i<3;i++)for(const su of [-1,1])f.box(su*.342,.69+i*.022,0,.01,.01,.16,'#090d12') // side vent louvers
      // top hinged lid collar, two front hinged metallic latches (+v) and two rear hinges (-v)
      for(const sv of [-1,1])f.box(0,1.14,sv*.26,.7,.045,.045,GUN2)
      for(const su of [-1,1])f.box(su*.32,1.14,0,.045,.045,.56,GUN2)
      for(const su of [-.17,.17]){
        f.box(su,1.12,.286,.065,.11,.028,'#495564')                                    // front hinged clasp body
        f.box(su,1.08,.296,.042,.04,.018,BRASS)                                        // brass latch tab
        f.box(su,1.145,-.282,.075,.04,.032,'#495564')                                  // rear hinge knuckle
      }
      // Living black goo inside the glass case: glossy poured volume, undulating wave crests & wall drips
      f.mesh(cube,gooM,0,.86,0,.6,.14,.48)
      f.mesh(sph,gooM,0,.86,0,.28,.12,.22)
      f.mesh(sph,gooM,-.16,.88,.08,.14,.08,.12)
      f.mesh(sph,gooM,.17,.87,-.09,.13,.075,.11)
      for(const [du,dh,dv,r] of [[-.22,.89,.2,.055],[.14,.9,.2,.05],[0,.87,.21,.065],[-.08,.91,-.18,.055]]){
        f.mesh(sph,gooM,du,dh,dv,r,r*.85,r*.65)
      }
      // Aware teal-iris chrome eye swirl on the crown + reaching tendril toward the front glass
      f.mesh(torusG,chromeM,0,.968,0,.095,.095,.095,flatQ)
      f.part('band',0,.972,0,.11,.11,.11,'#35e8d4',0,PI/2,true)
      f.mesh(sph,chromeM,0,.968,0,.038,.018,.038)
      for(const [r,a0,arc] of [[.155,.2,2.4],[.155,PI+.2,2.4],[.22,1.6,2.0]])
        f.mesh(new T.TorusGeometry(r,.013,6,28,arc),chromeM,0,.94-.035*(r-.155),0,1,1,1,flatQ.clone().multiply(qz(a0)))
      put('seed',...f.at(.015,.98,.02),.014*kk,.008*kk,.014*kk,'#ffffff',0,0,0,true)   // pupil catchlight
      {
        ooze([[.1,.86,.1],[.15,.94,.16],[.18,1.01,.21],[.19,1.05,.245]].map(p=>f.at(...p)),.045*kk,.02*kk,gooM,18)
        const [X,Y,Z]=f.at(.19,1.055,.252);M(sph,gooM,X,Y,Z,.028*kk,.035*kk,.028*kk)
      }
      // Subtle teal constellation nodes + fine glowing filaments & 4 cyan under-glow uplights inside the living goo
      const nodes=[[-.2,.85,.235],[-.11,.9,.238],[-.02,.86,.236],[.08,.91,.237],[.18,.87,.235],[.12,.83,.236],[-.14,.83,.236]]
      for(const [u,h,v] of nodes)put('seed',...f.at(u,h,v),.011*kk,.011*kk,.011*kk,'#4ef5e2',0,0,0,true)
      for(const [a,b] of [[0,1],[1,2],[2,3],[3,4],[2,5],[1,6]]){
        ctx.tube([f.at(...nodes[a]),f.at(...nodes[b])],.0035*kk,'#2ed8c8',true,false)
      }
      for(const [u,v] of [[-.2,-.15],[.2,-.15],[-.2,.15],[.2,.15]])put('seed',...f.at(u,.788,v),.022*kk,.008*kk,.022*kk,'#46f2de',0,0,0,true)
      glint(...f.at(-.1,.955,-.12),.11*kk,.012*kk,.02*kk,CHROME,0,.3)
      // Clear glass case walls & clear top lid
      for(const sv of [-1,1])f.mesh(cube,domeM,0,.96,sv*.262,.62,.35,.012)
      for(const su of [-1,1])f.mesh(cube,domeM,su*.32,.96,0,.012,.35,.5)
      f.mesh(cube,domeM,0,1.142,0,.62,.012,.5)
      // Framed N21 collectible key-art plaque & #158 slip-cover disc on the east wall behind the case
      {
        const x=-28.225,z=19.78
        put('box',x+.022,1.42,z,.024,.52,.76,'#111820')
        const art=new T.Mesh(new T.PlaneGeometry(.72,.48),imgMat(blackLagoonUrl,T.DoubleSide))
        art.position.copy(V(x,1.42,z));art.rotation.y=-PI/2;G.add(art)
        const y=2.28
        put('post',x+.035,y,z,.57,.05,.57,'#0b0e13',0,0,PI/2)
        const lid=new T.Mesh(new T.CircleGeometry(.54,56),plateMat('tinlid',1024,1024,tinLid))
        lid.position.copy(V(x,y,z));lid.rotation.y=-PI/2;G.add(lid)
        const rim=new T.Mesh(new T.TorusGeometry(.56,.024,8,56),chromeM);rim.position.copy(V(x-.005,y,z));rim.rotation.y=-PI/2;G.add(rim)
      }
    }

    // ====================================================================================================
    // #160 BLUE BASIN pocket tide puzzle: keep the pack, minor refinement. A hero box on a plinth on the east side of Agate Lagoon
    // (S7), by the S7/I island that holds its stock. Plan: x -27.53..-26.6, z 47.95..49.65, back to the east wall.
    // Refinements: N55 blue-basin-backplate art under the physical 3D stepped walls & orange token, clear cover, tide gauge.
    // ====================================================================================================
    {
      const f=frame(-27.05,0,48.8,PI)           // front faces west; u runs south
      const NAVY='#1d3a6b',CREAM='#e8dfc8',ORANGE='#e8622c',WATER='#1aa8e0'
      f.box(0,.28,0,1.7,.56,.95,'#16315a')
      f.box(0,.575,0,1.74,.04,.99,'#e7dfcb')
      f.box(0,1.62,-.43,1.7,2.1,.06,'#10264a')                                        // backboard, h .57..2.67
      f.plate('bbhead',1700,430,basinHead,0,2.2,-.395,1.55,.39)
      // the box: opening 1.22 x .58 centred at h 1.26; the bottom panel carries the printed lettering and tilt icon
      const BV=-.33
      f.box(0,.7775,BV,1.5,.385,.1,NAVY);f.plate('bbfront',1500,385,basinFront,0,.7775,BV+.052,1.5,.385)   // box front, h .585..1.585
      f.box(0,1.5675,BV,1.5,.035,.1,NAVY)
      f.box(-.68,1.26,BV,.14,.58,.1,NAVY);f.box(.68,1.26,BV,.14,.58,.1,NAVY)
      f.box(0,1.26,BV-.04,1.22,.58,.02,'#060b16')                                     // the dark cut-out behind the window
      // cream stadium frame, water floor, and N55 caustic backplate mapped cleanly inside the stadium cavity under the 3D channels/token
      const FV=BV+.012
      f.box(0,1.26,FV,.62,.5,.03,CREAM);for(const s of [-1,1])f.disc(s*.31,1.26,FV,.25,.03,CREAM)
      f.box(0,1.26,FV+.014,.62,.4,.02,WATER);for(const s of [-1,1])f.disc(s*.31,1.26,FV+.014,.2,.02,WATER)
      {
        const st=new T.Shape()
        st.absarc(.31,0,.198,-PI/2,PI/2,false)
        st.absarc(-.31,0,.198,PI/2,PI*1.5,false)
        st.closePath()
        const sg=new T.ShapeGeometry(st,24)
        const pos=sg.attributes.position, uv=sg.attributes.uv
        for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+.508)/1.016,(pos.getY(i)+.198)/.396)
        uv.needsUpdate=true
        f.mesh(sg,imgMat(blueBasinBackUrl,T.DoubleSide),0,1.26,FV+.026,1,1,1)
      }
      // stepped walls: [u, hangs from top or stands on the bottom, length, step side]
      for(const [u,from,len,side] of [[-.2,'top',.2,1],[.02,'bot',.22,-1],[.22,'top',.2,1],[.24,'bot',.12,-1],[-.4,'bot',.14,1]]){
        const hTop=1.26+.2,hBot=1.26-.2,top=from==='top'
        f.box(u,top?hTop-len/2:hBot+len/2,FV+.04,.034,len,.06,CREAM)
        const end=top?hTop-len:hBot+len
        for(let k=0;k<3;k++)f.box(u+side*(k+1)*.026,end+(top?1:-1)*(k*.03+.015),FV+.04,.022,.03,.06,CREAM)
      }
      // left ramp (pale, ridged) and the right goal pocket with its white diamond
      f.box(-.46,1.26,FV+.016,.2,.38,.02,'#d5dcd8');for(let k=0;k<4;k++)f.box(-.54+k*.05,1.26,FV+.03,.012,.36,.012,CREAM)
      f.box(.46,1.26,FV+.016,.2,.38,.02,'#dfe3df');f.box(.47,1.26,FV+.03,.07,.07,.012,'#f7f4ea',PI/4);f.box(.47,1.26,FV+.036,.04,.04,.01,'#97a4a8',PI/4)
      // orange corner tiles outside the frame, and the token in the water (stronger than in the print)
      for(const h of [1.26+.23,1.26-.23])f.box(-.57,h,FV+.03,.07,.07,.025,ORANGE,PI/4)
      f.box(-.04,1.31,FV+.05,.075,.075,.03,'#f5f1e4',PI/4);f.box(-.04,1.31,FV+.062,.055,.055,.03,ORANGE,PI/4)
      // tide gauge: tick marks along the top of the frame, longer every fifth
      for(let k=-8;k<=8;k++)f.box(k*.06,1.26+.262,FV+.02,.006,k%5?.016:.03,.008,'#1d3a6b')
      f.mesh(cube,coverM,0,1.26,FV+.07,1.2,.58,.006)                                   // clear cover
      for(const s of [-1,1])f.box(s*.7,.62,.05,.06,.1,.5,'#16315a')                  // easel feet
    }

    // ====================================================================================================
    // #169-170 FOAM BLASTER. A toy foam blaster in the Goo Sluice exit pocket on the east wall. The visual reference is the rising foam
    // from #169: a thin stream that puffs and swells up a steel channel. Only the F badge is cropped from #170 (redrawn; the wordmark,
    // the sprayer scene, the web page and the person are set aside). Plan: plinth x -28.98..-28.18, z 38.75..39.55; foam to y 2.15.
    // ====================================================================================================
    {
      const f=frame(-28.58,0,39.15,PI)          // front faces west
      const STEEL='#8d98a4',OR='#ff6a1a',FOAM='#f6e7a0',FOAM2='#fff3c0'
      f.box(0,.25,0,.8,.5,.8,'#2a323c');f.box(0,.52,0,.84,.04,.84,'#8e99a5')
      f.box(0,.3,.402,.7,.06,.01,OR)
      ctx.sign('FOAM BLASTER',-28.99,.2,39.15,.62,.16,'#10151c',-PI/2,'#ff9a50')
      // the gun lies along the front-back axis with its nozzle turned up under the channel
      f.box(0,.72,.02,.24,.26,.5,STEEL);f.box(0,.86,.02,.12,.03,.46,OR)
      f.part('box',0,.58,.17,.1,.26,.1,OR,0,.35)
      f.box(0,.77,.3,.12,.12,.12,'#3b4652')
      f.col(0,.8,-.22,.055,.17,'#3b4652')
      f.box(0,.97,-.22,.2,.07,.2,OR);put('seed',...f.at(0,1.01,-.22),.04,.015,.04,'#ffb060',0,0,0,true)
      f.tube([[0,.72,.28],[.18,.68,.4],[.32,.56,.36],[.34,.53,.2]],.025,'#1c232b')   // feed hose
      // the channel: steel back plate, two rails with lips, a top cap
      f.box(0,1.58,-.36,.5,1.24,.03,'#7f8a96')
      for(const s of [-1,1]){f.box(s*.24,1.58,-.22,.045,1.24,.3,'#98a3ae');f.box(s*.215,1.58,-.07,.05,1.24,.025,'#aab4bf')}
      f.box(0,2.2,-.22,.56,.04,.34,'#98a3ae');f.box(0,2.235,-.22,.4,.03,.2,OR)
      // the foam: a thin stream from the nozzle, then lumps that swell and fold as they rise
      const fr=rng(169)
      for(let k=0;k<7;k++)f.ball(0,1.02+k*.045,-.22,.014+.002*k,.03,.014+.002*k,FOAM)
      for(let k=0;k<34;k++){
        const t=k/33,h=1.3+t*.76,r=.03+.155*Math.pow(t,.7),u=.05*sin(k*1.9)*t
        f.ball(u,h,-.22+.01*sin(k),r,r*.9,r*.75,k%3?FOAM:FOAM2)
        if(k%2)f.ball(u+(fr()-.5)*.2*t,h+(fr()-.5)*.1,-.22+(fr()-.5)*.06,r*.62,r*.58,r*.5,FOAM2)
      }
      for(let i=0;i<16;i++){const a=fr()*PI*2,d=.12+.28*fr(),r=.025+.03*fr();f.ball(cos(a)*d*.9,.54+r,sin(a)*d*.9,r,r,r,i%2?FOAM:FOAM2)}   // spilled beads
      // the badge on the east wall, above the column
      const bd=new T.Mesh(new T.PlaneGeometry(.66,.78),plateMat('fbadge',512,600,fBadge));bd.position.copy(V(-28.19,2.78,39.15));bd.rotation.y=-PI/2;G.add(bd)
    }

    // ====================================================================================================
    // #171-174 GUNKWORKS. Keep the little gunk creature (#171), redesign its packaging, refine the logo (#173); #172 retired, #174 is a
    // reference only. New pack: a purple lab crate with a bubble window (N56 porthole art inside metallic bezel), a hazard-stripe band,
    // a carry handle and the refined logo. The creature stands beside it at 1.3 scale, piped to a lime beaker. West outfall room:
    // bench x -36.5..-35.0, z 36.85..39.35, the front faces west (towards Mondomold, 1.24 m aisle); two-faced logo header on back.
    // ====================================================================================================
    {
      const f=frame(-34.5,0,38.45,PI)           // front faces west; u runs south. Stands 2.3 m from Mondomold: people walk in past the sluice and read both fronts
      const LIME='#8cf01f',PURP='#3b1d6e'
      f.box(0,.38,0,2.5,.76,1.4,'#2f1a55');f.box(0,.78,0,2.54,.04,1.44,'#5b3596')
      f.box(0,.7,.722,2.5,.05,.02,'#9bff2a',0,true)
      f.box(0,1.76,-.74,2.5,2.0,.06,'#1c0f33')                                       // back panel, h .76..2.76
      f.plate('gunkhead',1600,660,gunkHead,0,2.14,-.705,2.1,.87)
      f.plate('gunkhead',1600,660,gunkHead,0,2.14,-.775,2.1,.87,true)
      f.tube([[-1.2,2.7,-.7],[-.4,2.74,-.7],[.4,2.74,-.7],[1.2,2.7,-.7]],.045,'#ff7a1a')
      for(const s of [-1,1]){f.disc(s*1.12,2.3,-.7,.11,.03,'#d8d2b0');f.disc(s*1.12,2.3,-.68,.12,.02,'#6b7480')}
      // the crate: purple body, steel studs, hazard band, N56 circular porthole window, logo band, handle
      const CV=0,CU=-.45
      f.box(CU,1.21,CV,1.0,.86,.6,PURP);f.box(CU,1.67,CV,1.04,.06,.64,'#2a1450')
      for(const su of [-1,1])for(const sh of [.82,1.6])f.box(CU+su*.5,sh,CV+.3,.07,.07,.07,'#9aa5b0')
      for(let k=0;k<14;k++)f.box(CU-.455+k*.07,.86,CV+.303,.035,.07,.01,k%2?'#ff7a1a':'#150a22')
      f.plate('gunkword',1600,440,gunkWord,CU,1.5,CV+.304,.94,.26)
      f.plate('gunkstrip',1000,150,gunkStrip,CU,.96,CV+.304,.7,.1)
      f.disc(CU,1.14,CV+.304,.225,.012,'#150a22')
      // N56 sleepy-alien porthole vignette recessed inside the physical metallic bezel & clear bubble glass dome
      f.mesh(new T.CircleGeometry(.202,48),imgMat(gunkPortholeUrl,T.DoubleSide),CU,1.14,CV+.315,1,1,1)
      f.mesh(dome,domeM,CU,1.14,CV+.316,.208,.208,.14,qx(PI/2))
      f.mesh(torusG,lidM,CU,1.14,CV+.317,.216,.216,.216)
      for(let k=0;k<8;k++){
        const a=k*PI/4
        f.ball(CU+cos(a)*.216,1.14+sin(a)*.216,CV+.326,.012,.012,.01,'#c8d2dc')       // metallic porthole bezel bolts
      }
      f.tube([[CU-.45,1.71,0],[CU-.38,1.84,0],[CU-.2,1.9,0],[CU-.02,1.84,0],[CU+.05,1.71,0]],.034,'#ff7a1a')
      for(const [du,len] of [[-.47,.1],[.46,.13]])f.ball(CU+du,1.62-len*.7,CV+.31,.03,len,.025,LIME)
      // the gunk creature (#171 kept): an alien blob, olive and mottled with a pink belly, teal crown plates, sleepy eyes, tongue out
      const creature=(u,h0,v,s)=>{
        const B=(du,dh,dv,w,hh,d,c,lit=false)=>f.ball(u+du*s,h0+dh*s,v+dv*s,w*s,hh*s,d*s,c,lit)
        B(0,.24,0,.3,.24,.27,'#c7ad45');B(0,.19,.12,.25,.19,.17,'#ee8c93')
        for(const [du,dv,r] of [[-.1,0,.09],[.1,.02,.09],[0,.07,.08],[0,-.08,.09],[-.17,-.04,.065],[.17,-.03,.065]])B(du,.45,dv,r,r*.5,r,'#57c8a8')
        B(-.29,.3,0,.07,.07,.07,'#57c8a8');B(.29,.3,0,.07,.07,.07,'#57c8a8')
        for(const sd of [-1,1]){
          B(sd*.15,.2,.2,.095,.085,.08,'#f2959d')
          B(sd*.1,.33,.225,.052,.052,.03,'#e9efc0');B(sd*.1,.332,.248,.012,.04,.01,'#2a1830')
          B(sd*.1,.362,.232,.06,.03,.04,'#a08e32')
          B(sd*.15,.04,.12,.065,.04,.07,'#e98a90');B(sd*.15,.04,-.1,.065,.04,.07,'#e98a90')
        }
        for(let k=-3;k<=3;k++)B(k*.03,.14+.016*(k*k/9),.3,.019,.014,.012,'#5a1c34')
        B(.03,.11,.31,.032,.012,.05,'#ff6f9a');B(.03,.108,.36,.026,.014,.026,'#ff6f9a')
        for(const [du,dh,dv] of [[-.2,.3,.1],[.18,.32,.08],[-.1,.38,-.1],[.1,.15,-.2],[-.22,.18,-.1],[.2,.2,-.12],[0,.36,.12],[-.05,.1,-.25]])B(du,dh,dv,.028,.016,.028,'#9c8a30')
        B(.29,.22,0,.045,.04,.04,'#8d98a4')                                              // side port
      }
      creature(.5,.8,0,1.3)
      // piped to a lime beaker with a purple spatula
      f.tube([[.9,1.08,0],[1.0,1.12,0],[1.06,1.1,0],[1.06,1.0,0]],.03,'#cfe8e8')
      f.col(1.06,.8,0,.13,.22,'#7ed321');f.ball(1.06,1.0,0,.115,.03,.115,'#b6ff3a')
      f.part('box',1.12,1.1,.04,.03,.3,.012,'#9a6bd8',0,.3)
      f.box(-1.12,.805,.35,.26,.02,.38,'#201030');f.box(-1.12,.818,.35,.2,.004,.06,LIME)    // the lab guide
      for(const [u,h,r] of [[.2,.82,.04],[.75,.815,.05],[-1.0,.81,.035]])f.ball(u,h,.5,r,r*.3,r,LIME)  // gunk puddles on the bench
    }
  }
}

// Gloxnor shares the theatre tank and its pipework. Bake colour by facet so the underside
// of the hand stays legible against the dark vault, even without local lights.
function gloxnor(group){
  const pos=[],rgb=[]
  const plum=0x8a2fae, bruise=0x61207f, shadow=0x35104c, lime=0xa8ff20, acid=0x75d70e, gold=0xffb541
  const lav=0xbd62d8, deep=0x1c0628, ivory=0xfff0aa, limeHi=0xf3ff8e, emDeep=0x329e1c
  // Sections run down, toward the viewer, or across the room. The last
  // two dimensions are radii in the section plane.
  function shell(rows,axis='y',n=8){
    let prev
    for(const [x,y,z,w,d,c] of rows){
      const ring=Array.from({length:n},(_,j)=>{
        const a=2*PI*(j+.5)/n,u=w*cos(a),v=d*sin(a)
        return axis==='y'?[x+u,y,z+v]:axis==='z'?[x+u,y+v,z]:[x,y+u,z+v]
      })
      if(prev) for(let j=0;j<n;j++){
        const k=(j+1)%n,a=2*PI*k/n
        const brightness=.69+.23*(axis==='z'?sin(a):-sin(a))-.12*cos(a)
        const col=new T.Color(c).multiplyScalar(brightness)
        for(const p of [prev[j],prev[k],ring[k],ring[k],ring[j],prev[j]]){
          pos.push(p[0]-34,p[1],-18-p[2]);rgb.push(col.r,col.g,col.b)
        }
      }
      prev=ring
    }
  }
  const part=(shape,x,y,z,w,h,d,c,roll=0,lit=false)=>ctx.put(shape,...L(x,y,z),w,h,d,c,0,0,roll,lit)
  const lump=(...args)=>part('round',...args)
  // Translucent-look lime drip bead with a bright specular catchlight pip at the teardrop crown.
  const beadPip=(x,y,z,r)=>{
    part('seed',x,y,z,r*.88,r*1.28,r*.88,0xdcff30,0,true)
    part('seed',x-.02,y+r*.32,z-r*.72,r*.34,r*.44,r*.24,0xfcffc6,0,true)
  }
  function leak(x,y,z,h,r){
    const end=y-h
    shell([[x,y,z,r*1.8,r],[x,y-h*.19,z,r*.64,r*.55,lime],
      [x,end+r*1.4,z,r*.33,r*.32,acid],[x,end+r*.65,z,r*.7,r*.68,lime],
      [x,end+r*.23,z,r*.53,r*.51,lime],[x,end,z,0,0,acid]],'y',7)
    // Specular translucent-lime catchlight on the terminal hanging bead
    part('seed',x-.018,end+r*.62,z-r*.62,r*.28,r*.42,r*.20,0xfbffbe,0,true)
  }
  // Broken laminated slag. Distort the shared stone template before computing
  // facet normals, then bake a cool skylight and a green bounce from the vat.
  const stone=new T.IcosahedronGeometry(1,1).attributes.position
  const yaw=.47, co=cos(yaw), si=sin(yaw)
  const skull=(u,y,d)=>[-3.37+co*u+si*d,y,6.56+si*u-co*d]
  function crust(center,w,h,d,c,roll=0,face=false,rough=.08){
    const [x,y,z]=center, corners=[], colour=new T.Color(c)
    for(let j=0;j<stone.count;j++){
      const a=stone.getX(j), b=stone.getY(j), e=stone.getZ(j)
      const r=1+rough*sin(7*a+11*b+4*e+x*24+y)
      const u=(w*a*cos(roll)-h*b*sin(roll))*r,v=(w*a*sin(roll)+h*b*cos(roll))*r
      corners.push(new T.Vector3(x+(face?co*u-si*d*e*r:u),y+v,z+(face?si*u+co*d*e*r:d*e*r)))
      if(corners.length!==3)continue
      const n=T.Triangle.getNormal(...corners,new T.Vector3())
      const sky=Math.max(0,n.y*.78-n.z*.54-n.x*.3)
      const lip=Math.max(0,n.x*.72+n.y*.55+n.z*.42)**5
      const bounce=Math.max(0,-n.y)**3
      for(const p of corners){
        const k=.32+sky*.78+.14*(p.y-y)/h
        pos.push(p.x-34,p.y,-18-p.z)
        rgb.push(colour.r*k+.16*lip,colour.g*k+.035*lip+.035*bounce,colour.b*k+.22*lip+.008*bounce)
      }
      corners.length=0
    }
  }
  const carve=(u,y,d,w,h,l,c,a=0,r)=>crust(skull(u,y,d),w,h,l,c,a,true,r)
  crust([-4.13,2.83,8.14],1.76,1.79,1.98,bruise)
  crust([-3.88,3.74,7.96],1.47,1.32,1.59,plum)
  // Mountain of shoulders broken by seams of trapped slime.
  for(let i=0;i<7;i++){
    const a=(i-3)*.41
    crust([-3.87+1.42*sin(a),3.56+1.07*cos(a),7.35+.15*sin(7*a)],.53,.49,.83,i%2?plum:bruise,-a)
  }
  // The raised elbow loads onto the shoulder. Keep the underside above
  // 3.4 m inside the aisle and recess the fingertips to show the wrist.
  shell([[-3.55,3.42,8.16,1.11,1.28],[-2.76,3.97,8.12,1.24,1.32,bruise],
    [-2.14,4.51,8.04,1.01,1.26,plum],[-1.41,4.56,7.72,.85,1.08,bruise],
    [-.75,4.67,7.04,.77,1.04,plum],[.18,4.81,6.46,.62,.74,bruise]],'x')
  crust([-1.93,4.63,7.86],.92,.91,1.22,plum)
  crust([-.94,4.73,7.16],.83,.78,1.01,plum)
  crust([.06,4.64,6.4],1.31,.67,1.06,bruise,-.08)
  for(let i=0;i<4;i++){
    const x=-.99+.75*i,z=5.11+.19*i+.14*cos(i*2),y=4.04+.16*sin(i*2.4),root=x*.72
    shell([[root,4.64,6.62,.38,.44],[root,4.67,6.11,.43,.46,bruise],
      [x,4.56,z+.33,.39,.44,plum],[x,4.37,z,.33,.42,shadow],
      [x,y+.12,z-.12,.28,.27,bruise],[x,y,z-.14,.18,.14,deep]],'z')
    crust([x,4.52,z+.16],.39,.43,.44,plum,-.16)
    crust([x,y+.17,z-.11],.32,.32,.34,bruise)
    const tip=Math.max(3.36,y-.7)
    crust([x,y+.4,z-.12],.4,.37,.42,i%2?plum:bruise,0,false,.05)
    shell([[x,y+.14,z-.36,.17,.14,0xc4621c],[x,y+.02,z-.52,.255,.22,0xffa62c],
      [x-.02,(y+tip)/2-.1,z-.55,.15,.14,0xffbc48],[x-.05,tip,z-.5,0,0,0xffe08a]],'y',5)
    if(i===3)continue
    // A taut slime string sags from fang to fang, in front of the webbed palm.
    shell(Array.from({length:7},(_,j)=>{const t=j/6,bow=Math.sin(PI*t),r=.12-.075*bow
      return [x+.75*t,y+.1-.36*bow,z-.5+.15*t,r,r*.6,j%3?lime:acid]}),'x',6)
    leak(x+.3,y-.24,z-.44,.3+.12*(i%2),.085)
    // The scalloped lower web thins into a liquid pendant.
    const web=[]
    for(let j=0;j<=10;j++){
      const t=j/10,bow=Math.sin(PI*t)
      web.push([x+.75*t,4.43-.29*bow,z+.12+.15*t,.3-.15*bow,.2-.08*bow,j<3?acid:lime])
    }
    shell(web,'x',7)
    leak(x+.375,4.2,z+.05,[.78,.95,.6][i],.19)
    leak(x+.13,4.3,z-.14,[.3,.42,.24][i],.1)
  }
  crust([-1.07,4.28,6.34],.54,.43,.56,plum,.36)
  shell([[-1.08,4.45,6.3,.36,.39],[-1.43,4.14,6.01,.34,.34,bruise],
    [-1.56,3.86,5.9,.23,.24,shadow],[-1.54,3.62,5.94,.14,.13,deep],[-1.39,3.51,6.04,0,0,shadow]])
  leak(-1.23,4.23,5.89,.70,.084)

  // Tilt the entire skull toward the arriving cart, including its bite.
  carve(0,3.68,.08,1.15,1.2,1.11,bruise)
  carve(0,4.12,.5,.87,.86,.77,plum)
  carve(0,2.91,1.01,.73,.37,.34,deep)
  carve(0,2.66,1.04,.75,.32,.41,bruise)
  carve(0,3.19,1.06,.63,.25,.37,plum)
  for(const s of [-1,1]){
    carve(.75*s,3.27,.63,.37,.73,.43,bruise,-s*.23)
    carve(.68*s,3.43,.96,.42,.21,.36,plum,s*.51)
    carve(.417*s,3.62,1.07,.42,.29,.29,deep,s*.39)
    lump(...skull(s*.391,3.616,1.34),.255,.142,.09,0xff6a00,s*.4,true)
    lump(...skull(s*.369,3.617,1.406),.112,.076,.052,0xffd23a,s*.4,true)
    carve(.455*s,3.89,1.107,.54,.22,.36,plum,s*.43)
    carve(.33*s,4.27,.98,.39,.59,.34,plum,-s*.34)
    for(let j=0;j<3;j++){
      carve((.58+.2*j)*s,4.46-.26*j,.55,.31,.45,.44,j%2?bruise:plum,s*.49,.14)
      carve((.33+.176*j)*s,2.61+.035*j,1.08-.07*j,.23,.26,.24,plum,-s*.26)
    }
    // Two irregular rows of blunt ochre incisors with worn edges.
    for(let j=0;j<4;j++){
      const u=s*(.083+j*.159),bite=2.949-.26*u*u+.021*sin(21*u)
      for(const side of [-1,1]){
        const x=u+(side<0?.021:0),z=1.45-.59*x*x+(side<0?-.03:0)
        shell([[...skull(x,bite+.205*side,z-.107),.077,.067],
          [...skull(x,bite+.145*side,z-.029),.086,.093,0xb58338],
          [...skull(x,bite+.043*side,z),.083,.088,side>0?0xffda68:0xe8b94b],
          [...skull(x,bite+.012*side,z),.058,.064,ivory],
          [...skull(x,bite+.006*side,z),0,0,0xe0ae4b]],'y',7)
      }
    }
  }
  carve(0,3.52,1.18,.205,.34,.218,bruise)
  carve(0,3.37,1.36,.279,.154,.183,plum)
  for(const s of [-1,1])carve(.103*s,3.354,1.52,.057,.073,.035,deep,s*.44)
  // Pointed ears break the skull into a clear cat-fiend silhouette.
  for(const s of [-1,1]) shell([[...skull(.82*s,4.35,.5),.34,.24,bruise],[...skull(1.12*s,4.78,.55),.24,.17,plum],
    [...skull(1.42*s,5.3,.6),0,0,lav]],'y',5)
  // Scalp seam divides around the sockets. Jaw drool rejoins the reservoir.
  for(const s of [-1,1]){
    shell([[...skull(0,4.95,.38),.23,.16],[...skull(.46*s,4.91,.83),.21,.19,lime],
      [...skull(.82*s,4.54,1),.14,.13,acid],[...skull(.97*s,4.22,.93),.12,.12,emDeep],
      [...skull(.95*s,3.92,.97),.088,.105,lime]],'y')
    leak(...skull(.95*s,3.99,.97),s<0?1.18:.71,.089)
  }
  for(const [u,y,d,h,r] of [[-.6,4.55,1.12,.66,.13],[-.24,4.62,1.2,.34,.11],[.36,4.66,1.18,.5,.12],[.72,4.28,1.2,.3,.1]]){
    shell([[...skull(u*.55,4.98,.55),.2,.12],[...skull(u*.9,4.83,.98),.17,.12,lime],[...skull(u,y,d),.13,.1,acid]],'y',7)
    leak(...skull(u,y+.04,d+.03),h,r)
  }
  shell([[-.55,5.42,6.95,.2,.16],[-.7,5.3,6.25,.34,.14,lime],[-.82,4.95,5.82,.26,.1,acid]],'z',7)
  leak(-.82,5.02,5.8,.95,.14);leak(-1.5,5.25,6.1,1.1,.15);leak(.45,4.9,5.75,.6,.11)
  shell([[-3.33,5.11,7.12,.21,.17],[-3.25,5.02,6.19,.29,.16,lime],
    [-2.93,4.68,5.45,.18,.15,acid],[-2.78,4.23,5.27,.08,.086,lime]],'z')
  leak(-2.78,4.3,5.27,.46,.067)
  shell([[-3.15,2.63,5.1,.08,.08],[-2.81,2.57,5.19,.102,.155,lime],
    [-2.45,2.59,5.39,.11,.12,acid]],'x')
  leak(-2.782,2.637,5.11,1.24,.17)
  leak(-3.25,2.72,4.5,.8,.14);leak(-3.95,2.82,4.6,.62,.12)
  leak(-2.479,2.632,5.342,.754,.13)
  // Weight on the rail, with the flood splitting over individual knuckles (flush bevels stay strictly below grin sightline).
  shell([[-4.61,3.34,7.04,.841,.853],[-4.34,2.77,6.36,.809,.707,plum],
    [-3.92,2.169,5.57,.844,.602,bruise],[-3.541,2.031,4.93,.756,.473,plum],
    [-3.48,1.89,4.72,.67,.351,shadow]],'z')
  for(let i=0;i<4;i++){
    const x=-3.926+.362*i
    shell([[x,2.41,4.99,.14,.19],[x+.03,2.26,4.78,.25,.36,plum],
      [x+.09,2.01,4.61,.236,.302,bruise],[x+.12,1.61,4.56,.19,.21,shadow]])
    // Flush blue dorsal knuckle bevel + dark inter-finger shadow crevice for clean 4-knuckle read
    shell([[x+.01,2.39,4.88,.11,.08],[x+.04,2.24,4.66,.13,.09,lav],[x+.08,1.98,4.50,.10,.07,plum]],'z',5)
    if(i<3) shell([[x+.19,2.24,4.76,.042,.12],[x+.23,1.98,4.58,.040,.11,deep],[x+.26,1.66,4.54,.034,.08,deep]],'y',4)
    shell([[x-.924,3.75,6.92,.165,.12],[x-.93,3.422,6.47,.191,.085,lime],
      [x-.425,2.627,5.54,.106,.088,acid],[x-.114,2.51,4.94,.166,.059,lime],
      [x-.074,2.21,4.49,.075,.085,acid],[x-.032,1.65,4.44,.054,.052,lime]],'z',6)
    part('seed',x-.07,2.18,4.40,.028,.075,.022,0xf6ff9e,0,true)
  }
  // Flat lime curtain that thins into a bead; width runs across the aisle, thickness along it.
  const sheet=(x,y,z,w,len,th=.07,ax=0)=>{
    const end=y-len
    shell([[x,y,z,w,th*.55,lime],[x,y-len*.35,z,w*.9,th,acid],[x+ax*.5,y-len*.72,z,w*.72,th*1.2,lime],
      [x+ax,end+.13,z,w*.46,th*1.5,acid],[x+ax,end,z,0,0,lime]],'y',8)
    beadPip(x+ax-w*.35,end+.1,z-th,.038);beadPip(x+ax+w*.4,end+.18,z-th,.032)
  }
  // Residue settles only on the tank skin, the pan and the rim ledge, never on the dry lane.
  const splat=(x,z,r,y=1.345)=>{lump(x,y,z,r,.022,r*.78,0x9dec16,0,true);lump(x+r*.2,y+.012,z-r*.1,r*.5,.02,r*.38,0xd4ff3c,0,true)}
  // Upper arm: the forearm runs back along the west wall over the tubs to a knobbed elbow.
  shell([[-4.95,3.0,10.75,.5,.55,bruise],[-4.92,3.2,9.7,.68,.72,plum],[-4.82,3.34,8.7,.8,.84,bruise],
    [-4.62,3.36,7.95,.92,.92,plum]],'z',8)
  shell([[-4.93,3.63,10.6,.13,.1,lav],[-4.9,3.9,9.7,.2,.14,lav],[-4.78,4.08,8.7,.22,.15,lav],[-4.6,4.14,8.0,.2,.14,plum]],'z',5)
  lump(-4.98,3.0,10.9,.58,.54,.54,0x55206e)
  for(let i=0;i<4;i++){
    const z=8.3+i*.78
    part('stone',-4.9+.03*i,3.72+.08*(i%2)+.1*i*.4-.02*i,z,.14,.36,.14,i%2?0x74309a:lav)
  }
  // Slime ropes and sheets sliding off the arm onto the tank
  sheet(-4.4,2.6,9.75,.2,1.15,.08)
  sheet(-5.1,2.55,10.1,.16,1.0,.07)
  leak(-4.75,2.56,8.4,.95,.09)
  splat(-4.4,9.75,.38);splat(-5.1,10.1,.3);splat(-4.75,8.4,.3)
  // The rail hand digs claws into the goo, each finger its own hook
  for(let i=0;i<4;i++){
    const x=-3.926+.362*i+.1
    shell([[x,1.78,4.55,.14,.19,0xc4621c],[x+.01,1.6,4.44,.19,.2,0xffa62c],[x+.01,1.32,4.3,.11,.12,0xffbc48],[x,1.06,4.24,0,0,0xffe08a]],'y',5)
  }
  for(const x of [-3.72,-3.36,-3.0]) sheet(x,2.0,4.4,.15,.62,.06)
  splat(-3.5,4.2,.42);splat(-3.0,4.35,.3)
  // Fold the west falls around the pipe lips, neck them down, then
  // fan them into the foam. Keep the two falls beside Quiver Glop narrow.
  for(const [i,z] of [9.9,11.9,13.6,15,16.15,17.1].entries()){
    const w=i===1||i===2?.158:.32-.023*i
    const flow=[[4.41,-3.04,.94],[4.23,-2.91,1.08],[3.93,-2.79,.93],
      [3.54,-2.73,.74],[2.26,-2.72,.57],[1.62,-2.71,.72],[1.42,-2.7,1.12],[1.33,-2.69,1.74]]
    for(let j=0;j<4;j++){
      const f=(j-1.5)*.51
      shell(flow.map(([y,x,r],k)=>[x+.05*sin(i+j*2+k*.71),y,z+w*f*r,
        w*.47*r,w*.42*r,[emDeep,acid,lime,emDeep][j]]),'y',7)
    }
    leak(-2.79,3.98,z-w*.87,.48+.55*sin(i)**2,.06)
    splat(-2.72,z,w*1.72)
  }
  // Pipes shed wide sheets into the west tank
  sheet(-3.64,2.55,9.2,.3,1.2,.1)
  for(let i=0;i<3;i++) sheet(-3.0,2.85,11.5+i*2.4-.4,.25,1.5,.09)
  splat(-3.64,9.0,.5);for(let i=0;i<3;i++) splat(-3.0,11.1+i*2.4,.42)
  // Bubbling tubs: big glossy bubbles with specular pips
  for(let i=0;i<40;i++){
    const z=2.5+i*.37+.12*sin(i*3.1),x=-2.95-.5*((i*7)%5)-.12*sin(i*1.3),r=.09+.09*sin(i*2.3)**2
    const c=[0xa6f028,0x7fdc1a,0xc8ff3a,0x66c81e][i%4]
    lump(x,1.34+r*.5,z,r,r*.8,r,c,0,true)
    part('seed',x-r*.28,1.34+r*.95,z-r*.55,r*.3,r*.34,r*.2,0xf7ffc0,0,true)
  }
  // Pouring return: pipe mouth with a hand valve and a thicker, brighter stream
  lump(2.54,5.02,5.66,.58,.3,.24,0xa8ff20,0,true)
  sheet(2.54,4.78,4.52,.4,.9,.14)
  part('post',2.54,5.82,7.0,.07,.34,.07,0xffb541)
  part('post',2.54,6.02,7.0,.4,.045,.4,0xd4382a)
  part('post',2.54,6.06,7.0,.09,.06,.09,0xffb541)
  part('box',2.54,6.04,7.0,.7,.04,.06,0xd4382a)
  part('box',2.54,6.04,7.0,.06,.04,.7,0xd4382a)
  splat(2.54,4.2,.52,3.87)
  // Bold flat chevrons painted on the grating, pointing along the walk (replace the old tube ones)
  for(let i=0;i<5;i++) for(const s of [-1,1]){
    const z0=3+i*3.3, dx=-s*.9, dz=1.15, n=Math.hypot(dx,dz), th=Math.atan2(-dx,-dz)
    ctx.put('box',...L(s*.46,.052,z0+.55),.3,.03,n,0xff9a24,0,th,0)
    ctx.put('box',...L(s*.46,.056,z0+.55),.12,.03,n*.92,0xffc45a,0,th,0)
  }
  // Return spout, with a bright multi-tone specular crest and a deep copper catch pan.
  shell([[2.54,4.96,5.72,.38,.23],[2.53,4.92,5.19,.443,.29,acid],
    [2.52,4.69,4.65,.434,.284,lime],[2.51,4.39,4.37,.373,.211,lime],
    [2.5,3.83,4.31,.364,.134,acid]],'z',10)
  // Glossy chartreuse-white outer specular ribbon & deep emerald inner-curve shadow band on the pouring waterfall
  shell([[2.46,5.08,5.68,.11,.05],[2.45,5.05,5.12,.14,.06,limeHi],
    [2.44,4.79,4.54,.13,.06,0xf8ffb6],[2.43,4.42,4.24,.10,.05,limeHi],
    [2.42,3.86,4.19,.09,.04,lime]],'z',5)
  shell([[2.62,4.82,5.68,.12,.06],[2.60,4.75,5.20,.14,.07,emDeep],
    [2.58,4.50,4.72,.13,.06,emDeep],[2.56,3.86,4.42,.11,.05,emDeep]],'z',5)
  shell([[2.54,3.84,4.78,.69,.69],[2.54,3.68,4.78,.71,.71,0xf46a23],
    [2.54,3.49,4.78,.381,.381,0x983221],[2.54,3.49,4.78,0,0,0x76221b]],'y',12)
  // Crisp beveled copper catch-pan lip highlight + glowing pooled lime top meniscus
  shell([[2.54,3.86,4.78,.73,.73],[2.54,3.79,4.78,.75,.75,0xff8b38],[2.54,3.74,4.78,.72,.72,0xc84b1e]],'y',12)
  leak(2.37,3.87,4.103,.448,.079)
  beadPip(2.37,3.62,4.07,.044)
  for(let i=0;i<11;i++){
    const z=4.31+i*1.18
    shell([[-2.69,1.63,z,.062,.24],[-2.46,1.681,z,.073,.196,lime],
      [-2.31,1.52,z,.102,.147,acid],[-2.235,1.35,z,.072,.111,lime]],'x')
    leak(-2.226,1.43,z,.32+.42*sin(i*2.1)**2,.105)
  }
  for(let i=0;i<8;i++){
    const z=2.25+1.94*i
    part('box',-2.176,1.05,z,.139,.92,.147,0x42374c,.251)
    for(let j=0;j<6;j++){
      const r=.087+.099*sin(j*2+i)**2,t=z+.21+j*.296,h=.82+.29*sin(i+j*4)**2
      lump(-2.203,h,t,.082,r,r,j%2?0xb6ec0a:0x8bcd08,0,true)
      lump(-2.137,h+r*.47,t-r*.16,.024,r*.22,r*.29,0xfaff94,0,true)
    }
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  group.add(new T.Mesh(mesh,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
}

// #80. Sections, folds and highlights share vertices. All positions here are
// sluice-local. No transparent shells or lights are needed to see into the gel.
function nightsilk(group){
  const ink=0x09071a,black=0x04030c,plum=0x391a44,slate=0x445075,steel=0x728fba,
    sky=0x95e6ff,white=0xfffaff,amber=0xff9822,gold=0xffcc55,cream=0xfff3ac,
    rust=0x91303b,orange=0xf95f1b,pink=0xff2198,violet=0x9a32ff,indigo=0x3028ae,
    mint=0x45ffe4,teal=0x06767e,lime=0xcaff27,sea=0x163e66
  const pos=[],rgb=[],idx=[],colors=new Map(),tau=2*PI
  function pt([x,y,z],c,k=1){
    if(!colors.has(c))colors.set(c,new T.Color(c))
    const a=colors.get(c)
    rgb.push(k*a.r,k*a.g,k*a.b)
    return pos.push(x-34,y,-18-z)/3-1
  }
  function quad(a,b,c,d,A,B=A,C=B,D=A){
    const i=pt(a,A),j=pt(b,B),k=pt(c,C),l=pt(d,D)
    idx.push(i,j,k,i,k,l)
  }
  
  const join=(a,b,wrap=true)=>{
    for(let i=0;i<a.length-(wrap?0:1);i++){
      const j=(i+1)%a.length
      idx.push(a[i],a[j],b[j],b[j],b[i],a[i])
    }
  }
  function rows(list,fn,wrap=true){
    let last
    list.forEach((row,i)=>{
      const next=fn(row,i)
      if(last)join(last,next,wrap)
      last=next
    })
  }
  const box=(x,y,z,w,h,d,c)=>ctx.put('box',...L(x,y,z),w,h,d,c,0,0,0,true)
  const rod=(a,b,r,c)=>ctx.beam(L(...a),L(...b),r,c,true)
  const ball=(x,y,z,w,h,d,c)=>ctx.put('stone',...L(x,y,z),w,h,d,c,0,0,0,true)
  // Local face of a display. Right is south for a west-facing fitting.
  const front=(x,y,z,a=0)=>(u,h,d=0)=>[x+sin(a)*u-cos(a)*d,y+h,z-cos(a)*u-sin(a)*d]
  function oval(f,w,h,d,c,n=9,b=c){
    const mid=pt(f(0,0,d),c),rim=aroundCircle(n,t=>pt(f(w*cos(t),h*sin(t),d),sin(t)>.1?b:c))
    for(let i=0;i<n;i++)idx.push(mid,rim[i],rim[(i+1)%n])
  }
  function panel(f,w,h,d,r,a,b,c){
    const rect=(w,h,e,A,B)=>[[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]]
      .map(([u,v])=>pt(f(u,v,e),v>0?B:A))
    const edge=rect(w,h,0,ink,slate),rim=rect(w-r*.24,h-r*.24,d,a,b)
    join(edge,rim)
    const face=rect(w-r*.56,h-r*.56,d+.002,c,a)
    join(rim,face)
    for(let i=1;i<7;i++)idx.push(face[0],face[i],face[i+1])
  }
  function star(f,r,c=white){
    const i=pt(f(0,0),c)
    const a=aroundCircle(8,(t,j)=>pt(f(cos(t)*r*(j%2?.21:1),sin(t)*r*(j%2?.21:1.25)),j%2?white:c))
    for(let j=0;j<8;j++)idx.push(i,a[j],a[(j+1)%8])
  }

  // A breaking sheet. Each cross-section joins the long trailing edge to
  // the undercut lip. Three shallow flutes pull the light into the curl.
  const spine=[
    [2.77,.417,9.30,3.19,.416,6.10,.398],
    [2.74,.56,9.04,3.10,.59,6.46,.369],
    [2.68,.69,8.57,2.99,.86,6.84,.325],
    [2.69,.99,8.04,2.94,1.14,6.97,.32],
    [2.73,1.44,7.64,2.98,1.37,6.92,.318],
    [2.81,1.84,7.25,3.03,1.56,6.79,.294],
    [2.94,2.12,6.86,3.12,1.71,6.55,.27],
    [3.10,2.246,6.599,3.19,1.804,6.449,.235],
    [3.223,2.23,6.39,3.22,1.845,6.333,.217],
    [3.344,2.12,6.22,3.26,1.831,6.302,.184],
    [3.402,1.931,6.181,3.265,1.73,6.271,.142],
    [3.386,1.76,6.209,3.287,1.638,6.265,.091],
    [3.35,1.622,6.248,3.321,1.61,6.264,.038]
  ]
  const oil=[indigo,violet,0xf12ec7,0xff5156,amber,lime,0x03edba,0x00eaff,0x1472ff,0x563aff]
  const film=v=>oil[(v+100)%10]
  const stroke=[0,.015,.04,.10,.15,.18,.235,.29,.323,.385,.41,.47,.51,.558,.595,.63,.7,.75,.8,.87,.91,.941,.964,.985,1]
  function fold(i,t,s){
    const [x,y,z,u,h,v,d]=spine[i], bow=4*t*(1-t)
    const f=t+.056*sin(i*1.22+t*5)*bow
    const l=d*Math.sqrt(4*f*(1-f))*(.92+.087*cos(5.9*PI*t+.5*i))*s
    return [x+(u-x)*f-l,y+(h-y)*f+.038*sin(t*6*PI+i*.48)*bow,z+(v-z)*f-l*.27]
  }
  for(const s of [-1,1]){
    rows(spine,(_,i)=>{
      const j=i+(s>0?0:4)
      const palette=[0x271333,0xf687ff,ink,black,0x1f1238,ink,0x14112b,black,
        0x361d69,film(j+5),film(j+2),film(j),0x2b0e53,black,ink,0x151025,black,0x261538,
        0x120923,ink,0x633352,black,0x381120,0xff9724,0x411322]
      if(i===2||i===3||i===8||i===9)palette[9]=0x272275
      if([1,4,5,7,8,10].includes(i))palette[1]=white
      if([2,3,6,7,11].includes(i))palette[5]=i%2?0xffdcfc:0xb5a4ff
      if(i===4||i===5||i===6)palette[19]=i===5?white:pink
      if(i===1||i===2){palette[18]=film(j+4);palette[19]=film(j+7)}
      if(i===7||i===8)palette[14]=i===7?white:violet
      return stroke.map((t,k)=>pt(fold(i,t,s),palette[k]))
    },false)
  }
  // Two loose satin edges peel off the trough and twist into the wave.
  // Join their roots to the skin, leaving a sliver of air behind each fold.
  for(const side of [-1,1]){
    rows(spine.slice(0,10),(_,i)=>{
      const q=i/9, bow=sin(PI*q), t=side<0?.12:.83
      const [x,y,z]=fold(i,t,1)
      const a=side*(q*PI*1.4-.6)
      return [ink,film(i+4),white,film(i+2),indigo,ink].map((c,k)=>{
        const w=(k/5-.5)*.125*bow
        return pt([x-.097*bow+w*sin(a),y+.056*bow+w*cos(a),z+side*.164*bow+w*sin(a)],c)
      })
    },false)
  }
  // Oil trapped in a spiral. The eye follows the bank of the near face.
  const eye=front(2.663,1.713,6.863,.49)
  // Raised lens interfaces the spiral with the fluted body on both sides.
  rows([[.185,-.128,0x211631],[.154,-.023,0x482060],[.142,.001,ink],[.088,.023,black],[.002,.038,ink]],
    ([r,d,c])=>aroundCircle(16,a=>pt(eye(r*cos(a),r*sin(a),d),c)))
  const spiral=t=>.023+t*.108
  rows(Array.from({length:52},(_,i)=>i/51),t=>{
    const a=t*PI*5.4,r=spiral(t)
    return [r,r+.012].map((v,i)=>pt(eye(v*cos(a),v*sin(a),.045-v*v*1.8),i?ink:film(Math.floor(t*19))))
  },false)
  oval(eye,.051,.057,.052,ink,13,teal)
  oval(eye,.032,.037,.055,mint,12,white)
  oval(eye,.013,.022,.057,0x00b7df)
  star(front(...fold(6,.014,1),.7),.075)
  star(front(...fold(3,.18,1),.7),.045)
  star(front(...fold(9,.04,1),.7),.038,cream)

  // Iridescent meridians. Narrow paired lines continue uninterrupted from
  // the root of each drop to the bulb, with a reflected warm horizon below.
  function liquor(x,z,profile,silver=false){
    const hues=silver?[plum,white,sky,slate,black,amber,gold,ink,white,sky,slate,ink]:
      [ink,0x351159,black,0x1c0b3d,violet,ink,black,0x110d22,black,0x804496,ink,black]
    rows(profile,([y,r],i)=>aroundCircle(16,(a,j)=>{
      let c=[ink,amber,black,ink,ink,plum,black,sky,white,ink,violet,black,ink,0xed813e,ink,black][j]
      if(silver&&i>=2)c=hues[(j+Math.floor(i/2))%12]
      if(i===profile.length-2)c=silver||j%3===0?gold:plum
      if(i===profile.length-1)c=white
      return pt([x+r*cos(a),y,z+r*sin(a)],c)
    }))
  }
  function drop(x,y,z,l,r,chrome=false){
    const b=y-l
    liquor(x,z,[[y,r*.87],[y-l*.17,r*.265],[b+1.91*r,r*.19],[b+.98*r,r*.68],
      [b+.33*r,.96*r],[b,r],[b-.57*r,.86*r],[b-.9*r,.44*r],[b-r,.025*r]],chrome)
  }
  drop(3.335,1.69,6.25,.389,.115,true)
  star(front(3.245,1.34,6.184,.65),.063)
  for(const [i,h,r] of [[6,.213,.038],[7,.34,.048],[8,.158,.036],[9,.245,.031]]){
    const [x,y,z]=fold(i,1,1)
    drop(x,y+.036,z,h,r)
  }

  // Oil surface. The outer section vertices stay glued to both steel lips.
  // Leave the original three 0.90 m plates and the casting bench dry.
  const spans=[[2.34,3.845],[4.755,9.445],[10.355,13.145]]
  const swells=[[2.7,2.72,.16],[3.24,3.49,.10],[2.68,5.22,.119],[2.998,5.79,.123],[2.68,6.37,.107],
    [2.608,8.87,.099],[2.97,10.78,.166],[2.66,11.65,.113],[3.06,12.32,.175],[2.62,12.91,.098]]
  function depth(x,z){
    let y=.434
    for(const [a,b,h] of swells)y+=h*Math.exp(-18*(x-a)**2-10*(z-b)**2)
    return y
  }
  const edge=[0,.025,.08,.14,.167,.19,.255,.34,.38,.42,.49,.52,.55,.66,.69,.705,.78,.87,.925,.97,1]
  for(const [start,end] of spans){
    const n=Math.ceil((end-start)*10)
    rows(Array.from({length:n+1},(_,i)=>start+(end-start)*i/n),(z,i)=>{
      const palette=[mint,ink,0x2a1757,black,i%5===2?white:0x8134b7,ink,black,0x110c24,0x251540,
        ink,0x1d1142,film(1+Math.floor(i/4)),0x372561,black,plum,i%7===2?sky:0x554380,black,ink,0x511863,black,violet]
      return edge.map((t,j)=>{
        const x=2.396+1.108*t+Math.sin(t*PI)*(.104*sin(4.7*z+1.65*t)+.056*cos(2.4*z))
        const y=depth(x,z)+.024*sin(12.6*t+z*3)*sin(PI*t)**2
        return pt([x,y,z],palette[j])
      })
    },false)
  }
  // The open throats show a thin dark underflow beneath each steel tread.
  for(const z of [4.3,9.9,13.6])box(2.95,.39,z,1.10,.02,.9,black)
  // Original low waterline beneath the live casting dies at the far end.
  box(2.95,.404,14.60,1.04,.06,1.10,ink)
  function bubble(x,y,z,r,face=0){
    const n=face?20:12
    rows([[0,1],[.4,.93],[.69,.76],[.79,.64],[.91,.437],[.987,.15],[1,0]],([h,w],i)=>aroundCircle(n,(t,j)=>{
      const u=t+.08*i
      let c=[0x7036d9,ink,black,ink,0x140c29,plum,0x2e184e][i]
      if(i===3&&j%6===0)c=violet
      if(i===4&&j%5===0)c=j%2?pink:sky
      if(i===5&&j%4===0)c=white
      if(i===2&&j<n*.35)c=0x883b38
      return pt([x+r*w*cos(u),y+h*r,z+r*w*sin(u)],c)
    }))
    const f=front(x,y,z,.87)
    if(face){
      for(const s of [-1,1]){
        const E=front(...f(s*r*.244,r*.584,r*.774),.87)
        oval(E,.131*r,.144*r,.017,0x34174d)
        oval(E,.08*r,.101*r,.02,mint,8,white)
      }
      if(face>0){
        oval(f,r*.123,r*.169,r*.955,slate)
        oval(f,r*.074,r*.113,r*.97,black)
      }else for(const s of [-1,1])quad(f(0,r*.256,r*.974),f(s*r*.194,r*.363,r*.96),f(s*r*.194,r*.399,r*.955),f(0,r*.31,r*.981),violet,white,plum,ink)
    }
    oval(front(...f(-r*.3,.793*r,.525*r),.895),r*.147,r*.09,.015,white)
  }
  for(const [i,[x,z]] of swells.entries()){
    const r=[.134,.095,.124,.201,.137,.116,.197,.075,.133,.073][i]
    bubble(x,depth(x,z)-.035,z,r,i===3?1:i===6?-1:0)
    bubble(x-.18,depth(x-.18,z+.152)-.018,z+.152,r*.46)
  }
  // Iron returns sit against the existing wall, clear of the Galltank
  // label and the test course. Bright rims pick up the two ceiling lamps.
  for(const z of [3.8,5.38,7.494,8.53,10.45]){
    const f=front(5.832,2.22,z)
    quad(f(-.5,0),f(.5,0),f(.5,1.46),f(-.5,1.46),plum,0x201934,ink,0x292546)
    const path=[[5.716,2.20],[5.716,3.08],[5.576,3.29],[5.39,3.394],[4.91,3.453]]
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[a,b]=path[i]
      rod([x,y,z],[a,b,z],.105,0x48253e)
      rod([x-.062,y-.049,z-.054],[a-.062,b-.049,z-.054],.036,i===2?rust:0x773252)
    }
  }
  for(const z of [5.5,8,10.5,13]){
    const f=(t,d,h)=>[3.86+d*cos(t),h,z+d*sin(t)]
    rows([[3.69,.167,plum],[3.58,.429,orange],[3.546,.454,amber],[3.511,.448,rust],
      [3.481,.359,gold],[3.422,.271,cream],[3.385,.141,white],[3.38,.005,white]],
      ([y,r,c])=>aroundCircle(12,t=>pt(f(t,r,y),c,.86+.14*cos(t))))
    for(let i=0;i<6;i++){
      const t=i*PI/3
      rod(f(t,.365,3.504),f(t,.264,3.381),.014,0x74312c)
      rod(f(t,.264,3.381),f(t+PI/3,.264,3.381),.013,0x74312c)
    }
    // Claret and indigo compression ribs on the original side mains.
    for(const [x,tint] of [[4.43,0x94153d],[5.41,0x2d328a]]){
      const p=(a,r,q)=>[x+r*cos(a),4.68+r*sin(a),z+q]
      const ribs=[[-.445,.46,plum],[-.401,.473,amber],[-.331,.461,orange],[-.313,.412,plum]]
      for(let j=0;j<4;j++)ribs.push([-.243+.14*j,.445,tint],[-.178+.14*j,.403,ink])
      ribs.push([.311,.449,amber],[.34,.477,orange],[.395,.468,rust])
      rows(ribs,([q,r,c])=>aroundCircle(12,a=>pt(p(a,r,q),c,.65-.35*sin(a))))
    }
  }
  // Black pipettes from the existing overhead main, each at a different
  // stage of separation. Impact ripples follow the local swell.
  const jets=[[3.45,2.9,2.6],[3.45,5,3.1],[3.45,8.1,2.3],[3.3,8.8,0],[3.45,11.4,3.4],[3.45,12.6,2.0]]
  for(const [x,z,h] of jets){
    rows([[4.43,.203,rust],[4.178,.202,orange],[4.157,.244,amber],[4.062,.243,0x8d3719],[4.043,.145,gold],
      [4.02,.136,ink]],([y,r,c])=>aroundCircle(12,a=>pt([x+r*cos(a),y,z+r*sin(a)],c,.64+.36*cos(a-4))))
    if(h){
      drop(x,4.04,z,4.04-h,.105)
      const b=h-.55-.15*sin(z)
      liquor(x,z,[[b+.118,.002],[b+.059,.035],[b,.052],[b-.045,.042],[b-.068,.006]])
    }else liquor(x,z,[[4.04,.128],[3.88,.083],[3.124,.046],[1.54,.036],[.67,.049],[.526,.089],[.45,.18]])
    for(let j=0;j<3;j++){
      const r=.054+j*.064
      rows([r,r+.015],(R,k)=>aroundCircle(18,(a,i)=>{
        const u=x+.92*R*cos(a),t=z+1.23*R*sin(a)
        return pt([Math.min(3.5,u),depth(u,t)+.016+.017*(1-k),t],k?ink:i%4===0?white:[violet,sky,pink][j])
      }))
    }
    bubble(3.49,.43,z,.055)
  }
  // Porthole castings on both banks. Small lenses have a bright lower
  // caustic and a chain of bubbles running up the inside of the glass.
  for(const s of [-1,1])for(const [start,end] of spans){
    const count=Math.round((end-start)/.77)
    for(let i=0;i<count;i++){
      const w=(end-start)/count/2,z=start+(2*i+1)*w
      const f=front(2.95+s*.649,.21,z,s>0?PI:0)
      panel(f,w-.012,.18,.023,.056,0x243961,steel,sea)
      const lamp=i%4===2
      panel((u,v,d)=>f(u,v,d+.027),w-.089,.125,.015,.035,ink,sky,lamp?amber:0x00efd1)
      if(lamp){
        oval(f,.158,.103,.048,amber,10,cream)
        for(const u of [-.119,0,.119])box(...f(u,0,.058),.013,.24,.022,ink)
        box(...f(0,0,.059),.014,.018,w*1.71,plum)
      }else{
        for(let k=0;k<7;k++){
          const u=(k-3)*.072,v=-.035+.061*sin(k*4+i),r=.014+.027*sin(i+k)**2
          oval((a,b,d)=>f(a+u,b+v,d),r,r,.05,mint,7,teal)
          oval((a,b,d)=>f(a+u-.25*r,b+v+.56*r,d),.31*r,.25*r,.052,white,5)
        }
        for(const a of [-.17,.02])quad(f(a,-.086,.054),f(a+.026,-.086,.054),f(a+.14,.086,.054),f(a+.107,.086,.054),teal,mint,white,teal)
      }
      for(const a of [-1,1]){
        ball(...f(a*(w-.056),a*.11,.03),.019,.027,.026,amber)
        quad(f(a*.124,.156,.03),f(a*.209,.155,.03),f(a*.169,.137,.03),f(a*.151,.148,.03),gold,orange,rust,rust)
      }
    }
  }
  // Bolt-on hinge leaves, safety arrows and tread diamonds over the
  // original continuous plates. Flush relief never exceeds 18 mm.
  for(const z of [4.3,9.9,13.6]){
    for(const s of [-1,1]){
      box(2.95,.463,z+s*.409,1.79,.013,.06,amber)
      for(const x of [2.34,3.56]){
        rod([x,.451,z+s*.323],[x,.451,z+s*.14],.035,0xcb6330)
        rod([x,.451,z+s*.278],[x,.451,z+s*.228],.037,gold)
      }
      const p=(u,v)=>[2.95+s*u,.466,z+v]
      for(const side of [-1,1])quad(p(.153,.16*side),p(.268,0),p(.384,0),p(.252,.16*side),gold,amber,gold,gold)
      for(let i=0;i<6;i++)for(const v of [-.268,.268]){
        const x=i*.142+.065
        quad(p(x-.042,v),p(x-.009,v-.019),p(x+.042,v),p(x+.009,v+.019),slate,sky,steel,ink)
      }
    }
  }
  // An articulated pressure dial puts the little scout under the tear.
  const scout=front(3.433,.634,6.188,.599)
  for(const [y,w,c] of [[.468,.154,rust],[.546,.136,sea],[.609,.163,slate],[.635,.155,amber]])
    rod([3.433,y-.063,6.188],[3.433,y,6.188],w,c)
  for(const s of [-1,1]){
    ball(...scout(.065*s,.047,.022),.056,.046,.061,violet)
    rod(scout(.062*s,.054),scout(.04*s,.151),.019,gold)
    rod(scout(.062*s,.19),scout(.13*s,.239+.079*s),.018,gold)
    rod(scout(.03*s,.293),scout(.067*s,.355),.014,amber)
    ball(...scout(.067*s,.355),.029,.029,.029,lime)
  }
  ctx.put('round',...L(...scout(0,.212)),.115,.121,.112,gold,0,0,0,true)
  for(const s of [-1,1]){
    oval((u,v,d)=>scout(u+.042*s,v+.25,d),.022,.026,.105,ink)
    ball(...scout(.042*s,.26,.107),.009,.009,.01,white)
  }
  oval((u,v,d)=>scout(u,v+.19,d),.026,.025,.117,plum)
  rod(scout(.126,.276),scout(.19,.445),.032,sky)
  rod(scout(.126,.276),scout(.159,.366),.034,indigo)
  rod(scout(.18,.425),scout(.19,.445),.044,cream)
  rod([3.46,.42,6.462],[3.46,.719,6.462],.053,rust)
  const valve=aroundCircle(10,t=>[3.46+.112*cos(t),.726,6.462+.112*sin(t)])
  valve.forEach((p,i)=>rod(p,valve[(i+1)%10],.015,orange))
  rod(valve[0],valve[5],.018,gold)

  // Low jelly bodies. Apricot kick at the feet, reflected stripe at the
  // shoulder, narrow pools of white on the crown, no transparency passes.
  const gels=[[0xc40769,0xff269f,0xff8ce8],[0x006452,0x00d598,0xa4ffd3],[0xb94712,0xff9814,0xffec83]]
  function explorer(x,y,z,id){
    const k=id%3,[shade,c,lit]=gels[k]
    const f=front(x,y,z,.27+.36*sin(id*1.19))
    const w=[.174,.152,.142][k],h=[.326,.36,.396][k],a=(u,v,d)=>f(u*w,v*h,d*w)
    const bead=(u,v,d,r,m)=>ball(...f(u,v,d),r,r,r,m)
    const bar=(p,q,r,m)=>rod(f(...p),f(...q),r,m)
    const dot=(u,v,d,w,h,c,b=c)=>oval((p,q,r)=>f(u+p,v+q,r),w,h,d,c,9,b)
    rows([[.08,.45,gold],[.17,.828,c],[.42,1,shade],[.63,.981,c],[.827,.78,c],[.96,.454,lit],[1,.01,c]],
      ([v,r,t],i)=>aroundCircle(12,(b,j)=>pt(a(r*cos(b),v,r*sin(b)),i===4&&j===4?white:t,.86+.14*cos(b))))
    for(const s of [-1,1]){
      const u=w*.636*s
      ball(...f(u,.038,.065),.079,.044,.066,c)
      ball(...f(u,.022,.074),.072,.021,.068,lit)
      ball(...f(u,.066,.099),.033,.013,.028,white)
      if(id!==5){
        const top=h+.053+(id%2?s*.012:0)
        bar([s*.057,h-.027,0],[s*.091,top,.007],.018,c)
        bead(.091*s,top,.007,.04,c)
        bead(.091*s-.009,top+.012,.026,.017,lit)
        bead(.091*s-.013,top+.018,.036,.009,white)
      }
      const reach=id%3===0&&s<0?.186:.142,up=.14+.049*sin(id*2+s)
      bar([s*.113,.114,0],[s*reach,up,.08],.029,c)
      bead(reach*s,up,.08,.041,c)
    }
    const eyes=id===5?3:2
    for(let j=0;j<eyes;j++){
      const u=(j-(eyes-1)*.5)*(eyes===3?.073:.126), v=h*.659+u*.086,d=w*(.97-1.6*u*u/w)
      dot(u,v,d,.037,.045,ink,plum)
      dot(u,v,d+.004,.027,.038,black)
      dot(u-.01,v+.017,d+.007,.011,.012,white)
      dot(u+.012,v-.017,d+.007,.007,.007,mint)
    }
    const m=h*.387
    dot(0,m,w+.003,id%2?.048:.039,id%2?.044:.022,plum,ink)
    dot(.004,m-.014,w+.005,.024,.011,pink)
    dot(-.048,h*.866,w*.747,.027,.01,white)
    if(id===3){ // Pathfinder, three-footed, with brass spyglass
      ball(...f(0,.037,.119),.071,.04,.068,c)
      bar([-.061,.221,.124],[-.112,.258,.271],.036,amber)
      bar([-.099,.247,.238],[-.132,.275,.309],.053,rust)
      bar([-.12,.262,.289],[-.132,.275,.311],.057,gold)
      bar([-.132,.275,.311],[-.136,.278,.32],.043,teal)
      bead(-.14,.291,.326,.017,white)
      bead(-.11,.20,.2,.047,pink)
    }else if(id===4){ // Swimming ring and fin
      rows(aroundCircle(15,a=>a).concat(tau),t=>aroundCircle(6,a=>pt(f((.17+.041*cos(a))*cos(t),.121+.045*sin(a),(.17+.041*cos(a))*sin(t)),cos(5*t)>.62?cream:sin(a)>.3?0xff8461:0xff3040)))
      for(const s of [-1,1])quad(f(.09,.067,.089),f(.182,.025,.15),f(.221,.085+.034*s,.17),f(.156,.091,.118),orange,gold,cream,amber)
    }else if(id===5){ // Triple-eyed pilot with a chrome ladle
      for(let i=-2;i<=2;i++)bead(.021*i,h+.037-.009*i*i,.052*i,.044-.004*i*i,i%2?sky:0x0065ec)
      for(const s of [-1,1]){
        bar([-.125,.25+s*.069,.134],[.125,.272+s*.069,.134],.012,gold)
        bar([s*.122,.193,.134],[s*.122,.326,.134],.015,orange)
      }
      bar([.115,.108,.091],[.203,.251,.146],.012,steel)
      dot(.202,.249,.156,.042,.045,white,slate)
      dot(.205,.257,.158,.034,.031,plum,sky)
    }else if(id===0){ // The atlas has two leaves and a dotted trail
      for(const s of [-1,1]){
        quad(f(0,.048,.229),f(.13*s,.082,.184),f(.13*s,.213,.184),f(0,.18,.229),gold,cream,cream,amber)
        for(let j=1;j<5;j++)bead(s*.026*j,.119+.027*sin(j*2+s),.237-.009*j,.011,j===3?pink:teal)
      }
    }else if(id===1){ // Snorkel
      bar([.147,.164,.038],[.164,.387,.097],.02,violet)
      bar([.164,.387,.097],[.114,.41,.11],.02,white)
      for(const s of [-1,1])bar([-.126,.23+s*.058,.153],[.126,.23+s*.058,.153],.014,sky)
    }else if(id===2){ // Track lamp
      dot(.017,.341,.121,.064,.06,rust)
      dot(.017,.341,.125,.05,.049,amber,white)
      bar([-.125,.301,.09],[.125,.315,.09],.017,indigo)
    }else if(id===6){
      for(const s of [-1,1]){
        bead(.15*s,.214,0,.067,slate)
        bead(.16*s,.22,.034,.052,sky)
        bar([s*.157,.219,0],[s*.103,.348,0],.014,indigo)
      }
      bar([-.108,.34,0],[.108,.34,0],.014,steel)
    }else if(id===7){
      for(const s of [-1,1]){
        const f0=(t,r=.064)=>f(.063*s+r*cos(t),.239+r*.88*sin(t),.149)
        for(let i=0;i<9;i++)rod(f0(i*tau/9),f0((i+1)*tau/9),.009,gold)
      }
    }else if(id===8){
      bar([0,.354,0],[0,.375,0],.207,amber)
      bar([0,.376,0],[0,.432,0],.134,orange)
      bar([0,.382,0],[0,.405,0],.143,indigo)
    }else{
      bead(-.124,.138,-.08,.09,violet)
      bar([-.128,.129,0],[-.063,.054,.113],.021,sky)
      for(const s of [-1,1])bead(.066*s,.062,.126,.032,mint)
    }
  }
  // The two formed trays retain their original lower pitches at the south
  // end. The other ten nests sit under a warm valance on the same shelves.
  for(const [b,z] of [5.02,6.59].entries()){
    box(5.683,1.134,z,.17,2.27,1.56,plum)
    box(5.423,.42,z,.76,.84,1.56,rust)
    box(5.38,.006,z,.82,.01,1.6,black)
    for(const [row,y] of [.84,1.49,2.18].entries()){
      box(5.382,y,z,.754,.093,1.56,rust)
      box(5.382,y+.041,z,.74,.011,1.53,0xe36338)
      panel(front(4.999,y,z),.775,.069,.024,.034,0x92304b,orange,orange)
      for(let j=0;j<3;j++){
        const t=z+(1-j)*.471
        box(4.966,y-.016,t,.027,.07,.326,plum)
        box(4.951,y-.01,t,.012,.044,.276,amber)
        box(4.944,y-.009,t,.006,.026,.247,cream)
        if(row===2)continue
        const f=front(5.525,y+.336,t)
        quad(f(-.231,-.27),f(.231,-.27),f(.231,.278),f(-.231,.278),0xba4222,0x702036,black,plum)
        if(!b&&!row&&j>0){
          box(5.33,y+.127,t,.45,.159,.46,0xfbaf23)
          box(5.33,y+.211,t,.38,.016,.39,0x985524)
          box(5.33,y+.145,t,.40,.13,.026,0xe09618)
          continue
        }
        const socket=[5.262,y+.05,t]
        rod(socket,[5.262,y+.061,t],.217,gold)
        rod([5.262,y+.062,t],[5.262,y+.068,t],.189,plum)
        explorer(5.251,y+.068,t,row?3*b+j:b?6+j:9)
      }
    }
    for(const s of [-1,1]){
      box(5.396,1.503,z+s*.756,.77,1.414,.053,0xc34b40)
      panel(front(4.99,1.524,z+s*.75),.044,.664,.04,.017,0xa42a38,amber,orange)
      for(const v of [.94,1.425,1.587,2.091])ball(4.938,v,z+s*.75,.014,.023,.023,gold)
    }
    // Six small pickup hatches, each with a colour-matched gel in its
    // own illuminated package, and a raised smiling lock under the handle.
    for(let i=0;i<3;i++){
      const t=z+(1-i)*.489,[dark,c,light]=gels[i]
      const f=front(4.996,.411,t)
      panel(f,.238,.357,.026,.043,0x762239,orange,rust)
      panel(front(4.958,.609,t),.194,.151,.031,.036,amber,cream,plum)
      const mote=(u,v,w,h,e,A,B=A)=>oval((x,y,d)=>f(x+u,y+v,d),w,h,e,A,9,B)
      mote(0,.177,.109,.103,.079,c,dark)
      for(const s of [-1,1]){
        mote(.069*s,.276,.025,.028,.081,c,light)
        mote(.041*s,.195,.019,.028,.082,black)
        mote(.041*s-.005,.205,.006,.008,.084,white)
        mote(.047*s,-.209,.016,.021,.049,plum)
        mote(.078*s,-.168,.025,.022,.049,gold)
      }
      mote(0,.135,.028,.019,.083,plum)
      quad(f(-.138,.088,.087),f(-.11,.088,.087),f(.027,.303,.087),f(.017,.303,.087),dark,light,white,c)
      mote(0,-.222,.105,.076,.042,amber,orange)
      mote(0,-.248,.044,.015,.049,rust)
      box(4.932,.391,t,.083,.049,.291,ink)
      box(4.888,.406,t,.031,.042,.241,gold)
      box(4.868,.416,t,.012,.014,.21,cream)
      box(4.929,.624,t-.165,.024,.094,.037,ink)
      ball(4.919,.53,t-.167,.017,.024,.023,amber)
    }
  }
  // Raised enamel sunset and actual chrome clasp; the lettering borrows
  // the cream-and-teal dip of the tin. Leave the S3 drop medallion clear.
  const sign=front(5.13,2.644,6.429)
  for(const z of [5.564,7.262])box(5.286,2.45,z,.364,.521,.064,slate)
  panel(sign,1.058,.335,.082,.128,0x793225,steel,plum)
  panel(front(5.035,2.644,6.429),.988,.281,.035,.102,0x37192b,0x20233b,black)
  for(const u of [-.971,.971])ball(...sign(u,0,.145),.023,.034,.034,amber)
  const mark=plateMat('nightsilk-shop',768,192,(a,w)=>{
    a.textAlign='center';a.textBaseline='alphabetic';a.lineJoin='round'
    a.font='italic 1000 117px '+SERIF
    const word=TIN_WORDS.join(''),scale=696/a.measureText(word).width
    a.translate(w/2,0);a.scale(scale,1)
    for(const [y,c,r] of [[143,'#01020d',14],[138,'#005664',10],[132,'#1bbdb8',7],[129,'#fff6c0',4]]){
      a.strokeStyle=a.fillStyle=c;a.lineWidth=r
      a.strokeText(word,0,y);a.fillText(word,0,y)
    }
    const g=a.createLinearGradient(0,69,0,133)
    g.addColorStop(0,'#fffef9');g.addColorStop(.4,'#ffe7a5');g.addColorStop(.67,'#9effd3');g.addColorStop(1,'#00c794')
    a.fillStyle=g;a.fillText(word,0,129)
    for(let i=0;i<word.length;i++){
      const px=a.measureText(word.slice(0,i)).width-a.measureText(word).width*.5+.21*a.measureText(word[i]).width
      const len=13+13*sin(i*2.14)**2
      drip(a,px,131,len,7,'#009c81');drip(a,px-1,130,len,3,'#37f6c7')
    }
  })
  const letters=new T.Mesh(new T.PlaneGeometry(1.912,.485),mark)
  letters.position.copy(V(...L(...sign(0,-.01,.14))));letters.rotation.y=-PI/2;group.add(letters)
  oval((u,v,d)=>sign(u,v+.239,d),.218,.173,.101,orange,20,amber)
  oval((u,v,d)=>sign(u,v+.217,d),.348,.025,.142,pink,18,orange)
  for(const s of [-1,1]){
    const p=[[0,-.231],[.061,-.337],[.063,-.393],[.032,-.423],[0,-.426]].map(([u,v])=>sign(u*s,v,.156))
    for(let i=1;i<p.length;i++)rod(p[i-1],p[i],.018,i===1?steel:i===2?white:sky)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx)
  const display=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
  display.name='Nightsilk • gel, portholes and enamel'
  group.add(display)
}

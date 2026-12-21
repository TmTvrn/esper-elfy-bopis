// Art Room (#45) seat: art-cave. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Products #422-423 (reference only): the walk-through rock entrance and the rock-and-garage badge are used for FORM, never for
// name or lettering. This is the rocky tunnel into Matt's hidden workshop: Understone (S5), level 0. The park guide says
// "slip under the rock lip ... into a hidden workshop"; the plan puts the lip on the Fossil Dig / Understone seam, where the
// long neck points at the west screen. The only gap in that seam is the 3.0 m opening at x -4, z 57 to 60, south of the screen
// end (screen x -4.1..-3.9, z 60..69). The tunnel runs east through that gap.
// It never narrows the lane: the clear opening stays z 57.0..60.0 (3.0 m) from x -7 to x -1, under a roof and lintel
// that leave at least 2.54 m of headroom. Everything the guest can touch sits outside that lane.
// Group 'cave0' by day; 'night0' (shared with the other level 0 seats) for the warm lamps shown with the Night button.
import * as T from 'three'
import {V,ctx,cos,sin} from './model.mjs'
const PI=Math.PI
const Y0=.08                                   // level 0 deck surface
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const ROCK=['#34304a','#3f3955','#4a4262','#6a5560']   // charcoal-violet strata, dark enough to frame the lit opening in grey
const SEAM='#15121f', UNDER='#1d1a2b'
const GLOW='#ffcf86', HOT='#ffe6b0', AMB='#ffb845', EMB='#ff8a3c'
const LANE=[57.0,60.0]                         // the doorway: do not edit, do not build in it

let poolMat
function pool(){
 if(poolMat)return poolMat
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const a=cv.getContext('2d'),g=a.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'rgba(255,196,120,0.8)');g.addColorStop(.45,'rgba(255,160,80,0.34)');g.addColorStop(1,'rgba(255,140,60,0)')
 a.fillStyle=g;a.fillRect(0,0,128,128)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace
 return poolMat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
}
const disc=new T.CircleGeometry(1,24)

// The badge: an original tall shield (chamfered shoulders, like the reference's outline) holding a layered rock arch, a lit
// segmented door with four amber slots, and two lamps. No mountains, trees or garage lettering; the words are our own.
let badgeMat
function badge(){
 if(badgeMat)return badgeMat
 const W=512,H=640,cv=document.createElement('canvas');cv.width=W;cv.height=H
 const a=cv.getContext('2d')
 const shield=(ins,col)=>{a.fillStyle=col;a.beginPath()
   a.moveTo(ins+70,ins);a.lineTo(W-ins-70,ins);a.lineTo(W-ins,ins+90);a.lineTo(W-ins,H-ins-120);a.lineTo(W/2+ins*.4,H-ins);a.lineTo(W/2-ins*.4,H-ins)
   a.lineTo(ins,H-ins-120);a.lineTo(ins,ins+90);a.closePath();a.fill()}
 a.clearRect(0,0,W,H)
 shield(6,'#efe0c0');shield(26,'#15172b')
 // sky-less cave scene: warm back wall and the lit door
 a.save();a.beginPath();a.moveTo(70,150);a.lineTo(W-70,150);a.lineTo(W-70,420);a.lineTo(70,420);a.closePath();a.clip()
 a.fillStyle='#3a2a3e';a.fillRect(60,140,W-120,290)
 a.fillStyle='#e6a45c';a.fillRect(150,250,212,170)                     // glowing door
 a.fillStyle='#fff0c2'
 for(let i=0;i<4;i++)a.fillRect(160+i*50,262,42,26)                    // four slim amber slots
 a.fillStyle='#b9763c';for(let r=0;r<3;r++)for(let c=0;c<4;c++)a.fillRect(160+c*50,298+r*40,42,32)
 // layered rock arch: stacked slabs leaning inwards
 const slab=(x,y,w,h,c,sk)=>{a.fillStyle=c;a.beginPath();a.moveTo(x,y+h);a.lineTo(x+sk,y);a.lineTo(x+w+sk,y);a.lineTo(x+w,y+h);a.closePath();a.fill()}
 const L=['#2a2740','#3a3552','#4b4466','#5b527a']
 for(let i=0;i<5;i++){slab(78+i*14,372-i*58,70,58,L[i%4],-10);slab(W-78-i*14-70,372-i*58,70,58,L[(i+2)%4],10)}
 for(let i=0;i<4;i++)slab(150+i*8,160+i*14,212-i*16,50,L[(i+1)%4],0)
 a.restore()
 // lamps
 for(const x of [112,400]){a.fillStyle='#0c0c14';a.fillRect(x-4,236,8,26);a.beginPath();a.moveTo(x-22,262);a.lineTo(x+22,262);a.lineTo(x+10,240);a.lineTo(x-10,240);a.closePath();a.fill()
   a.fillStyle='#ffd27a';a.beginPath();a.arc(x,268,9,0,PI*2);a.fill()}
 // our own lettering, kept small
 a.fillStyle='#efe0c0';a.textAlign='center';a.font='bold 58px sans-serif';a.fillText('CLEFT BENCH',W/2,482,420)
 a.fillStyle='#e6762f';a.fillRect(70,498,90,5);a.fillRect(W-160,498,90,5)
 a.fillStyle='#ffcf86';a.font='bold 26px sans-serif';a.fillText('WORK ROOM · UNDER THE LIP',W/2,540,400)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return badgeMat=new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide})
}

export default function build(){
 const {put,box,pad,group,groups}=ctx
 group('cave0')
 const B=(x,y,z,w,h,d,c,rx,ry,rz,lit)=>box(x,y,z,w,h,d,c,rx,ry,rz,lit)
 // One stratum: x0..x1, z0..z1, bottom y, thickness t. A touch of tilt and yaw so the stack reads as stone, not as a wall.
 let n=0
 const slab=(x0,x1,z0,z1,y,t,col,tilt=.04)=>{
   const j=++n
   B((x0+x1)/2,y+t/2,(z0+z1)/2,x1-x0,t,z1-z0,col,(rnd(j)-.5)*tilt,(rnd(j+7)-.5)*tilt*2.2,(rnd(j+13)-.5)*tilt,false)
 }
 const seam=(x0,x1,z0,z1,y)=>B((x0+x1)/2,y,(z0+z1)/2,x1-x0-.12,.05,z1-z0-.12,SEAM)
 const rock=(i)=>i%3===2?ROCK[3]:ROCK[Math.floor(rnd(i*3.7)*3)]       // every third stratum is a warm sandstone band
 // A leaning slab (the reference's tilted blocks): rotated about z (leans along x) or x (leans along z).
 const lean=(x,y,z,w,h,d,col,rx,ry,rz)=>B(x,y,z,w,h,d,col,rx,ry,rz)

 // ===== South jamb: x -7 to -1, z 56.15 to 56.95, seven strata up to the roof at y 2.80 (west faces step out as they rise).
 const T_=[.5,.4,.55,.35,.5,.42]
 const WEST=[-5.6,-5.9,-5.7,-6.2,-6.0,-6.4]
 let y=Y0
 T_.forEach((t,i)=>{
   slab(WEST[i],-1.0,56.15,56.95-rnd(i)*.05,y,t,rock(i))
   seam(WEST[i],-1.0,56.15,56.95,y+t)
   y+=t
 })
 // toe boulders break up the foot
 for(const [x,z,r,h] of [[-6.1,56.62,.62,.34],[-5.2,56.85,.4,.24],[-3.0,56.8,.3,.22],[-6.4,57.1,.28,.2]])
   put('stone',x,Y0+h*.55,z,r,h,r*.85,rock(Math.floor(x*9)),rnd(x)*.5,rnd(z)*3,rnd(x+z)*.4)

 // ===== Roof (the lip): west of the screen it reaches z 61.5 so it swallows the SD/E run; east of the screen it stays at z 60.
 // Bottom of the lowest layer is y 2.80 and nothing hangs lower than 2.62 over the lane.
 const R=[[2.80,.40,-6.8,-1.0],[3.20,.42,-6.5,-1.5],[3.62,.43,-6.1,-2.6],[4.05,.42,-5.5,-3.6]]
 R.forEach(([ry,t,xw,xe],i)=>{
   const zs=[[56.15,57.6],[57.6,59.3],[59.3,61.3+i*.14]]
   zs.forEach(([za,zb],k)=>{
     const wx=k===1?(i===0?-6.8:-6.5):xw-(rnd(i*5+k)-.5)*.7                      // each segment juts out by a different amount: ragged front edge
     slab(wx,-4.1,za,zb,ry,t,rock(i+20+k))
     seam(wx,-4.1,za,zb,ry+t)
   })
   slab(-4.15,xe,56.15,60.0,ry,t,rock(i+30))                              // east half, over the lobby, closed by the screen
   seam(-4.15,xe,56.15,60.0,ry+t)
 })
 // crest boulders along the top, kept under the S5 ceiling (5.1)
 for(const [x,z,rx,ry2,rz,h] of [[-4.8,58.3,.95,.42,1.1,.38],[-5.0,60.4,.7,.35,.9,.3],[-3.6,57.4,.8,.3,.8,.28],[-4.0,60.6,.55,.4,.7,.5]])
   put('stone',x,4.47+ry2*.3,z,rx,ry2,rz,rock(Math.floor(z*5)),.1,rnd(x)*3,.1)
 // underside: dark, so the lit lamps and slots read against it
 B(-3.9,2.785,58.1,5.8,.03,3.8,UNDER)
 // two dark ribs across the throat (headroom 2.70 then 2.66) and the lintel bar at the screen line (2.62, four amber slots)
 for(const [x,w] of [[-6.1,.2],[-5.0,.22]])B(x,2.73,58.55,w,.14,3.06,'#272238')
 B(-4.0,2.71,58.55,.46,.18,3.06,'#14121d')
 for(let i=0;i<4;i++)B(-4.26,2.71,57.6+i*.6,.04,.08,.46,GLOW,0,0,0,true)

 // ===== North mass: rock cladding on the west face of the screen (x -4.1), beyond the SD/E run (z 59.25..61.25). It leans out
 // at the top so the cliff reads as one overhanging face with the mouth cut into its south end.
 const NR=[[.55,0],[.45,.04],[.5,.1],[.4,.16],[.5,.22],[.45,.3],[.4,.38],[.45,.44]]
 let yn=Y0
 NR.forEach(([t,out],i)=>{
   const x0=Math.max(i>=4?-4.9:-5.3,-4.72-out*.5-rnd(i+50)*.18)   // above y 3 stay east of -4.9: the Fossil Dig head hangs just west
   const z1=65.6-i*.35-rnd(i+60)*.4
   slab(x0,-4.1,61.35,z1,yn,t,rock(i+40),.05)
   seam(x0,-4.1,61.35,z1,yn+t)
   yn+=t
 })
 // upper strata (4.0 to 4.7) tie it to the roof crest, which keeps clear of the S5 ceiling
 slab(-4.9,-4.1,61.35,63.9,yn,.28,rock(70))
 for(const [x,z,h,r] of [[-4.95,62.3,.55,.7],[-4.9,64.3,.45,.55],[-5.15,61.9,.4,.45],[-4.9,65.7,.3,.4]])
   put('stone',x,Y0+h*.5,z,r,h,r,rock(Math.floor(z*3)),.2,rnd(z)*3,.1)
 // three leaning slabs, the reference's wide irregular arch: they lean against the cliff beside the run
 lean(-5.05,1.05,63.0,.18,2.0,1.1,ROCK[2],0,0,.22)
 lean(-5.0,.85,64.5,.18,1.6,.95,ROCK[1],0,.2,-.18)
 lean(-4.95,.7,65.6,.16,1.3,.8,ROCK[3],0,-.1,.28)

 // ===== Floor of the passage: dark flag stones in the lane (lane itself unobstructed), warm light pools on top.
 pad([-6.95,57.05,3.0,2.95],Y0+.005,.012,'#2c2838')
 for(const [x,z,r,c] of [[-8.0,58.3,1.5,'#f2c488'],[-6.6,58.3,1.5,'#e8a860'],[-5.1,58.4,1.45,'#e8a860'],[-2.6,58.8,1.5,'#e8a860'],[-.9,58.6,1.1,'#e8a860']])
   put('post',x,Y0+.018,z,r,.008,r*.88,c,0,0,0,true)
 for(const [x,z,r] of [[-7.9,58.3,.85],[-6.6,58.3,.85],[-5.1,58.4,.8],[-2.6,58.8,.85],[-.9,58.6,.62]])
   put('post',x,Y0+.024,z,r,.008,r*.88,HOT,0,0,0,true)

 // ===== Work lights (the reference's black barn lamps): one on the south jamb, one hanging at the north edge, one inside.
 const lamp=(x,y,z,face)=>{                // face: +1 faces north, -1 south, 0 hangs straight down
   put('post',x,y+.03,z,.16,.16,.16,'#0c0c14',0,0,0)                         // shade
   put('dome',x,y,z,.19,.1,.19,'#0c0c14',PI,0,0)                             // flared cap, opening down
   put('seed',x,y-.07,z,.065,.07,.065,HOT,0,0,0,true)                        // bulb
 }
 // south jamb lamp on a short arm at x -6.1
 B(-6.1,2.34,57.0,.05,.05,.12,'#0c0c14');lamp(-6.1,2.28,57.14)
 // north hanging lamp at the roof edge, bulb at 2.52 so headroom stays above 2.4
 B(-6.2,2.7,59.7,.03,.2,.03,'#0c0c14');lamp(-6.2,2.62,59.7)
 // glow halos on the rock around the lamps (lit, flat)
 B(-6.1,2.28,56.96,1.1,.6,.02,'#7a5a52',0,0,0,true)
 B(-6.1,2.28,56.95,.55,.3,.02,'#a8785a',0,0,0,true)

 // ===== The glimpse: a workshop corner at the south wall just inside the screen line (x -3.65..-1.45, z 57.0..57.7; shifted 0.45 m west to clear the art3 Amber Forge).
 // Tool board (dark tools on a lit amber back panel), bench, anvil, vise, a hot work-piece and drifting sparks.
 B(-2.8,1.72,57.05,2.2,1.1,.05,'#d9964f',0,0,0,true)                         // lit backing
 B(-2.8,1.72,57.02,2.3,1.2,.03,'#14121d')                                     // frame
 const tool=(x,y,w,h,c='#1d1a2a',rz=0)=>B(x,y,57.1,w,h,.04,c,0,0,rz)
 tool(-3.55,1.8,.06,.62);tool(-3.55,2.17,.2,.16)                                 // spanner shaft and jaw
 tool(-3.25,1.7,.07,.55,'#1d1a2a',.15);tool(-3.25,2.0,.3,.14)                    // hammer
 put('saw',-2.85,1.5,57.1,.55,.4,.04,'#1d1a2a')                                // hand saw
 tool(-2.45,1.75,.05,.6,'#1d1a2a',-.12);tool(-2.35,2.12,.18,.1)                 // pliers pair
 put('post',-2.07,1.85,57.1,.18,.04,.18,'#1d1a2a',PI/2,0,0)                   // gear ring
 put('post',-2.07,1.85,57.1,.09,.045,.09,'#d9964f',PI/2,0,0,true)
 // bench
 B(-2.55,.84,57.4,2.0,.08,.62,'#6a4f48')
 for(const x of [-3.45,-1.65])for(const z of [57.18,57.62])B(x,.42,z,.08,.84,.08,'#2a2433')
 B(-2.55,.28,57.4,1.9,.05,.56,'#3a2f3c')                                         // under shelf
 // anvil: base block, waist, wedge top
 B(-2.95,.97,57.4,.34,.18,.24,'#3a3a48');B(-2.95,1.1,57.4,.2,.1,.2,'#4a4a5a');put('tri',-2.95,1.15,57.4,.5,.12,.2,'#5a5a6c',0,0,0)
 put('round',-2.95,1.3,57.4,.09,.05,.07,EMB,0,0,0,true)                         // the glowing work-piece
 // vise and a tiny half-built mech hand on the bench
 B(-2,.97,57.5,.2,.18,.24,'#2f4a6a');B(-2,1.08,57.5,.06,.12,.3,'#8c96a1')
 B(-2.4,.95,57.34,.14,.12,.1,'#c3cad2');B(-2.35,1.04,57.34,.05,.14,.05,'#c3cad2',0,0,.4)
 // work lamp over the bench
 B(-2.55,2.55,57.4,.03,.32,.03,'#0c0c14');lamp(-2.55,2.36,57.4)
 // sparks: a spray of tiny lit chips arcing off the anvil
 for(let i=0;i<12;i++){
   const a=i*.62, r=.12+.09*i
   put('box',-2.95+cos(a)*r*.7+rnd(i)*.1,1.38+rnd(i+3)*.7,57.48+sin(a*1.7)*.12+rnd(i+9)*.1,.03+.012*(i%3),.03,.03+.01*(i%2),i%3?AMB:HOT,rnd(i)*3,rnd(i+5)*3,rnd(i+8)*3,true)
 }
 // chips of rock under the roof at the inside edge and a few stalactite fins beyond the bench (above 2.45 only over the lane)
 for(let i=0;i<7;i++){
   const x=-4.4+i*.5, z=56.4+rnd(i)*.9, len=z<56.75?.75:.34
   put('spire',x,2.8-len/2,z,.13+rnd(i+2)*.08,len,.13+rnd(i+4)*.08,rock(i+90),PI,0,0)
 }

 // ===== The bend: a warm-lit rock fin at the east end of the passage. It stands inside S5 (x -1.46..-0.84), shuts only the
 // north end of the line of sight, and leaves z 57.0..58.5 open beside it, so the glow reads as light spilling round a corner.
 const th=PI/2-.4, FX=-1.15, FZ=59.8, FT=.34   // FZ was 59.25; moved north to clear the art3 Amber Forge (z to 58.8)
 let yf=Y0
 ;[.5,.4,.55,.35,.5,.45].forEach((t,i)=>{
   B(FX,yf+t/2,FZ,1.6,t,FT,rock(i+110),0,th,0)
   const o=FT/2+.012
   B(FX-sin(th)*o,yf+t/2,FZ+cos(th)*o,1.5,t*.8,.03,i%2?'#e9a864':'#ffcf86',0,th,0,true)      // lit west face, banded like strata
   yf+=t
 })

 // ===== Emblem: slab frame on the roof face, original badge on it, two lit slots below as eye-lamps.
 B(-6.51,3.85,58.5,.06,1.42,1.28,'#1a1726')                                     // dark frame flush with the rock face (x -6.50)
 B(-6.53,3.85,58.5,.02,1.3,1.16,'#e6a45c',0,0,0,true)                            // warm halo behind the badge
 const bd=new T.Mesh(new T.PlaneGeometry(.9,1.12),badge())
 bd.position.copy(V(-6.555,3.85,58.5));bd.rotation.y=-PI/2;groups.cave0.add(bd)

 // ===== Night: warm pools and three small point lights, shown with the Night button (shared level 0 group).
 group('night0')
 const nightG=groups.night0
 const spill=(x,y,z,r,rot)=>{const m=new T.Mesh(disc,pool());m.rotation.x=-PI/2;m.position.copy(V(x,y,z));m.scale.setScalar(r);nightG.add(m)}
 spill(-8.0,.14,58.3,2.6);spill(-5.8,.14,58.4,2.4);spill(-2.7,.14,58.4,2.2)
 for(const [x,h,zz,p,rng] of [[-6.1,2.2,57.8,10,8],[-2.1,2.0,57.6,9,7],[-7.8,1.3,58.4,7,7]]){
   const l=new T.PointLight('#ffb870',p,rng,2);l.position.copy(V(x,h,zz));nightG.add(l)
 }
 group('cave0')
}

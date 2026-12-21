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
const ROCK2=['#27233a','#332e49','#473f5e','#7c6a74','#928086'] // N10 outer layer: deep basalt & weathered limestone ledges
const SEAM='#15121f', UNDER='#1d1a2b', CLEFT='#110e1b'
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

 // ===== South jamb: x -7 to -1, z 56.15 to 56.98, six strata up to the roof at y 2.80 (west faces step out as they rise).
 const T_=[.5,.4,.55,.35,.5,.42]
 const WEST=[-5.6,-5.9,-5.7,-6.2,-6.0,-6.4]
 let y=Y0
 T_.forEach((t,i)=>{
   slab(WEST[i],-1.0,56.15,56.68-rnd(i)*.025,y,t,rock(i),.018)
   seam(WEST[i],-1.0,56.15,56.71,y+t)
   y+=t
 })
 // toe boulders break up the foot
 for(const [x,z,r,h] of [[-6.1,56.62,.62,.34],[-5.2,56.6,.4,.24],[-3.0,56.64,.3,.22],[-6.4,56.68,.28,.2]])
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
 // One faceted cut through a mineral pocket, with its fault exposed across the soffit.
 // Bake the facet colours so the recessed seams read even without the night lights.
 const positions=[],colors=[]
 const face=(a,b,c,ink)=>{
   const col=new T.Color(ink)
   for(const v of [a,b,c]){positions.push(v.x,v.y,v.z);colors.push(col.r,col.g,col.b)}
 }
 const strip=(a,b,inks)=>{
   for(let i=1;i<a.length;i++){
     face(a[i-1],a[i],b[i],inks[(i*2)%inks.length])
     if(!b[i].equals(b[i-1]))face(a[i-1],b[i-1],b[i],inks[(i*2+1)%inks.length])
   }
 }
 const basalt=['#413951','#665568','#302c43','#534460','#473c57']
 const rind=['#337786','#65b5b0','#326174','#508e99','#285568']
 const vein=['#a7ffe0','#59d6c8','#84ede1']
 // Both halves show a six-rayed crystal seed inside uneven concentric growth bands.
 const pocket=(point,phase)=>{
   let prev
   for(const [r,h,inks] of [[1,0,null],[.83,.24,basalt],[.69,.19,rind],[.63,.17,vein],
     [.51,.09,rind],[.44,.07,['#171729','#25223b']],[.28,.14,vein],[0,.26,['#ffe9a8','#ff9650','#ffc36d']]]){
     const ring=[]
     for(let i=0;i<18;i++){
       const a=i*PI/9+phase,k=r*(.83+.17*rnd(i+15))*(r===.28&&i%3===0?1.42:1)
       ring.push(point(k*cos(a),k*sin(a),h))
     }
     ring.push(ring[0])
     if(prev)strip(prev,ring,inks)
     prev=ring
   }
 }
 pocket((u,v,h)=>V(-4.96+.91*u,1.39+.78*v+.24*u,56.60+h*1.46),.14)
 // Folded roof plates slope up into the bright split. Lowest edge y=2.64.
 const fault=[[-6.76,57.42],[-6.15,57.94],[-5.72,57.82],[-5.45,58.61],[-4.94,58.86],[-4.69,59.49],[-4.21,59.63]]
 let last
 for(const [mix,yRoof,inks] of [[-1,2.76,null],[-.28,2.64,basalt],[-.04,2.72,rind],[.06,2.75,vein],[.39,2.65,rind],[1,2.76,basalt]]){
   const row=fault.map(([x,z],i)=>V(x,yRoof+.008*rnd(i),z+Math.abs(mix)*((mix<0?56.7:60)-z)))
   if(last)strip(last,row,inks)
   last=row
 }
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
 for(const [x,z,r] of [[-7.5,58.3,1.45],[-5.6,58.3,1.2],[-2.6,58.8,1.25]]){
   const glow=new T.Mesh(disc,pool())
   glow.rotation.x=-PI/2;glow.position.copy(V(x,Y0+.025,z));glow.scale.setScalar(r)
   groups.cave0.add(glow)
 }

 // ===== Work lights (the reference's black barn lamps): one on the south jamb, one hanging at the north edge, one inside.
 const lamp=(x,y,z,face)=>{                // face: +1 faces north, -1 south, 0 hangs straight down
   put('post',x,y+.03,z,.16,.16,.16,'#0c0c14',0,0,0)                         // shade
   put('dome',x,y,z,.19,.1,.19,'#0c0c14',PI,0,0)                             // flared cap, opening down
   put('seed',x,y-.07,z,.065,.07,.065,HOT,0,0,0,true)                        // bulb
 }
 // Mount both fixtures clear of the opening.
 B(-6.1,2.34,56.64,.05,.05,.34,'#0c0c14');lamp(-6.1,2.28,56.78)
 lamp(-6.2,2.77,59.7)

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

 // ===== The bend: a rock fin at the east end of the passage. It stands inside S5 (x -1.46..-0.84), shuts only the
 // north end of the line of sight, and leaves z 57.0..58.5 open beside it, so the glow reads as light spilling round a corner.
 const th=PI/2-.4, FX=-1.15, FZ=59.8, FT=.34   // FZ was 59.25; moved north to clear the art3 Amber Forge (z to 58.8)
 let yf=Y0
 ;[.5,.4,.55,.35,.5,.45].forEach((t,i)=>{
   B(FX,yf+t/2,FZ,1.6,t,FT,rock(i+110),0,th,0)
   yf+=t
 })

 // Keep the second cut inside the former amber facing.
 pocket((u,v,h)=>{
   const d=FT/2+.003+h*.084
   return V(FX+cos(th)*u*.78-sin(th)*d,1.42+v*1.22,FZ+sin(th)*u*.78+cos(th)*d)
 },.53)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 groups.cave0.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))

 // ===== Emblem: slab frame on the roof face, original badge on it, two lit slots below as eye-lamps.
 B(-6.51,3.85,58.5,.06,1.42,1.28,'#1a1726')                                     // dark frame flush with the rock face (x -6.50)
 B(-6.53,3.85,58.5,.02,1.3,1.16,'#e6a45c',0,0,0,true)                            // warm halo behind the badge
 const bd=new T.Mesh(new T.PlaneGeometry(.9,1.12),badge())
 bd.position.copy(V(-6.555,3.85,58.5));bd.rotation.y=-PI/2;groups.cave0.add(bd)

 // ===== Second geological layer (N10): stepped outer basalt/limestone strata ledges, recessed shadow clefts, and grounded
 // base boulders framing the Understone threshold from standing & cart eye while keeping LANE [57.0, 60.0], clear headroom
 // (>= 2.54 m existing lintel / new overhead y >= 2.68 -> >= 2.60 m clear), SD/E (x -5.2..-4.6, z 59.25..61.25),
 // S4 (z <= 56.0), Bolt Crew (z >= 60.43), and the Fossil Dig excavator skull (x -8.85..-6.20, y 3.50..5.20, z 61.50..64.10) completely clear.
 const cleft=(x0,x1,z0,z1,y,t=.08)=>B((x0+x1)/2,y+t/2,(z0+z1)/2,x1-x0,t,z1-z0,CLEFT)
 const ledge=(x0,x1,z0,z1,y,t,col,tilt=.014)=>{
   const j=++n
   B((x0+x1)/2,y+t/2,(z0+z1)/2,x1-x0,t,z1-z0,col,(rnd(j)-.5)*tilt,(rnd(j+5)-.5)*tilt*1.2,(rnd(j+11)-.5)*tilt,false)
 }
 const boulder=(x,z,rx,ry,rz,col,seed=0)=>{
   put('stone',x,Y0+ry*.56,z,rx,ry,rz,col,(rnd(seed+1)-.5)*.32,rnd(seed+2)*PI*2,(rnd(seed+3)-.5)*.28)
 }

 // N10.1 South outer buttress cheek (x -7.08..-5.88, z 56.06..56.90): staggered against inner south jamb, recessed around barn lamp (-6.1, 2.28, 56.78)
 ledge(-7.08,-5.88,56.08,56.86,Y0,.36,ROCK2[0])                                  // basalt foot plinth
 cleft(-6.92,-5.92,56.14,56.78,.44,.08)
 ledge(-6.98,-5.88,56.06,56.90,.52,.28,ROCK2[3])                                 // cantilevered limestone shelf (cart eye)
 ledge(-6.78,-5.88,56.08,56.86,.80,.52,ROCK2[1])
 cleft(-6.66,-5.92,56.14,56.76,1.32,.08)
 ledge(-6.88,-5.90,56.06,56.90,1.40,.26,ROCK2[4])                                // pale weathered limestone cornice
 ledge(-6.74,-5.90,56.08,56.84,1.66,.36,ROCK2[2])
 ledge(-6.82,-6.34,56.08,56.84,2.02,.44,ROCK2[0])                                // lamp alcove west cheek (clears dome at x -6.29)
 cleft(-6.86,-5.92,56.14,56.76,2.46,.08)
 ledge(-7.02,-5.90,56.06,56.90,2.54,.28,ROCK2[3])                                // corbelled limestone shoulder into roof arch

 // N10.2 South inner tunnel cheek: mineral-pocket geological frame, main arch pier (x -4.0), and east mouth pier (x -1.2)
 ledge(-5.88,-4.06,56.50,56.88,Y0,.26,ROCK2[0])                                  // basal plinth under mineral pocket #1 (y < 0.57)
 cleft(-5.84,-4.10,56.56,56.80,.34,.06)
 ledge(-5.86,-4.08,56.52,56.89,.40,.14,ROCK2[3])
 cleft(-5.86,-4.08,56.56,56.80,2.28,.08)                                         // upper brow over mineral pocket #1 (y > 2.21)
 ledge(-5.90,-4.05,56.50,56.89,2.36,.24,ROCK2[4])
 ledge(-5.88,-4.06,56.52,56.86,2.60,.18,ROCK2[1])
 // South main arch pier directly anchoring the screen-seam lintel (clears tool board at z 57.02 and LANE >= 57.0)
 ledge(-4.14,-3.64,56.12,56.90,Y0,.50,ROCK2[0])
 cleft(-4.08,-3.70,56.18,56.80,.58,.08)
 ledge(-4.12,-3.66,56.10,56.90,.66,.34,ROCK2[3])
 ledge(-4.10,-3.68,56.12,56.87,1.00,.68,ROCK2[1])
 cleft(-4.06,-3.72,56.18,56.80,1.68,.08)
 ledge(-4.14,-3.66,56.10,56.90,1.76,.32,ROCK2[4])
 ledge(-4.16,-3.64,56.12,56.90,2.08,.70,ROCK2[2])
 ledge(-4.40,-3.72,56.60,56.91,2.48,.30,ROCK2[0],0)                              // corbelled arch bracket under lintel
 // Upper transition band above tool board + east mouth south pier (east of bench x <= -1.55)
 cleft(-3.68,-1.45,56.52,56.80,2.34,.07)
 ledge(-3.68,-1.45,56.46,56.90,2.41,.25,ROCK2[3])
 ledge(-3.68,-1.45,56.48,56.86,2.66,.12,ROCK2[0])
 ledge(-1.48,-0.98,56.12,56.90,Y0,.56,ROCK2[0])
 cleft(-1.44,-1.02,56.18,56.80,.64,.08)
 ledge(-1.46,-0.98,56.10,56.90,.72,.32,ROCK2[3])
 ledge(-1.44,-1.00,56.12,56.86,1.04,.74,ROCK2[1])
 cleft(-1.42,-1.02,56.18,56.80,1.78,.08)
 ledge(-1.48,-0.98,56.10,56.90,1.86,.30,ROCK2[4])
 ledge(-1.48,-0.96,56.12,56.90,2.16,.62,ROCK2[2])

 // N10.3 North main arch pier & screen-edge wrap (x -4.54..-3.72, z 60.015..61.34): clears LANE <= 60.0, SD/E <= -4.60, Bolt Crew >= 60.43
 const northPier=[
   [Y0,.56,ROCK2[0],0],[.64,.08,null,1],[.72,.32,ROCK2[4],0],
   [1.04,.68,ROCK2[1],0],[1.72,.08,null,1],[1.80,.32,ROCK2[3],0],[2.12,.70,ROCK2[2],0]
 ]
 for(const [yp,t,col,isCleft] of northPier){
   if(isCleft){
     cleft(-4.48,-4.10,60.12,61.28,yp,t)
     cleft(-4.10,-3.78,60.06,60.35,yp,t)
   }else{
     ledge(-4.54,-4.10,60.06,61.34,yp,t,col,.012)                                // west of screen, east of SD/E (-4.60)
     ledge(-4.14,-3.72,60.015,60.38,yp,t,col,0)                                  // screen-edge return collar (zero z-fight, clears Bolt Crew)
   }
 }
 ledge(-4.40,-3.74,60.05,60.38,2.48,.30,ROCK2[0],0)                              // north corbelled arch bracket under lintel
 // Upper screen-edge rock cap tying north arch pier into upper roof mass (below S5 ceiling 5.1)
 cleft(-4.12,-3.78,60.06,60.34,2.82,.08)
 ledge(-4.14,-3.74,60.015,60.36,2.90,.36,ROCK2[4],0)
 ledge(-4.14,-3.76,60.02,60.36,3.26,.54,ROCK2[1],0)
 cleft(-4.12,-3.78,60.06,60.34,3.80,.08)
 ledge(-4.14,-3.74,60.015,60.36,3.88,.58,ROCK2[3],0)

 // N10.4 North cliff staggered outer layer (z 61.38..65.20): lower buttresses x >= -5.62 (below y 2.76), upper ledges x >= -4.88 (clears skull)
 for(const [za,zb,xw] of [[61.38,62.66,-5.62],[63.42,64.18,-5.52]]){             // brackets existing leaning slabs at z 63.0 and 64.5
   ledge(xw,-4.72,za,zb,Y0,.42,ROCK2[0])
   cleft(xw+.12,-4.72,za+.04,zb-.04,.50,.08)
   ledge(xw-.04,-4.72,za,zb,.58,.28,ROCK2[3])
   ledge(xw+.10,-4.72,za,zb,.86,.68,ROCK2[1])
   cleft(xw+.18,-4.72,za+.04,zb-.04,1.54,.08)
   ledge(xw+.02,-4.72,za,zb,1.62,.28,ROCK2[4])
   ledge(xw+.14,-4.72,za,zb,1.90,.48,ROCK2[2])
   cleft(xw+.20,-4.72,za+.04,zb-.04,2.38,.08)
   ledge(xw+.06,-4.72,za,zb,2.46,.30,ROCK2[0])
 }
 cleft(-4.84,-4.12,63.35,64.80,3.02,.08)                                         // upper north cliff ledges: strictly east of -4.90, proud north of inner z1
 ledge(-4.90,-4.12,63.25,64.95,3.10,.26,ROCK2[4])
 cleft(-4.84,-4.12,61.42,64.35,4.06,.08)                                         // crown step above existing upper stratum (y 4.06)
 ledge(-4.90,-4.12,61.38,64.45,4.14,.28,ROCK2[3])
 ledge(-4.84,-4.12,61.38,63.95,4.42,.26,ROCK2[1])

 // N10.5 Portal overhanging brow, badge niche & east ceiling threshold (overhead over LANE strictly y >= 2.68 -> >= 2.60 m clear)
 // South flank beside badge (z <= 57.76)
 ledge(-7.10,-5.60,56.08,57.74,2.82,.28,ROCK2[0])
 cleft(-6.96,-5.65,56.14,57.68,3.10,.09)
 ledge(-7.06,-5.20,56.06,57.76,3.19,.29,ROCK2[4])
 ledge(-6.72,-4.85,56.10,57.74,3.48,.46,ROCK2[1])
 cleft(-6.58,-4.90,56.16,57.68,3.94,.09)
 ledge(-6.68,-4.40,56.08,57.76,4.03,.31,ROCK2[3])
 // North flank beside badge (z 59.24..61.26 below y 3.48, z <= 61.10 above -> clears skull at z >= 61.50)
 ledge(-7.02,-5.30,59.24,61.26,2.82,.28,ROCK2[0])
 cleft(-6.88,-5.35,59.28,61.18,3.10,.09)
 ledge(-6.96,-5.05,59.24,61.22,3.19,.29,ROCK2[4])
 ledge(-6.55,-4.75,59.24,61.10,3.48,.46,ROCK2[1])
 cleft(-6.42,-4.80,59.28,61.02,3.94,.09)
 ledge(-6.48,-4.40,59.24,61.10,4.03,.31,ROCK2[3])
 // Sculpted sill brow directly under the badge (y 2.76..3.06, clears north lamp at x -6.2, z 59.7 and badge y >= 3.14)
 cleft(-6.92,-6.56,57.78,59.22,2.76,.06)
 ledge(-7.05,-6.54,57.74,59.26,2.82,.24,ROCK2[3],.01)
 // Crown cornice above the badge (y 4.56..4.90, strictly under S5 ceiling 5.10)
 cleft(-6.10,-4.18,56.55,60.75,4.56,.08)
 ledge(-6.28,-4.08,56.45,60.85,4.64,.26,ROCK2[4],.01)
 // Stepped soffit arch ribs inside the tunnel (y >= 2.68 -> >= 2.60 m clear above Y0, visible from standing & cart artCave)
 cleft(-3.76,-3.70,56.20,60.28,2.70,.08)
 ledge(-3.70,-3.36,56.12,60.36,2.69,.10,ROCK2[3],0)                              // main inner arch rib behind glowing lintel slots
 cleft(-2.46,-2.41,56.22,60.22,2.71,.07)
 ledge(-2.41,-2.12,56.14,60.28,2.70,.09,ROCK2[1],0)                              // mid-tunnel stepped soffit rib
 // Stepped east exit brow protruding cleanly past x -1.0 into Understone (y >= 2.68)
 ledge(-1.32,-0.82,56.12,60.36,2.68,.36,ROCK2[0],0)                              // east threshold soffit lip (y 2.68..3.04)
 cleft(-1.42,-0.90,56.18,60.28,3.04,.08)
 ledge(-1.48,-0.78,56.10,60.38,3.12,.30,ROCK2[4],0)                              // cantilevered east limestone arch cornice
 ledge(-1.58,-1.02,56.12,60.32,3.42,.38,ROCK2[1],.01)

 // N10.6 East fin north-east buttress (z >= 60.12: clears LANE <= 60.0 and Amber Forge z <= 58.8) & grounded base boulders
 ledge(-1.18,-0.66,60.16,60.86,Y0,.64,ROCK2[0])
 cleft(-1.14,-0.72,60.20,60.80,.72,.08)
 ledge(-1.20,-0.64,60.14,60.88,.80,.32,ROCK2[3])
 ledge(-1.16,-0.68,60.16,60.84,1.12,.80,ROCK2[1])
 cleft(-1.12,-0.72,60.20,60.78,1.92,.08)
 ledge(-1.22,-0.66,60.12,60.86,2.00,.82,ROCK2[2])
 // Grounded base boulders: every south stone obeys z + max(rx,rz) <= 56.90 & z - max(rx,rz) >= 56.06;
 // every north/east stone obeys z - max(rx,rz) >= 60.08 and clears SD/E, Bolt Crew, Amber Forge, and skull.
 const baseBoulders=[
   // South outer buttress, under-pocket talus, south arch pier & east mouth foot
   [-7.02,56.48,.42,.46,.36,ROCK2[0]],[-6.62,56.56,.34,.32,.30,ROCK2[3]],[-5.96,56.60,.30,.38,.28,ROCK2[1]],
   [-5.48,56.66,.24,.24,.22,ROCK2[0]],[-4.46,56.64,.26,.28,.24,ROCK2[2]],
   [-3.94,56.58,.32,.42,.28,ROCK2[0]],[-3.62,56.64,.24,.28,.22,ROCK2[3]],
   [-1.24,56.56,.34,.40,.30,ROCK2[0]],[-0.92,56.62,.26,.26,.22,ROCK2[3]],
   // North arch pier foot (between SD/E x <= -4.60 and Bolt Crew z >= 60.43)
   [-4.34,60.34,.22,.34,.22,ROCK2[0]],[-4.30,60.88,.24,.42,.24,ROCK2[3]],[-3.90,60.24,.16,.26,.14,ROCK2[1]],
   // North cliff outer talus (z_min >= 61.40, x_min >= -5.98, y_top <= 0.85 << skull 3.50)
   [-5.52,61.82,.42,.48,.38,ROCK2[0]],[-5.64,62.66,.34,.34,.32,ROCK2[3]],[-5.48,63.76,.38,.44,.34,ROCK2[1]],
   [-5.36,65.10,.36,.38,.32,ROCK2[2]],[-5.18,66.08,.32,.30,.28,ROCK2[0]],
   // East fin north-east grounding boulders (z_min >= 60.30)
   [-0.62,60.62,.26,.34,.24,ROCK2[0]],[-1.26,60.52,.22,.26,.20,ROCK2[3]]
 ]
 baseBoulders.forEach(([bx,bz,rx,ry,rz,col],i)=>boulder(bx,bz,rx,ry,rz,col,100+i*7))
 // Upper crown limestone accent boulders (y_top <= 5.00 < S5 ceiling 5.10, clear of skull)
 for(const [bx,by,bz,rx,ry,rz,col,ry2] of [
   [-5.75,4.78,57.15,.58,.22,.52,ROCK2[3],1.1],
   [-5.45,4.76,60.05,.52,.20,.48,ROCK2[4],2.4],
   [-4.45,4.72,56.95,.48,.24,.44,ROCK2[0],.6]
 ])put('stone',bx,by,bz,rx,ry,rz,col,.06,ry2,-.05)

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

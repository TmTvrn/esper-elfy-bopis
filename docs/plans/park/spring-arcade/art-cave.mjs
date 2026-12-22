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
import basaltModUrl from './materials/m04-fossil-understone/m04-understone-basalt-mod-512.webp?inline'
import basaltNormalUrl from './materials/m04-fossil-understone/m04-understone-basalt-normal-gl-512.png?inline'
import basaltRoughUrl from './materials/m04-fossil-understone/m04-understone-basalt-roughness-512.webp?inline'
const PI=Math.PI
const Y0=.08                                   // level 0 deck surface
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const ROCK=['#392543','#47284d','#542f62','#673355']   // charcoal-violet strata, dark enough to frame the lit opening in grey
const ROCK2=['#221832','#361e3c','#502957','#73385f','#8f476c'] // N10 outer layer: deep basalt & weathered limestone ledges
const SEAM='#15121f', UNDER='#1d1a2b', CLEFT='#110e1b'
const HOT='#ffe6b0', AMB='#ffb845', EMB='#ff8a3c'
const LANE=[57.0,60.0]                         // the doorway: do not edit, do not build in it

let understoneBasaltMat
function understoneBasalt(){
 if(understoneBasaltMat)return understoneBasaltMat
 const loader=new T.TextureLoader()
 const load=(url,colorSpace)=>{
   const t=loader.load(url,()=>globalThis.study?.draw?.())
   t.colorSpace=colorSpace;t.wrapS=T.RepeatWrapping;t.wrapT=T.RepeatWrapping;t.anisotropy=4
   return t
 }
 return understoneBasaltMat=new T.MeshStandardMaterial({
   map:load(basaltModUrl,T.SRGBColorSpace),
   normalMap:load(basaltNormalUrl,T.NoColorSpace),
   normalScale:new T.Vector2(.75,.75),
   roughnessMap:load(basaltRoughUrl,T.NoColorSpace),
   roughness:1,metalness:0,vertexColors:true,side:T.DoubleSide
 })
}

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
 // One baked mesh for the mineral cuts, tools and cast, plus single-batch painted
 // contact shadows (RGBA) and additive lantern/crystal glows (+2 draw calls total).
 // Work in plan coordinates throughout. Local u,v faces the visitor; d points out.
 const positions=[],colors=[],inks=new Map()
 const bPos=[],bCol=[],bUv=[]
 const shPos=[],shCol=[],glPos=[],glCol=[]
 const ink=c=>{if(!inks.has(c))inks.set(c,new T.Color(c));return inks.get(c)}
 function tri(a,b,c,i,j=i,k=i){
   for(const [p,col] of [[a,i],[b,j],[c,k]]){
     positions.push(p[0],p[1],-p[2])
     const {r,g,b}=ink(col)
     colors.push(r,g,b)
   }
 }
 // M04b stepped basalt fracture faces: world-aligned 1.2 m repeat (U = -worldX/1.2, V = worldY/1.2)
 function basaltTri(a,b,c,i,j=i,k=i){
   for(const [p,col] of [[a,i],[b,j],[c,k]]){
     bPos.push(p[0],p[1],-p[2])
     bUv.push(-p[0]/1.2,p[1]/1.2)
     const {r,g,b}=ink(col)
     bCol.push(r,g,b)
   }
 }
 const quad=(a,b,c,d,i,j=i)=>{tri(a,b,c,i,i,j);tri(a,c,d,i,j,j)}
 function shTri(a,b,c,ca,aa,cb=ca,ab=aa,cc=ca,ac=aa){
   for(const [p,col,al] of [[a,ca,aa],[b,cb,ab],[c,cc,ac]]){
     shPos.push(p[0],p[1],-p[2])
     const {r,g,b}=ink(col)
     shCol.push(r,g,b,al)
   }
 }
 function shadowDisc(x,y,z,rx,rz,alpha=.54,col='#0c0518',n=14){
   const c=[x,y,z]
   const rim=Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return [x+rx*cos(a),y,z+rz*sin(a)]})
   for(let i=0;i<n;i++)shTri(c,rim[i],rim[(i+1)%n],col,alpha,col,0,col,0)
 }
 function shadowStrip(x0,x1,zIn,zOut,y=.1004,alpha=.5,col='#0c0518'){
   const a=[x0,y,zIn],b=[x1,y,zIn],c=[x1,y,zOut],d=[x0,y,zOut]
   shTri(a,b,c,col,alpha,col,alpha,col,0)
   shTri(a,c,d,col,alpha,col,0,col,0)
 }
 function glTri(a,b,c,ca,ia,cb=ca,ib=ia,cc=ca,ic=ia){
   for(const [p,col,k] of [[a,ca,ia],[b,cb,ib],[c,cc,ic]]){
     glPos.push(p[0],p[1],-p[2])
     const {r,g,b}=ink(col)
     glCol.push(r*k,g*k,b*k)
   }
 }
 function glowDisc(p,rx,ry,d,core,coreI,mid=core,midI=coreI*.36,n=16){
   const ctr=p(0,0,d)
   const mRing=Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return p(rx*.45*cos(a),ry*.45*sin(a),d)})
   const oRing=Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return p(rx*cos(a),ry*sin(a),d)})
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     glTri(ctr,mRing[i],mRing[j],core,coreI,mid,midI,mid,midI)
     glTri(mRing[i],oRing[i],oRing[j],mid,midI,mid,0,mid,0)
     glTri(mRing[i],oRing[j],mRing[j],mid,midI,mid,0,mid,midI)
   }
 }
 function glowCone(x,yTop,z,rTop,yBot,rBot,col,topI,n=12){
   for(let i=0;i<n;i++){
     const a=i*2*PI/n,b=(i+1)%n*2*PI/n
     const t0=[x+rTop*cos(a),yTop,z+rTop*sin(a)],t1=[x+rTop*cos(b),yTop,z+rTop*sin(b)]
     const b0=[x+rBot*cos(a),yBot,z+rBot*sin(a)],b1=[x+rBot*cos(b),yBot,z+rBot*sin(b)]
     glTri(t0,t1,b1,col,topI,col,topI,col,0)
     glTri(t0,b1,b0,col,topI,col,0,col,0)
   }
 }
 function glowBeam(a0,a1,b0,b1,col,topI){
   const midTop=a0.map((v,i)=>(v+a1[i])/2),midBot=b0.map((v,i)=>(v+b1[i])/2)
   glTri(a0,midTop,midBot,col,0,col,topI,col,0)
   glTri(a0,midBot,b0,col,0,col,0,col,0)
   glTri(midTop,a1,b1,col,topI,col,0,col,0)
   glTri(midTop,b1,midBot,col,topI,col,0,col,0)
 }
 const cycle=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*2*PI/n,i))
 function join(a,b,palette,edge,closed=true){
   for(let i=0;i<a.length-(closed?0:1);i++){
     const j=(i+1)%a.length,c=palette[i%palette.length],e=edge?edge[i%edge.length]:c
     tri(a[i],a[j],b[j],c,c,e)
     tri(a[i],b[i],b[j],c,e,edge?edge[(i+1)%edge.length]:palette[(i+1)%palette.length])
   }
 }
 function basaltJoin(a,b,palette,edge,closed=true){
   for(let i=0;i<a.length-(closed?0:1);i++){
     const j=(i+1)%a.length,c=palette[i%palette.length],e=edge?edge[i%edge.length]:c
     const e2=edge?edge[(i+1)%edge.length]:palette[(i+1)%palette.length]
     basaltTri(a[i],a[j],b[j],c,c,e)
     basaltTri(a[i],b[j],b[i],c,e2,e)
   }
 }
 const fan=(p,a,palette,core)=>a.forEach((v,i)=>tri(v,a[(i+1)%a.length],p,palette[i%palette.length],palette[(i+1)%palette.length],core))
 const slate=['#27162f','#57305b','#482555','#321b41','#78345e','#281933','#3f2250']
 const teal=['#12455c','#29a6a8','#143b52','#157a8f','#21566a']
 const mint=['#76ffd8','#33e8d2','#f0fff6','#54f4c2','#00c2c4']
 const gold=['#a14b24','#fdaf26','#ffe782','#d56c14','#ffdc69']
 const fire=['#ff6a0e','#ffca24','#fff7a3','#ff941e']
 const grape=['#4e0f82','#22093f','#7d1ab5','#a622d6','#31074f','#640f9c']
 const candy=['#cf28eb','#8b1fd1','#fff0ff','#e47aff','#861ac8','#ff48ef']
 const orchid=['#db3aff','#7816b8','#ffe8ff','#f494ff','#550d8c','#ff5ef5']
 const iron=['#231731','#613e58','#322245','#20172d','#392840']
 const plane=(x,y,z)=>(u,v,d=0)=>[x-u,y+v,z+d]
 const west=(x,y,z)=>(u,v,d=0)=>[x-d,y+v,z-u]
 function ring(p,r,s,d,n=8,phase=0){
   return cycle(n,a=>p(r*cos(a+phase),s*sin(a+phase),d))
 }
 function bezel(p,r,s,w,d,metal=gold,n=8,depth=.022){
   const a=ring(p,r,s,d,n),b=ring(p,r-w,s-w,d,n)
   join(ring(p,r,s,d-depth,n),a,iron,metal)
   join(a,b,metal,metal)
   join(b,ring(p,r-w,s-w,d-depth,n),metal,iron)
 }
 // Multi-tiered six-sided cut crystal with beveled crown shoulder, crisp specular
 // ridge facets, deep root shadow, and razor-sharp asymmetrical apex.
 function shard(p,x,y,X,Y,r,h=0,pal=grape,tip=candy,n=6){
   const dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||.001
   const ux=-dy/l,uy=dx/l
   const section=(t,w,d)=>cycle(n,a=>p(x+dx*t+ux*w*cos(a),y+dy*t+uy*w*cos(a),h+d+w*.52*sin(a)))
   const root=section(.03,r*.48,-r*.30)
   const belly=section(.52,r*1.04,r*.04)
   const crown=section(.76,r*.74,r*.11)
   const apex=p(X,Y,h+r*.24)
   fan(p(x,y,h-r*.38),root,pal,pal[1]||pal[0])
   join(root,belly,pal,pal)
   join(belly,crown,pal,tip)
   for(let i=0;i<n;i++){
     const bright=i===1||i===2
     const c0=bright?tip[2]:tip[i%tip.length]
     const c1=bright?tip[3%tip.length]:pal[(i+2)%pal.length]
     tri(crown[i],crown[(i+1)%n],apex,c0,c1,tip[2])
   }
 }
 // Expressive slanted diamond eyes with blazing core, faceted amber iris, and
 // overhanging crystalline brow ridges.
 function eyes(p,s=1,brows=true){
   for(const side of [-1,1]){
     const tilt=-side*.34
     const q=(x,y,d)=>{
       const rx=x*cos(tilt)-y*sin(tilt),ry=x*sin(tilt)+y*cos(tilt)
       return p((rx+side*.112)*s,(ry-.004)*s,d*s)
     }
     const outer=cycle(6,a=>q(.068*cos(a),.048*sin(a),.016))
     const inner=cycle(6,a=>q(.046*cos(a),.032*sin(a),.032))
     join(outer,inner,['#b83a00','#ff6e0c','#ff9a1a'],fire)
     fan(q(0,.002,.046),inner,fire,'#ffffd4')
     tri(q(-.022,.008,.052),q(.012,.024,.052),q(.008,-.008,.052),'#ffffff','#fffbe0','#ffe47a')
     if(brows){
       const b0=p(side*.022*s,.056*s,.048*s),b1=p(side*.195*s,.112*s,.042*s),b2=p(side*.142*s,.152*s,.012*s)
       tri(b0,b1,b2,'#260842','#7816b5','#e87bff')
     }
   }
 }
 // Shardling hero & hatchlings: sweeping faceted crystal crown, dramatic curved
 // pincer claws, jagged blazing amber-gold tooth maw, and expressive glowing eyes.
 function crawler(p,s=1,lean=0){
   const q=(x,y,h=0)=>p((x+lean*y)*s,(y-.07*x)*s,h*s)
   // Layered crystal crown: tall sweeping back spires + bold mid-crest + spiky brow horns
   const backCrest=[
     [-.22,.08,-.56,.54,.145,grape,candy],
     [-.10,.10,-.26,.76,.165,grape,orchid],
     [.02,.11,.02,.88,.175,grape,candy],
     [.12,.12,.38,1.08,.225,orchid,candy],
     [.20,.10,.70,.72,.162,grape,orchid],
     [.24,.04,.74,.32,.135,grape,candy]
   ]
   for(const [x,y,X,Y,r,pal,tip] of backCrest)shard(q,x,y,X,Y,r,-.175,pal,tip)
   const frontCrest=[
     [-.16,.14,-.40,.42,.118,orchid,candy],
     [-.02,.18,-.08,.56,.125,grape,orchid],
     [.10,.16,.24,.64,.138,orchid,candy],
     [.22,.12,.48,.46,.116,grape,candy]
   ]
   for(const [x,y,X,Y,r,pal,tip] of frontCrest)shard(q,x,y,X,Y,r,-.075,pal,tip)
   // Sweeping two-segment faceted crystalline pincer arms & bracing spurs
   for(const side of [-1,1]){
     const isEast=side<0
     // Upper shoulder crystal & sweeping forearm
     const shY=isEast?-.08:.06
     shard(q,.16*side,.05,.52*side,shY,.158,-.15,grape,orchid)
     shard(q,.46*side,shY,.78*side,shY-.28,.125,-.075,orchid,candy)
     // Dramatic downward-lunging lower pincer claws framing the floating coupler
     const hipY=isEast?-.06:-.04
     const elbowX=isEast?-.42:.44,elbowY=isEast?-.26:-.20
     const clawX=isEast?-.70:.28,clawY=isEast?-.66:-.72
     shard(q,.14*side,hipY,elbowX,elbowY,.138,-.065,grape,candy)
     shard(q,elbowX*.9,elbowY*.92,clawX,clawY,.142,.015,orchid,candy)
     // Extra flared side cheek spikes
     shard(q,.24*side,-.16,.58*side,-.04,.095,-.12,grape,candy)
   }
   // Faceted crystalline cheek collar framing the grinning geode maw
   const outer=cycle(18,(a,i)=>q((.42+(i%2)*.075)*cos(a),(.32+(i%2)*.078)*sin(a),-.105))
   const rim=cycle(18,(a,i)=>q((.345+(i%2)*.022)*cos(a),(.252+(i%2)*.018)*sin(a),.025+(i%2)*.026))
   const teeth=cycle(18,(a,i)=>q((i%2?.198:.282)*cos(a),(i%2?.126:.206)*sin(a),.048-(i%2)*.01))
   join(outer,rim,grape,orchid)
   join(rim,teeth,gold,fire)
   // Crisp tooth highlight facets catching the inner fire
   for(let i=1;i<18;i+=2){
     const prev=teeth[(i+17)%18],next=teeth[(i+1)%18]
     tri(prev,teeth[i],next,'#ff9b1c','#fff9b8','#ff7c10')
   }
   fan(q(0,0,-.055),teeth,['#1e071a','#0d0415'],'#05020b')
   eyes(q,1,true)
 }
 // Wall-scale adaptation of art-cast's Shardling #8. Two pairs of folded
 // diamond legs, staggered six-prism crest and a honey quartz face opening.
 function wallShardling(p){
   const violet=['#270850','#6214a2','#351274','#9126bb','#4e0876','#330753']
   const edges=['#9221c0','#eb68fb','#ab29d5','#5d1294','#ce43e5','#64069c']
   const flash=['#e668ff','#fff3ff','#a51ebd','#ca48e7','#8b23c8','#fa9cfc']
   // Each section runs across a bent limb. Only the ridge facing the fault
   // catches the hot reflection, leaving a long unlit outer silhouette.
   function prism(rows){
     let last
     for(const [x,y,d,w,h,col] of rows){
       const row=cycle(6,a=>p(x+w*cos(a),y+h*cos(a),d+Math.hypot(w,h)*.45*sin(a)))
       if(last)join(last,row,col,col)
       last=row
     }
   }
   for(const [x,y,w] of [[-.61,.59,.142],[-.37,.86,.146],[.04,.99,.174],[.53,1.16,.185],[.78,.77,.14],[.81,.42,.123]]){
     const dx=w*y,dy=-w*x
     prism([[x*.29,.08,-.16,dx*.48,dy*.48],
            [x*.56,y*.52,-.085,dx,dy,violet],
            [x*.79,y*.74,-.034,dx*.83,dy*.83,edges],
            [x,y,0,0,0,flash]])
   }
   // Rear legs brace against the exposed rock. Forelegs reach past the
   // fracture towards the suspended socket, with a clear gap between tips.
   for(const s of [-1,1]){
     prism([[s*.18,.07,-.11,0,.06],[s*.56,.11,-.05,.034,.136,violet],
            [s*.71,.042,-.02,.092,.072,edges],[s*.82,-.27,.01,0,0,edges]])
     const tip=s<0?-.76:.26
     prism([[s*.21,-.04,-.09,.025,.055],[s*.42,-.13,.002,.056,.11,violet],
            [s*.54,-.233,.04,.142,.046,edges],[s*.535,-.384,.048,.157,-.032,edges],
            [s*.49+tip*.15,-.50,.067,.098,-.018,violet],[tip,s<0?-.665:-.8,.093,0,0,flash]])
     shard(p,s*.12,.08,s*.34,.52,.105,-.036,violet,edges)
   }
   const loop=(x,y,d,w)=>cycle(22,(a,i)=>p(x*cos(a)*(i%2?1:w),y*sin(a)*(i%2?1:w)-.05*cos(a),d))
   const shell=loop(.48,.392,-.068,.84)
   const bevel=loop(.386,.31,.02,.93)
   const goldLip=loop(.348,.27,.043,.96)
   const socket=loop(.296,.214,.063,.93)
   join(shell,bevel,violet,edges)
   join(bevel,goldLip,['#46094d','#7d1594'],['#9f2b12','#d45614'])
   join(goldLip,socket,['#b23d0a','#e0640d'],['#ff930a','#ffda57'])
   fan(p(0,0,.026),socket,['#320915','#130412'],'#090211')
   for(let i=0;i<22;i+=2){
     const a=(i+1)*PI/11
     const tip=p(.235*cos(a),.165*sin(a)-.05*cos(a),.087)
     tri(socket[i],socket[i+1],tip,'#f97609','#ffca23','#fff59e')
     tri(socket[i+1],socket[(i+2)%22],tip,'#ff9933','#ad3912','#ffe950')
   }
   const gaze=(x,y,d)=>p(x,y-.09*x,.068+d)
   eyes(gaze,1.18,false)
   for(const s of [-1,1])glowDisc((x,y,d)=>gaze(x+.13*s,y,d),.107,.094,.06,'#ffad12',.37,'#ff6a17',.11)
 }
 // Deep recessed multi-hue geode cavity: fractured basalt lip, molten amber agate
 // band, 3D emerald-teal-mint druzy crystal ring, and recessed amethyst/starburst core.
 function pocket(p,open){
   let prev
   const bands=[
     [1.08,-.072],
     [.97,.020,slate,slate],
     [.935,.032,gold,fire],
     [.84,-.012,teal,teal],
     [.77,.048,teal,mint],
     [.66,-.018,mint,teal],
     [.55,-.095,teal,['#1d0d2e']],
     [.33,-.135,['#120822'],open?grape:fire]
   ]
   for(const [r,d,edge,inner] of bands){
     const row=cycle(20,(a,i)=>{
       const k=r*(.928+.102*rnd(i+9))+(r===.77&&i%2?.068:0)
       return p(k*cos(a),k*sin(a),d+.012*rnd(i))
     })
     if(prev)join(prev,row,edge,inner)
     prev=row
   }
   fan(p(0,0,-.06),prev,open?grape:fire,open?'#3c0c64':'#fff4b8')
   // Ring of 3D inward-pointing faceted emerald/mint druzy crystal teeth
   for(let i=0;i<12;i++){
     const a=i*2*PI/12+.14,k=.76+.06*rnd(i+23)
     const rx=k*cos(a),ry=k*sin(a)
     const len=.16+.06*rnd(i+41)
     shard(p,rx,ry,rx*(1-len/k),ry*(1-len/k),.072+.02*rnd(i+5),.01,teal,mint,5)
   }
   if(open){
     // Deep recessed amethyst crystal needles behind Shardling + teal-violet cavity bloom
     for(let i=0;i<8;i++){
       const a=i*2*PI/8+.25,r0=.56
       shard(p,r0*cos(a),r0*sin(a),(r0-.22)*cos(a),(r0-.22)*sin(a),.082,-.075,grape,orchid,5)
     }
     glowDisc(p,.92,.88,.025,'#2cf0d4',.16,'#8c24e8',.06,16)
   }else{
     // East bend geode: blazing 3D amber-gold & magenta starburst crystal core
     for(let i=0;i<10;i++){
       const a=i*2*PI/10+.12,L=.34+.16*(i%2)
       const isMag=i%3===1
       shard(p,.05*cos(a),.05*sin(a),L*cos(a),L*sin(a),.085+(i%2)*.022,.025,isMag?grape:gold,isMag?candy:fire,5)
     }
     glowDisc(p,.56,.62,.07,'#ffbe38',.28,'#2cecd2',.09,16)
   }
 }
 // Recess cut into south wall. Every vertex stays strictly outside z=57.0 cart lane.
 const breach=(u,v,d)=>[-4.99-1.055*u,1.391+.95*v-.098*u,56.77+d]
 pocket(breach,true)
 // Displaced wedge-shaped blocks frame the break. Narrow recessed seams
 // between the blocks pick up cyan spill along the inner step only.
 for(let i=0;i<16;i++){
   const angle=i*PI/8,depth=.076+.058*rnd(i+71)
   const point=(a,r,d)=>breach(r*cos(angle+a),r*sin(angle+a),d)
   const crack=(r,d)=>[point(-.184,r,d),point(-.025,r+.04,d+.013),point(.185,r-.051,d)]
   const back=crack(1.18+.09*rnd(i),-.04),cap=crack(1.065,depth),lip=crack(.963,depth+.017)
   basaltJoin(back,cap,iron,slate,false)
   basaltJoin(cap,lip,slate,['#62385e','#433366','#357084'],false)
   join(lip,crack(.92,.012),teal,['#209b99','#61e0b9','#156777'],false)
   if(i%3===1)shard(breach,.99*cos(angle),.99*sin(angle),1.15*cos(angle+.032),1.15*sin(angle+.032),.036,.166,grape,candy,5)
 }
 const main=(u,v,d)=>[-4.98-1.19*u-.48*d,1.55+1.04*v,Math.min(56.976,56.885-.047*u+.46*d)]
 wallShardling(main)
 {
  // two thin mint pulses and chips between the reaching claw and the coupler
  const ringGl=(cx,cy,rx,ry,w,I)=>{const n=16
   for(let i=0;i<n;i++){const a=i*2*PI/n,b=(i+1)*2*PI/n
    const P=(r,t)=>[cx+(rx*r)*cos(t),cy+(ry*r)*sin(t),56.9]
    glTri(P(1,a),P(1,b),P(1-w,b),'#7affdf',I,'#7affdf',I,'#7affdf',0);glTri(P(1,a),P(1-w,b),P(1-w,a),'#7affdf',I,'#7affdf',0,'#7affdf',0)
    glTri(P(1+w,a),P(1+w,b),P(1,b),'#7affdf',0,'#7affdf',0,'#7affdf',I);glTri(P(1+w,a),P(1,b),P(1,a),'#7affdf',0,'#7affdf',I,'#7affdf',I)}}
  ringGl(-4.30,.78,.13,.20,.35,.5);ringGl(-4.20,.74,.09,.14,.35,.4)
  for(const [x,y,z,r,c] of [[-4.12,.98,56.9,.03,'#ffb83c'],[-4.36,1.06,56.9,.022,'#d38bff'],[-4.52,.9,56.9,.028,'#7affdf'],[-4.0,.6,56.9,.02,'#ffb83c'],[-4.27,1.2,56.9,.018,'#ffe27a']])
   put('stone',x,y,z,r,r*1.3,r,c,.3,x*9,.6,true)
 }
 // Four heavy bolted copper-and-gold containment clamps gripping the hero geode rim
 for(const a of [.56,-.14,-.94,2.38]){
   const x=-4.99-.87*cos(a),y=1.391+.83*sin(a)-.1*cos(a)
   B(x,y,56.904,.285,.132,.088,'#bf642a',0,0,-a,true)
   B(x,y+.046,56.95,.255,.018,.016,'#ffd06e',0,0,-a,true)
   B(x,y-.042,56.948,.245,.014,.014,'#8b3f1c',0,0,-a)
   for(const off of [-.068,.068]){
     const bx=x+off*cos(a),by=y-off*sin(a)
     fan([bx,by,56.97],ring(plane(bx,by,56.955),.032,.032,0,6),gold,'#fff2ac')
   }
 }
 // Low induction coupler pedestal & hovering hex ring (strictly z <= 56.96).
 function coupler(p,r){
   const f=(u,v,d)=>p(u*r,v*r,d*r)
   bezel(f,1,.99,.3,0,candy,6,.31)
   bezel(f,.707,.704,.09,.011,mint,6,.13)
   for(const a of [0,PI,PI/2]){
     const t=(u,v,d)=>f(u+.958*cos(a),v+.892*sin(a),d)
     const pin=ring(t,.225,.221,.073,6)
     join(ring(t,.225,.221,-.19,6),pin,gold,fire)
     fan(t(0,0,.103),pin,fire,'#ffd769')
   }
 }
 const sx=-4.439
 const base=(u,v,d)=>[sx+u,d,Math.min(56.96,56.82+v*.32)]
 for(const [y,r,h,k,inks] of [[.084,.34,.175,.30,iron],[.175,.30,.28,.245,gold],[.28,.245,.306,.22,iron]]){
   join(ring(base,r,r,y,10),ring(base,k,k,h,10),inks,inks)
 }
 // Four armored golden buttress feet + glowing amber core slot on the pedestal base
 for(const a of [.35,1.15,2.0,2.8]){
   const fx=sx+.28*cos(a),fz=Math.min(56.93,56.82+.11*sin(a))
   B(fx,.182,fz,.078,.185,.072,'#e38f25',0,a,0,true)
   B(fx,.245,fz,.062,.024,.062,'#ffe78a',0,a,0,true)
 }
 B(sx,.195,56.915,.11,.088,.024,'#ff8c1a',0,0,0,true)
 B(sx,.195,56.929,.068,.048,.014,'#fff49e',0,0,0,true)
 fan(base(0,0,.314),ring(base,.224,.224,.306,10),mint,'#f2fff8')
 coupler((u,v,d)=>[sx-.861*u-.42*d,.625+v,Math.min(56.96,56.895-.22*u+.55*d)],.168)
 for(const [y,r] of [[.362,.182],[.445,.282]])join(ring(base,r,r,y,16),ring(base,r+.015,r+.015,y+.007,16),mint,mint)
 // Hovering cyan magnetic levitation halo & beam under the coupler
 glowDisc((u,v,d)=>[sx+u,.33+d,Math.min(56.96,56.84+v*.45)],.36,.36,0,'#58ffec',.36,'#1cd4d4',.12,16)
 glowDisc((u,v,d)=>[sx+u,.625+v,56.895+d],.28,.28,0,'#5cfff0',.22,'#c842ff',.08,14)
 glowCone(sx,.54,56.84,.12,.31,.24,'#38f5e0',.16,10)
 for(let i=0;i<9;i++)put('stone',sx+(.27+rnd(i)*.086)*(i%2?1:-1),.4+rnd(i+16)*.418,56.935,.023,.034,.023,i%3?'#bd88e6':'#7affdf',.28,i,.7,true)
 // Armored floor power cable snaking from induction pedestal westward into south rock
 for(let i=0;i<6;i++){
   const x0=-4.68-i*.24,z0=56.88-.022*Math.sin(i*1.1)
   B(x0,.122,z0,.26,.046,.046,'#241934',0,.08*Math.cos(i),0)
   B(x0,.124,z0,.056,.064,.064,'#ff7a24',0,.08*Math.cos(i),0,true)
 }
 // Overhead cyan crystal fault in folded cavern layers (strictly y >= 2.65 over lane).
 const fault=[[-6.8,57.42],[-6.15,57.94],[-5.72,57.82],[-5.45,58.61],[-4.94,58.86],[-4.69,59.49],[-4.21,59.63]]
 let last,edge
 for(const [mix,yRoof,inks] of [[-1,2.76,slate],[-.61,2.665,slate],[-.29,2.69,slate],[-.11,2.655,teal],[-.043,2.688,mint],[.036,2.72,['#f2fff6','#58fff0']],[.135,2.668,teal],[.43,2.71,slate],[.7,2.655,slate],[1,2.76,slate]]){
   const row=fault.map(([x,z],i)=>[x,yRoof+.036*rnd(i+mix),z+Math.abs(mix)*((mix<0?56.71:60.41)-z)])
   if(last)join(last,row,edge,inks,false)
   last=row;edge=inks
 }
 // Faceted 3D cyan crystal ridges along the fault fissure + subtle volumetric light shafts
 for(let i=0;i<fault.length-1;i++){
   const [x0,z0]=fault[i],[x1,z1]=fault[i+1]
   const xm=(x0+x1)/2,zm=(z0+z1)/2
   const pFault=(u,v,d)=>[xm+u,2.705+d,zm+v]
   const dir=i%2?1:-1
   shard(pFault,-.12,.04*dir,.16,-.06*dir,.055,-.025,teal,mint,5)
   if(i>=2&&i<=4){
     glowDisc((u,v,d)=>[xm+u,2.67+d,zm+v],.42,.34,0,'#54ffec',.18,'#18b8c4',.06,12)
   }
 }
 // Delicate diagonal volumetric cyan sunbeam shafts descending from the overhead fault
 glowBeam([-5.58,2.68,58.48],[-5.08,2.68,58.82],[-4.62,1.18,58.28],[-4.12,1.18,58.62],'#4cf5e6',.072)
 glowBeam([-5.12,2.68,58.86],[-4.76,2.68,59.22],[-4.35,1.35,58.68],[-3.98,1.35,59.04],'#6effef',.058)
 // Rhythmic overhead cavern steel-and-strata ribs with glowing amber ceiling light troughs
 // Every beam bottom stays strictly y >= 2.66 (>= 2.58 m clear headroom above Y0).
 const ribXs=[-4.0,-3.15,-2.25,-1.35]
 for(let r=0;r<ribXs.length;r++){
   const rx=ribXs[r],isMain=r===0
   B(rx,2.735,58.50,isMain?.46:.28,.14,3.08,'#231528')
   B(rx,2.668,58.50,isMain?.50:.31,.018,3.10,'#3a2542')
   // Riveted bronze side flanges outside the 3.0 m lane
   for(const zf of [56.94,60.06]){
     B(rx,2.73,zf,isMain?.48:.30,.155,.065,'#8e4e27')
     B(rx-.10,2.73,zf,.042,.042,.078,'#ffcf6b',0,0,0,true)
   }
   // Recessed glowing amber ceiling light slots on the main and second ribs
   if(r<2){
     const count=r===0?4:3,span=r===0?.60:.76,zStart=r===0?57.6:57.74
     for(let i=0;i<count;i++){
       const z=zStart+i*span
       const xf=rx-(isMain?.24:.15)
       B(xf,2.722,z,.062,.118,r===0?.522:.58,'#96522e')
       B(xf-.041,2.722,z,.028,.078,r===0?.449:.50,'#ffa020',0,0,0,true)
       B(xf-.056,2.719,z,.008,.042,r===0?.397:.44,'#fff082',0,0,0,true)
       glowDisc((u,v,d)=>[xf-.07-d,2.715+v,z+u],.32,.14,0,'#ffae33',r===0?.24:.16,'#ff6a14',.06,10)
     }
   }
 }
 // Warm recessed amber ceiling light bays between ribs #1 and #2 (y = 2.755)
 for(const z of [57.65,58.50,59.35]){
   B(-3.58,2.765,z,.38,.024,.56,'#9b5126')
   B(-3.58,2.752,z,.30,.016,.48,'#ffad26',0,0,0,true)
   B(-3.58,2.744,z,.20,.010,.38,'#fff299',0,0,0,true)
   glowCone(-3.58,2.74,z,.18,1.95,.55,'#ffa630',.085,10)
 }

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

 // Chisel planes crossing the courses of masonry. Recesses leave the two mineral
 // cuts, fixture mark and workshop tools clear. Angled end walls read on the return.
 function crag(p,w,h,cols,rows,seed,emit=join){
   let previous
   for(let j=0;j<=rows;j++){
     const verts=[]
     for(let i=0;i<=cols;i++){
       const id=seed+j*(cols+1)+i
       const u=i+(i&&i<cols?.67*(rnd(id)-.5):0)
       const v=j+(j&&j<rows?.86*(rnd(id+7)-.5):0)
       verts.push(p(w*u/cols,h*v/rows,.013+rnd(id+14)*.049))
     }
     if(previous)emit(previous,verts,slate.slice(j%4),j%2?slate:slate.slice(2),false)
     previous=verts
   }
 }
 crag(plane(-5.903,.081,56.914),1.12,2.705,4,6,5,basaltJoin)
 crag(plane(-3.87,.081,56.911),.276,2.62,2,7,16,basaltJoin)
 crag(plane(-4.129,2.314,56.926),1.78,.398,6,2,69,basaltJoin)
 crag(plane(-4.93,.084,56.913),.983,.355,4,2,55,basaltJoin)
 crag(west(-4.538,.082,61.32),1.28,2.66,3,6,82)
 crag(west(-4.561,1.64,60.074),.794,1.056,3,4,43)
 crag((u,v,d)=>[-4.7-u,.086+v,61.337-d],2.305,2.615,5,5,5)
 // Bespoke cantilevered mineral specimen ledges & 5-spike multi-hue crystal clusters
 // Strictly outside z in [57.0, 60.0] and well clear of the Fossil Dig skull.
 const specimenLedges=[
   [-5.974,1.845,56.89,.28,false,'#3cf0df',teal,mint,grape,candy],     // south upper teal/amethyst
   [-6.22,.44,56.85,.34,false,'#ee4cff',grape,orchid,orchid,candy],    // south lower magenta outcrop
   [-5.10,1.34,61.18,.31,true,'#3cf0df',teal,mint,grape,candy],        // north lower cyan/violet shelf
   [-5.16,2.20,61.18,.29,true,'#ff4ce6',grape,orchid,orchid,candy]     // north upper magenta shelf
 ]
 for(const [x,y,z,size,isNorth,gCol,p0,t0,p1,t1] of specimenLedges){
   const q=isNorth?west(x,y,z):plane(x,y,z)
   // Sculpted 2-tier cantilevered angular basalt-violet specimen bracket
   const topL=ring((u,v,d)=>q(u,v-.035,d),.24,.055,.065,6)
   const botL=ring((u,v,d)=>q(u,v-.17,d),.14,.04,-.045,6)
   join(botL,topL,slate,slate)
   fan(q(0,-.02,.04),topL,slate,'#6b3469')
   // Five fanned faceted crystal spikes (tall center + asymmetric flankers + front chips)
   const spikes=[
     [-.68,.78,.20,p1,t1,-.02],
     [-.34,1.12,.22,p0,t0,.01],
     [.02,1.42,.25,p0,t0,.03],
     [.38,1.06,.21,p1,t1,.01],
     [.70,.72,.18,p0,t0,-.02]
   ]
   for(const [sx_,sy_,sr,pal,tip,hd] of spikes){
     shard(q,sx_*size*.18,-.02,sx_*size*.76,sy_*size,sr*size,hd,pal,tip,5)
   }
   glowDisc((u,v,d)=>q(u,v+size*.52,d),size*1.15,size*1.2,.05,gCol,.22,gCol,.07,12)
 }
 // Long, staggered paving joints, brass riveted edge rails, and flush inspection cover.
 pad([-6.95,57.05,3.0,2.95],Y0+.005,.012,'#2c2035')
 const tile=['#31223d','#4d3756','#3f2c4b','#352341','#503759']
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   const x=-7.64+i*.772,z=56.99+j*.761
   const p=(u,v)=>[x+u,.099,z+v]
   const a=.012+.12*rnd(i*31+j),b=.023+.09*rnd(i+j*13+70)
   const row=[[a,.006],[.765-b,.006],[.765,b],[.765,.755-a],[.765-a,.755],[b,.755],[.007,.755-b],[.007,a]].map(([u,v])=>p(u,v))
   const c=tile[(i+j*3)%tile.length]
   fan(p(.375,.382),row,[c],tile[(i*3+j)%tile.length])
   quad(row[0],row[1],p(.762-b,.012),p(a,.012),'#6f4e68',c)
 }
 for(const z of [57.075,59.195]){
   B(-4.671,.101,z,5.84,.002,.034,'#c97b3f',0,0,0,true)
   for(let r=0;r<15;r++)B(-7.42+r*.39,.103,z,.018,.002,.018,'#ffe8a1',0,0,0,true)
 }
 B(-4.531,.101,58.123,.505,.003,.385,'#a46633')
 B(-4.531,.102,58.123,.478,.003,.358,'#e0a55e')
 B(-4.531,.104,58.123,.432,.002,.314,'#352542')
 for(const x of [-4.701,-4.361])for(const z of [58.01,58.236])B(x,.105,z,.022,.002,.022,'#ffe8a1',0,0,0,true)
 // Painted contact shadows grounding walls, benches, pedestal, boulders, and rock fin (zero obstruction)
 shadowStrip(-7.15,-3.65,56.82,57.32,.1004,.58)
 shadowStrip(-3.65,-1.00,57.02,57.88,.1004,.56)
 shadowStrip(-5.26,-4.58,59.24,58.88,.1004,.54)                                 // UNDERSTONE south end shadow
 shTri([-5.22,.1004,59.22],[-5.22,.1004,61.28],[-5.72,.1004,61.28],'#0c0518',.58,'#0c0518',.58,'#0c0518',0)
 shTri([-5.22,.1004,59.22],[-5.72,.1004,61.28],[-5.72,.1004,59.22],'#0c0518',.58,'#0c0518',0,'#0c0518',0)
 shadowStrip(-4.58,-3.72,60.02,59.58,.1004,.48)
 shadowDisc(-4.44,.1005,56.86,.56,.42,.64)                                      // induction coupler pedestal
 shadowDisc(-2.55,.1005,57.42,1.15,.52,.58)                                     // east workshop bench
 shadowDisc(-1.22,.1005,59.68,.72,.68,.55)                                      // east bend rock fin
 shadowDisc(-4.53,.1004,58.12,.32,.25,.28)                                      // floor hatch seam
 for(const [bx,bz,br] of [[-7.0,56.5,.55],[-6.1,56.62,.58],[-5.2,56.6,.42],[-3.94,56.6,.42],[-1.24,56.58,.44]]){
   shadowDisc(bx,.1005,bz,br,br*.82,.52)
 }
 for(const [x,z,r] of [[-7.5,58.3,1.45],[-5.6,58.3,1.2],[-2.6,58.8,1.25]]){
   const glow=new T.Mesh(disc,pool())
   glow.rotation.x=-PI/2;glow.position.copy(V(x,Y0+.027,z));glow.scale.setScalar(r)
   groups.cave0.add(glow)
 }
 // Neck, spun shade, copper rim, protective iron cage ribs, cut-glass drop & warm glow halo/cone.
 function lantern(x,y,z,top,coneBot=.95,coneR=.92){
   const p=(u,v,d)=>[x+u,y+d,z+v]
   const section=(r,h)=>ring(p,r,r,h,8)
   let prev=section(.031,top-y)
   for(const [r,h,c] of [[.031,.133,gold],[.079,.098,iron],[.079,.069,gold],[.168,.002,iron],[.168,-.016,gold],[.062,.009,fire],[.058,-.058,['#fffed1']],[.024,-.108,fire]]){
     const here=section(r,h)
     join(prev,here,c,c)
     prev=here
   }
   fan(p(0,0,-.12),prev,fire,'#fff8c9')
   // Four slim forged-iron lamp guard cage ribs around the glowing drop
   for(let i=0;i<4;i++){
     const a=i*PI/2+.38,cx=cos(a),cz=sin(a)
     quad(p(.082*cx,.082*cz,-.012),p(.088*cx,.088*cz,-.012),p(.052*cx,.052*cz,-.118),p(.046*cx,.046*cz,-.118),'#1e1328','#3a2540')
   }
   // Warm barn-lantern additive bulb halo (both east-west & north-south planes) + soft downward light cone
   glowDisc((u,v,d)=>[x+d,y-.06+v,z+u],.38,.36,0,'#ffcc55',.38,'#ff7a18',.12,14)
   glowDisc((u,v,d)=>[x+u,y-.06+v,z+d],.38,.36,0,'#ffcc55',.32,'#ff7a18',.10,14)
   glowCone(x,y-.04,z,.14,coneBot,coneR,'#ffaa33',.115,12)
 }
 lantern(-5.981,2.304,56.808,2.665,.65,.88)
 lantern(-4.897,2.265,59.462,2.646,1.08,1.02)
 lantern(-2.581,2.273,57.448,2.717,.88,1.05)
 function hose(points){
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i]
     const line=(t)=>a.map((v,j)=>v+t*(b[j]-v))
     const span=(t,u,r,c)=>{
       const v=V(...line(u)).sub(V(...line(t))),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize())
       B(...line((t+u)/2),r,v.length(),r,c,q)
     }
     span(-.025,1.025,.048,'#241934')
     span(.155,.265,.067,'#ff7825')
   }
 }
 hose([[-6.49,2.695,60.07],[-5.71,2.494,60.135],[-5.18,2.456,60.06],[-4.897,2.58,59.462],[-4.61,2.67,59.377],[-4.21,2.68,59.22]])
 hose([[-6.19,2.724,57.443],[-5.487,2.673,57.585],[-4.749,2.695,57.348],[-4.001,2.686,57.235],[-3.646,2.665,57.34],[-3.256,2.497,57.346],[-2.564,2.414,57.442]])
 // Hexagonal ceiling crystal junction box with dual magenta-and-gold crystal star & corner bolts
 const junction=(u,v,d)=>[-5.32-d,2.687+.246*v-d*.175,57.62-u]
 bezel(junction,.272,.215,.052,.052,gold,6,.085)
 fan(junction(0,0,.027),ring(junction,.23,.178,.023,6),iron,'#5a1d68')
 fan(junction(0,0,.054),cycle(12,(a,i)=>junction((i%2?.088:.185)*cos(a+PI/12),(i%2?.088:.185)*sin(a+PI/12),.036)),candy,'#ff8fff')
 fan(junction(0,0,.072),cycle(12,(a,i)=>junction((i%2?.062:.148)*cos(a),(i%2?.062:.148)*sin(a),.045)),fire,'#fffce0')
 for(let i=0;i<6;i++){
   const a=i*PI/3,ju=.242*cos(a),jv=.19*sin(a)
   fan(junction(ju,jv,.064),ring((u,v,d)=>junction(ju+u,jv+v,d),.022,.018,.052,6),gold,'#fff2a8')
 }
 glowDisc(junction,.36,.30,.075,'#ffba44',.26,'#d83cff',.10,14)
 crawler(west(-5.493,2.556,60.107),.19,-.197)
 eyes(west(-5.252,2.424,61.191),.52,false)
 // Brass-slotted amber tool wall with a fork wrench, jointed pliers, pin hammer,
 // a jeweller's ring gauge and a clamp. Inset shadows sit just behind each tool.
 B(-2.8,1.72,57.02,2.3,1.2,.06,'#211526')
 B(-2.8,1.72,57.061,2.208,1.121,.04,'#d47833',0,0,0,true)
 quad([-3.887,1.182,57.083],[-1.71,1.182,57.083],[-1.71,2.257,57.083],[-3.887,2.257,57.083],'#ab4931','#ffc35d')
 for(let i=0;i<19;i++)for(let j=0;j<9;j++){
   const p=plane(-3.791+i*.11,1.233+j*.119,57.085)
   tri(p(-.009,.008),p(.009,.008),p(0,-.01),'#71352a')
 }
 const tool=(x,y,w,h,c,rz=0)=>{
   B(x-.01,y-.021,57.09,w+.012,h+.01,.009,'#733027',0,0,rz,true)
   B(x,y,57.132,w,h,.062,c,0,0,rz)
 }
 const steel='#a99bb3'
 tool(-2.036,1.681,.068,.632,steel)
 for(const s of [-1,1]){
   tool(-2.036+s*.053,1.948,.1,.093,steel,-s*.71)
   tool(-2.036+s*.096,2.027,.062,.163,steel)
   tool(-2.49+s*.072,1.574,.056,.437,'#df3520',s*.22)
   tool(-2.49+s*.044,1.943,.047,.262,'#5c5067',-s*.23)
   tool(-3.474+s*.079,1.827,.063,.316,'#20162f',s*.184)
   tool(-3.474+s*.117,1.587,.074,.193,'#ffb322',-s*.29)
 }
 tool(-2.49,1.811,.113,.116,steel,.77)
 tool(-2.964,1.714,.058,.636,'#3d2032',.104)
 tool(-2.999,2.036,.308,.096,steel,.104)
 tool(-3.474,1.516,.056,.203,'#fe8423')
 bezel(plane(-3.475,2.109,57.175),.11,.11,.033,0,iron)
 // The old working surface, now fitted out on both long edges.
 B(-2.55,.84,57.4,2.0,.08,.62,'#eba660')
 B(-2.55,.879,57.405,1.924,.008,.548,'#613950')
 for(const x of [-3.45,-1.65])for(const z of [57.18,57.62]){
   B(x,.446,z,.082,.731,.082,'#30213c')
   B(x,.114,z,.132,.064,.124,'#171229')
   B(x,.721,z,.108,.074,.105,'#c16b2d')
 }
 for(let r=0;r<2;r++){
   const y=.26+r*.258
   B(-2.55,y,57.4,1.89,.059,.56,'#402947')
   B(-2.55,y+.119,57.412,1.7,.18,.24,'#18102a')
   for(let j=0;j<7;j++){
     const x=-3.236+j*.229
     B(x,y+.114,57.587,.178,.167,.183,(r?['#bc4ed7','#5ccdcc','#e5a937']:['#f86a22','#b72d35'])[j%(r?3:2)])
     B(x,y+.131,57.687,.092,.055,.019,'#291b36')
   }
 }
 // Alloy anvil and a hot blank under the punch.
 B(-2.102,.962,57.421,.376,.153,.269,'#3c3453')
 B(-2.102,1.064,57.421,.205,.102,.211,steel)
 B(-2.102,1.134,57.421,.413,.071,.224,'#34263e')
 put('stone',-2.102,1.185,57.421,.117,.047,.078,EMB,.04,.2,.11,true)
 // An articulated porcelain service hand under repair in a cobalt vise.
 B(-3.217,.928,57.47,.393,.089,.324,'#242056')
 B(-3.217,1.048,57.47,.247,.184,.215,'#554387')
 for(const z of [57.364,57.57])B(-3.217,1.143,z,.281,.119,.056,steel)
 B(-3.008,1.175,57.474,.403,.122,.161,'#773b27',0,0,.251)
 B(-2.772,1.245,57.476,.205,.176,.241,'#f04925',0,0,.358)
 for(let j=0;j<4;j++){
   const z=57.387+.061*j,h=.032*Math.sin(j)
   B(-2.641,1.307+h,z,.128,.055,.053,'#fff2c0',0,0,.69)
   B(-2.587,1.358+h,z,.043,.044,.052,'#df832a')
   B(-2.539,1.406+h,z,.109,.048,.047,'#fff1dd',0,0,.85)
   B(-2.496,1.452+h,z,.041,.049,.044,'#7fffd6',0,0,.849,true)
 }
 B(-2.711,1.353,57.612,.066,.153,.071,'#f8dba2',0,0,-.34)
 B(-2.855,1.23,57.571,.103,.108,.028,'#ffb617',0,0,.234)
 for(let i=0;i<8;i++)put('stone',-2.096+.286*(rnd(i)-.5),1.24+.354*rnd(i+2),57.492+sin(i)*.078,.016,.024,.012,i%3?AMB:HOT,i,.23,.32,true)

 // SD/E keeps its geode stock, bin footprint, and native four-pebble mark.
 // Clip the new drawer bank to the skin, and use the free end for the demo.
 const bronze='#df8431'
 B(-5.209,.554,60.25,.023,.938,1.996,'#241830')
 B(-4.905,.551,59.246,.599,.934,.017,'#382450')
 B(-5.222,1.018,60.25,.052,.079,2.01,'#ffe5ae')
 B(-4.901,1.02,59.242,.608,.078,.023,'#fbd995')
 B(-4.901,1.081,60.799,.565,.024,.895,'#57815b')
 for(let j=0;j<4;j++){
   const z=59.542+j*.472
   for(const y of [.321,.703]){
     B(-5.228,y,z,.021,.345,.438,'#874021')
     B(-5.242,y+.017,z,.021,.297,.42,j%2?'#f59825':'#feaf37')
     B(-5.256,y+.093,z,.015,.078,.225,'#52243a')
     B(-5.272,y+.108,z,.039,.033,.224,'#ffce65',0,0,0,true)
   }
   B(-5.235,.921,z,.042,.019,.328,'#87516b')
 }
 for(const z of [59.298,61.202]){
   B(-5.231,.528,z,.039,.896,.088,'#493466')
   B(-5.231,1.019,z,.074,.11,.096,bronze)
   B(-5.228,.151,z,.089,.131,.126,'#211628')
   for(const y of [.21,.828,1.027])fan([-5.296,y,z],ring(west(-5.278,y,z),.026,.026,0,6),gold,'#fad664')
 }
 for(const y of [.29,.846])B(-4.905,y,59.212,.442,.049,.048,bronze)
 // Thin, shared label atlas for the enamel plate and the two kit headers.
 const labels=document.createElement('canvas');labels.width=512;labels.height=192
 const pen=labels.getContext('2d')
 pen.textAlign='center';pen.textBaseline='middle'
 function letters(t,x,y,size,max,c){
   pen.save();pen.translate(x,y);pen.transform(1,0,-.198,1,0,0)
   pen.font='900 '+size+'px sans-serif'
   pen.lineWidth=8;pen.strokeStyle='#270f29';pen.strokeText(t,0,3,max)
   pen.fillStyle=c;pen.fillText(t,0,0,max);pen.restore()
 }
 letters('UNDERSTONE',256,54,88,475,'#fff0bf')
 letters('BOLT',105,142,80,187,'#ffd336')
 letters('CREW',345,142,80,266,'#ffefaf')
 const texture=new T.CanvasTexture(labels);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 const type=new T.MeshBasicMaterial({map:texture,alphaTest:.32})
 function label(x,y,z,w,h,first){
   const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv
   for(let i=0;i<4;i++)uv.setY(i,(first?.45:0)+uv.getY(i)*(first?.55:.45))
   const decal=new T.Mesh(geo,type)
   decal.position.copy(V(x,y,z));decal.rotation.y=-PI/2;groups.cave0.add(decal)
 }
 // Maker's medallion stays visible over the chamfered plaque.
 const med=west(-4.936,1.99,60.25)
 bezel(med,.286,.286,.026,.014,gold,12,.048)
 B(-4.964,1.737,60.25,.163,.097,.116,'#643342')
 const maker=west(-5.122,1.739,60.25)
 const cut=(w,h,d)=>[[w,h-.071],[w-.089,h],[-w+.089,h],[-w,h-.071],[-w,-h+.071],[-w+.089,-h],[w-.089,-h],[w,-h+.071]].map(([u,v])=>maker(u,v,d))
 const edgePlate=cut(.693,.103,.013),centerPlate=cut(.665,.089,.016)
 join(cut(.693,.103,-.119),edgePlate,iron,gold)
 join(edgePlate,centerPlate,gold,fire)
 fan(maker(0,0,.018),centerPlate,['#47122d','#95293d'],'#611825')
 label(-5.148,1.737,60.25,1.184,.177,true)
 for(const side of [-1,1])fan(maker(.619*side,0,.044),ring(west(-5.147,1.739,60.25-.619*side),.022,.022,0,6),gold,'#ffe69a')
 // Windowed clip fronts with grippers, pins and a sample geode in each tray.
 for(let k=0;k<2;k++){
   const z=59.5625+k*.515,c=k?'#404ab1':'#189077'
   B(-5.208,1.345,z,.028,.517,.49,c,0,0,0,true)
   B(-4.981,1.608,z,.461,.018,.488,c)
   B(-4.981,1.351,z-.244,.461,.498,.014,c)
   B(-5.224,1.282,z,.014,.283,.422,'#201534')
   B(-5.225,1.514,z,.015,.115,.454,'#261d45')
   label(-5.242,1.516,z,.448,.101,false)
   for(const s of [-1,1]){
     const zz=z+s*.139
     B(-5.248,1.291,zz,.034,.171,.044,'#ffc737',s*.503,0,0,true)
     B(-5.242,1.346,zz-s*.067,.027,.124,.044,'#df7b20',-s*1.01,0,0,true)
     B(-5.264,1.314,zz,.021,.044,.043,'#efe1ac')
     B(-5.251,1.216,zz-s*.043,.033,.041,.089,'#ff7528')
   }
   shard(west(-5.258,1.271,z),0,-.092,.034,.112,.066,0,k?grape:teal,k?candy:mint)
 }
 // Twin Claws. The open knuckles and hex centre read through from the aisle.
 const clawZ=60.598
 for(const s of [-1,1]){
   const z=clawZ+s*.173
   B(-5.022,1.123,z,.215,.061,.118,'#151628')
   B(-5.022,1.184,z,.137,.094,.092,'#3749ab')
   B(-5.028,1.291,z+s*.011,.071,.212,.066,'#ffc122',s*.263,0,0,true)
   B(-5.039,1.448,z-s*.021,.067,.214,.063,'#ffbc1f',-s*.671,0,0,true)
   B(-5.12,1.449,z-s*.071,.112,.168,.036,'#302034',s*.184)
   for(const [h,d] of [[1.199,.154],[1.384,.208],[1.515,.083]]){
     const j=west(-5.084,h,clawZ+s*d)
     bezel(j,.041,.041,.018,.03,iron,6)
     fan(j(0,0,.036),ring(j,.022,.022,.028,6),gold,HOT)
   }
 }
 coupler(west(-5.189,1.351,clawZ),.098)
 // Sulkstone, compactly posed with lichen, a leather tool belt with tucked wrench, and a winding key.
 const rockZ=61.064
 for(const s of [-1,1]){
   put('stone',-5.038,1.154,rockZ+s*.078,.108,.093,.072,'#58445a',.1,.2,.04)
   put('stone',-5.057,1.279,rockZ+s*.138,.079,.097,.051,'#735969',.3,.21,.2)
 }
 put('stone',-4.981,1.359,rockZ,.174,.205,.173,'#86757b',.18,.213,.1)
 put('stone',-5.117,1.318,rockZ,.082,.074,.141,'#735762',.21,-.151,.2)
 for(const side of [-1,1]){
   B(-5.141,1.41,rockZ+side*.058,.024,.039,.092,'#200d23',side*.28)
   B(-5.157,1.409,rockZ+side*.058,.016,.022,.056,'#ffd966',side*.28,0,0,true)
   B(-5.168,1.409,rockZ+side*.043,.011,.02,.012,'#18152a')
 }
 for(let i=0;i<10;i++)put('stone',-5.08+rnd(i)*.095,1.50+.036*rnd(i+1),rockZ+.052*(rnd(i+8)*2-1),.034,.024,.038,i%3?'#97b32a':'#d9c43a',0,i,.32)
 B(-5.113,1.234,rockZ,.082,.061,.274,'#af291a')
 B(-5.162,1.234,rockZ,.033,.049,.07,bronze)
 // Mini silver wrench tucked into Sulkstone's belt pouch
 B(-5.166,1.258,rockZ+.072,.016,.092,.024,'#cfd4e3',.18,0,0)
 B(-5.168,1.305,rockZ+.080,.016,.026,.042,'#eef2ff',.18,0,0)
 B(-5.173,1.21,60.88,.036,.238,.033,bronze)
 bezel(west(-5.192,1.34,60.88),.068,.068,.026,0,gold,8,.038)
 // Cutting-mat grid lines, purple & orange parts sprue trays, brass tool cup (strictly z >= 60.35 on SD/E counter)
 for(let i=0;i<=6;i++){
   const gx=-5.16+i*.085
   quad([gx,1.095,60.37],[gx+.004,1.095,60.37],[gx+.004,1.095,61.22],[gx,1.095,61.22],'#87b58a')
 }
 for(let j=0;j<=8;j++){
   const gz=60.38+j*.102
   quad([-5.16,1.095,gz],[-4.65,1.095,gz],[-4.65,1.095,gz+.004],[-5.16,1.095,gz+.004],'#87b58a')
 }
 // Purple & orange sprue trays + brass screwdriver cup on the cutting mat
 for(const [tx,tz,tc,nc] of [[-5.10,60.75,'#a634de','#e28aff'],[-5.06,60.45,'#ea5c1a','#ffba4a']]){
   B(tx,1.101,tz,.14,.014,.16,tc)
   B(tx,1.109,tz,.118,.006,.138,'#261835')
   for(let i=0;i<2;i++)for(let j=0;j<3;j++)B(tx-.028+i*.056,1.113,tz-.042+j*.042,.034,.012,.026,nc,0,0,0,true)
 }
 const cup=(u,v,d)=>[-5.11+u,1.096+d,60.60+v]
 join(ring(cup,.034,.034,0,8),ring(cup,.040,.040,.076,8),gold,fire)
 fan(cup(0,0,.074),ring(cup,.036,.036,.074,8),iron,'#190f24')
 B(-5.105,1.182,60.594,.010,.085,.010,'#d4d9e8',.22,0,-.18)
 B(-5.118,1.186,60.612,.010,.092,.010,'#e8edf7',-.16,0,.22)
 B(-5.120,1.218,60.616,.016,.028,.016,'#ff6e20',-.16,0,.22)
 // Tabletop contact shadows grounding UNDERSTONE counter props & east workshop tools
 shadowDisc(-5.02,1.096,rockZ,.22,.22,.48)
 shadowDisc(-5.17,1.096,60.88,.08,.08,.40)
 shadowDisc(-5.03,1.096,60.42,.15,.10,.45)
 shadowDisc(-5.03,1.096,60.77,.15,.10,.45)
 shadowDisc(-5.11,1.096,60.60,.06,.06,.42)
 shadowDisc(-2.10,.885,57.42,.26,.19,.50)
 shadowDisc(-3.22,.885,57.47,.26,.22,.50)
 // Small sorted parts on the end ledge.
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)B(-4.749+i*.041,1.105,60.632+j*.049,.032,.021,.037,j?bronze:'#ae4edd')

 // ===== The bend & stepped strata arch framing the tunnel exit toward the illuminated workshop beyond.
 // Rock fin stands inside S5 (x -1.46..-0.84), shuts only the north end of the sightline, leaving z 57.0..58.5 open.
 const th=PI/2-.4, FX=-1.15, FZ=59.8, FT=.34   // FZ was 59.25; moved north to clear the art3 Amber Forge (z to 58.8)
 let yf=Y0
 ;[.5,.4,.55,.35,.5,.45].forEach((t,i)=>{
   B(FX,yf+t/2,FZ,1.6,t,FT,rock(i+110),0,th,0)
   yf+=t
 })
 // Faceted stepped strata pilasters & corbel arch framing the east exit (strictly outside z in [57.0, 60.0], y >= 2.67)
 crag(plane(-.98,.082,56.905),.48,2.58,2,6,112)
 crag(west(-1.24,.082,60.82),.76,2.58,2,6,128)
 for(const [sy,sx0,sx1,sh] of [[2.28,-1.44,-1.02,.18],[2.46,-1.52,-.96,.20]]){
   B((sx0+sx1)/2,sy+sh/2,56.82,sx1-sx0,sh,.26,ROCK2[3])
 }
 // Stepped amethyst-slate soffit arch chevron framing the east exit lip (y >= 2.67 -> >= 2.59 m clear headroom)
 for(let i=0;i<5;i++){
   const za=57.02+i*.59,zb=za+.56
   const yOff=i===2?.04:i===1||i===3?.02:0
   quad([-1.46,2.675+yOff,za],[-1.46,2.675+yOff,zb],[-.96,2.725+yOff,zb],[-.96,2.725+yOff,za],slate[i%slate.length],slate[(i+2)%slate.length])
 }
 // Warm golden-amber bounce light spilling in from the illuminated workshop beyond the tunnel exit
 glowDisc((u,v,d)=>[-.82+d,1.48+v,58.35+u],1.35,1.25,0,'#ffcf78',.22,'#ff9a38',.07,16)
 glowDisc((u,v,d)=>[-1.08+u,.106+d,58.35+v],.85,.95,0,'#ffc564',.16,'#ff8c2e',.04,14)

 // Two expressive Shardling hatchlings flanking the glowing bend geode (footprint stays inside the old fin).
 const fin=(u,v,d)=>{
   const depth=FT/2+.068+d
   return [FX+cos(th)*u*.716-sin(th)*depth,1.42+v*1.134,FZ+sin(th)*u*.716+cos(th)*depth]
 }
 pocket(fin,false)
 const hatch=(h,z)=>(u,v,d)=>[-1.621-.405*u-d,h+v,z-u]
 crawler(hatch(1.916,59.448),.215,.19)
 crawler(hatch(.831,59.467),.29,-.18)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 groups.cave0.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
 // M04b Understone Basalt: stepped basalt fracture faces around wallShardling() (+1 draw call)
 if(bPos.length){
   const bGeo=new T.BufferGeometry()
   bGeo.setAttribute('position',new T.Float32BufferAttribute(bPos,3))
   bGeo.setAttribute('color',new T.Float32BufferAttribute(bCol,3))
   bGeo.setAttribute('uv',new T.Float32BufferAttribute(bUv,2))
   bGeo.computeVertexNormals()
   groups.cave0.add(new T.Mesh(bGeo,understoneBasalt()))
 }
 // Single-draw-call painted contact shadows (RGBA vertex colors)
 if(shPos.length){
   const sGeo=new T.BufferGeometry()
   sGeo.setAttribute('position',new T.Float32BufferAttribute(shPos,3))
   sGeo.setAttribute('color',new T.Float32BufferAttribute(shCol,4))
   groups.cave0.add(new T.Mesh(sGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1})))
 }
 // Single-draw-call additive warm barn-lantern, crystal fault, geode & workshop-exit glows
 if(glPos.length){
   const gGeo=new T.BufferGeometry()
   gGeo.setAttribute('position',new T.Float32BufferAttribute(glPos,3))
   gGeo.setAttribute('color',new T.Float32BufferAttribute(glCol,3))
   groups.cave0.add(new T.Mesh(gGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})))
 }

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

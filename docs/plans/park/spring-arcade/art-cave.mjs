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
const ROCK=['#392543','#47284d','#542f62','#673355']   // charcoal-violet strata, dark enough to frame the lit opening in grey
const ROCK2=['#221832','#361e3c','#502957','#73385f','#8f476c'] // N10 outer layer: deep basalt & weathered limestone ledges
const SEAM='#15121f', UNDER='#1d1a2b', CLEFT='#110e1b'
const HOT='#ffe6b0', AMB='#ffb845', EMB='#ff8a3c'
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
 // One baked mesh for the mineral cuts, tools and cast. Work in plan coordinates
 // throughout. The local u,v plane faces the visitor and d points out of the cut.
 const positions=[],colors=[],inks=new Map()
 const ink=c=>{if(!inks.has(c))inks.set(c,new T.Color(c));return inks.get(c)}
 function tri(a,b,c,i,j=i,k=i){
   for(const [p,col] of [[a,i],[b,j],[c,k]]){
     positions.push(p[0],p[1],-p[2])
     const {r,g,b}=ink(col)
     colors.push(r,g,b)
   }
 }
 const quad=(a,b,c,d,i,j=i)=>{tri(a,b,c,i,i,j);tri(a,c,d,i,j,j)}
 const cycle=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*2*PI/n,i))
 function join(a,b,palette,edge,closed=true){
   for(let i=0;i<a.length-(closed?0:1);i++){
     const j=(i+1)%a.length,c=palette[i%palette.length],e=edge?edge[i%edge.length]:c
     tri(a[i],a[j],b[j],c,c,e)
     tri(a[i],b[i],b[j],c,e,edge?edge[(i+1)%edge.length]:palette[(i+1)%palette.length])
   }
 }
 const fan=(p,a,palette,core)=>a.forEach((v,i)=>tri(v,a[(i+1)%a.length],p,palette[i%palette.length],palette[(i+1)%palette.length],core))
 const slate=['#27162f','#57305b','#482555','#321b41','#78345e','#281933','#3f2250']
 const teal=['#154b64','#329da2','#17415a','#167288','#295165']
 const mint=['#71ffd2','#39e2cf','#ecfff1','#58efbd','#00b8be']
 const gold=['#a14b24','#fdaf26','#ffe782','#d56c14','#ffdc69']
 const fire=['#ff7d13','#ffcf2b','#fff493','#ff9826']
 const grape=['#541083','#250c43','#7d1caf','#aa22ce','#370855','#5f0e90']
 const candy=['#c225da','#8421c6','#ffe1ff','#dd69ff','#7c1aba','#f428df']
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
 // A split six-sided crystal with a dark root and asymmetrical polished point.
 function shard(p,x,y,X,Y,r,h=0,pal=grape,tip=candy,n=6){
   const dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)
   const section=(t,w,d)=>cycle(n,(a,i)=>p(x+dx*t-dy/l*w*cos(a),y+dy*t+dx/l*w*cos(a),h+d+w*.48*sin(a)))
   const root=section(.04,r*.48,-r*.27), rim=section(.62,r,0)
   const apex=p(X,Y,h+r*.17)
   join(root,rim,pal,tip)
   fan(p(x,y,h-r*.35),root,pal,pal[0])
   for(let i=0;i<n;i++)tri(rim[i],rim[(i+1)%n],apex,tip[i%tip.length],pal[(i+3)%pal.length],tip[2])
 }
 function eyes(p,s=1){
   for(const side of [-1,1]){
     const q=(x,y,d)=>p((x+side*(.104+.033*y/.057))*s,(y-.006)*s,d*s)
     const edge=cycle(4,a=>q(.047*cos(a),.063*sin(a),.007))
     fan(q(0,.003,.025),edge,fire,'#ffffa6')
     tri(q(-.017,.014,.029),q(.007,.039,.029),q(.005,.001,.029),'#fffddd')
   }
 }
 function crawler(p,s=1,lean=0){
   const q=(x,y,h=0)=>p((x+lean*y)*s,(y-.085*x)*s,h*s)
   // A fan of crystal plates and four bent legs behind the face.
   const crest=[[-.12,.05,-.27,.47,.113],[.08,.1,.40,.97,.202],[.13,.08,.64,.57,.127],[-.02,.05,.013,.668,.13],[.08,.12,.33,.45,.125]]
   for(const [x,y,X,Y,r] of crest)shard(q,x,y,X,Y,r,-.168)
   for(const side of [-1,1]){
     const y=side<0?-.11:.05
     shard(q,.1*side,.045,.45*side,y,.142,-.18)
     shard(q,.34*side,y,.64*side,y-.21,.108,-.134)
     shard(q,.1*side,-.056,.337*side,-.25,.112,-.084)
     shard(q,.32*side,-.19,side<0?-.61:.236,side<0?-.56:-.62,.131,-.052)
   }
   const outer=cycle(16,(a,i)=>q(.376*cos(a),(.289+(i%2)*.062)*sin(a),-.11))
   const lip=cycle(16,(a,i)=>q(.313*cos(a),.223*sin(a),.023+(i%2)*.021))
   const teeth=cycle(16,(a,i)=>q((i%2?.213:.259)*cos(a),(i%2?.138:.19)*sin(a),.036))
   join(outer,lip,grape,candy)
   join(lip,teeth,gold,fire)
   fan(q(0,0,-.033),teeth,['#250a1d','#11081b'],'#080411')
   eyes(q)
 }
 // Jagged sawn face of a geode. The eastern cut still carries its intact crystal seed.
 function pocket(p,open){
   let prev
   const bands=[[1.08,-.064],[.966,.014,slate,slate],[.938,.016,gold,fire],[.836,-.012,teal,teal],
      [.771,.033,teal,mint],[.665,.02,mint,teal],[.573,-.043,teal,['#20112e']],[.33,-.047,['#130c22'],open?grape:mint]]
   for(const [r,d,edge,inner] of bands){
     const row=cycle(20,(a,i)=>{
       const k=r*(.928+.101*rnd(i+9))+(r===.665&&i%2?.065:0)
       return p(k*cos(a),k*sin(a),d+.01*rnd(i))
     })
     if(prev)join(prev,row,edge,inner)
     prev=row
   }
   fan(p(0,0,.042),prev,open?grape:fire,open?'#651584':'#fff2b0')
 }
 // Recess is cut into the wall itself. Keep every tip behind the z=57 lane boundary.
 pocket((u,v,d)=>[-4.99-.92*u,1.391+.88*v-.098*u,56.766+d],true)
 const main=(u,v,d)=>[-4.87-.992*u-.7*d,1.444+1.1*v,56.904-.164*u+.39*d]
 crawler(main)
 for(const a of [.51,-.16,-.99]){
   const x=-4.99-.837*cos(a),y=1.391+.813*sin(a)-.1*cos(a)
   B(x,y,56.836,.263,.117,.083,'#bf642a',0,0,-a,true)
   B(x,y+.042,56.88,.239,.014,.013,'#ffcc65',0,0,-a,true)
   fan([x-.026,y,56.906],ring(plane(x-.026,y,56.888),.043,.043,0,6),gold,'#fff0a4')
 }
 // A low induction socket. The same coupler is gripped by the kit across the aisle.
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
 const base=(u,v,d)=>[sx+u,d,56.842+v*.44]
 for(const [y,r,h,k,inks] of [[.084,.325,.175,.29,iron],[.175,.29,.28,.24,gold],[.28,.24,.302,.22,iron]]){
   join(ring(base,r,r,y,10),ring(base,k,k,h,10),inks,inks)
 }
 fan(base(0,0,.31),ring(base,.222,.222,.302,10),mint,'#edffea')
 coupler((u,v,d)=>[sx-.861*u-.42*d,.625+v,56.915-.29*u+.8*d],.168)
 for(const [y,r] of [[.362,.179],[.44,.279]])join(ring(base,r,r,y,16),ring(base,r+.014,r+.014,y+.006,16),mint,mint)
 for(let i=0;i<9;i++)put('stone',sx+(.27+rnd(i)*.086)*(i%2?1:-1),.4+rnd(i+16)*.418,56.954,.023,.034,.023,i%3?'#bd88e6':'#7affdf',.28,i,.7,true)
 // Overhead fault in folded layers. False bounce on the adjoining slate plates.
 const fault=[[-6.8,57.42],[-6.15,57.94],[-5.72,57.82],[-5.45,58.61],[-4.94,58.86],[-4.69,59.49],[-4.21,59.63]]
 let last,edge
 for(const [mix,yRoof,inks] of [[-1,2.76,slate],[-.61,2.651,slate],[-.29,2.682,slate],[-.11,2.638,teal],[-.043,2.682,mint],[.036,2.716,['#eefff0','#58fff0']],[.135,2.665,teal],[.43,2.709,slate],[.7,2.635,slate],[1,2.76,slate]]){
   const row=fault.map(([x,z],i)=>[x,yRoof+.04*rnd(i+mix),z+Math.abs(mix)*((mix<0?56.71:60.41)-z)])
   if(last)join(last,row,edge,inks,false)
   last=row;edge=inks
 }
 B(-4.0,2.71,58.55,.46,.18,3.06,'#231525')
 for(let i=0;i<4;i++){
   const z=57.6+i*.6
   B(-4.24,2.71,z,.062,.143,.522,'#96522e')
   B(-4.281,2.71,z,.028,.092,.449,'#ffa020',0,0,0,true)
   B(-4.296,2.707,z,.008,.049,.397,'#fff082',0,0,0,true)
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
 function crag(p,w,h,cols,rows,seed){
   let previous
   for(let j=0;j<=rows;j++){
     const verts=[]
     for(let i=0;i<=cols;i++){
       const id=seed+j*(cols+1)+i
       const u=i+(i&&i<cols?.67*(rnd(id)-.5):0)
       const v=j+(j&&j<rows?.86*(rnd(id+7)-.5):0)
       verts.push(p(w*u/cols,h*v/rows,.013+rnd(id+14)*.049))
     }
     if(previous)join(previous,verts,slate.slice(j%4),j%2?slate:slate.slice(2),false)
     previous=verts
   }
 }
 crag(plane(-5.903,.081,56.914),1.12,2.705,4,6,5)
 crag(plane(-3.87,.081,56.911),.276,2.62,2,7,16)
 crag(plane(-4.129,2.314,56.926),1.78,.398,6,2,69)
 crag(plane(-4.93,.084,56.913),.983,.355,4,2,55)
 crag(west(-4.538,.082,61.32),1.28,2.66,3,6,82)
 crag(west(-4.561,1.64,60.074),.794,1.056,3,4,43)
 crag((u,v,d)=>[-4.7-u,.086+v,61.337-d],2.305,2.615,5,5,5)
 for(const [x,y,z,size] of [[-5.974,1.845,56.945,.25],[-6.15,.502,56.952,.21],[-4.98,1.276,61.258,.26],[-5.06,2.286,61.258,.2]]){
   const q=z>60?west(x,y,z):plane(x,y,z)
   for(let i=-1;i<=1;i++)shard(q,0,0,i*size*.54,size*(1.3-.55*Math.abs(i)),size*.215,0,i?grape:teal,i?candy:mint)
   put('stone',x,y,z,.133,.071,.051,'#763c74')
 }
 // Long, staggered paving joints and a flush inspection cover. Keep the
 // original three warm light pools slightly above the new top surface.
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
 for(const z of [57.075,59.195])B(-4.671,.101,z,5.84,.002,.026,'#bb7142',0,0,0,true)
 B(-4.531,.101,58.123,.487,.003,.368,'#d29758')
 B(-4.531,.103,58.123,.439,.002,.321,'#352542')
 for(const x of [-4.701,-4.361])for(const z of [58.01,58.236])B(x,.104,z,.021,.002,.021,'#ffe8a1',0,0,0,true)
 for(const [x,z,r] of [[-7.5,58.3,1.45],[-5.6,58.3,1.2],[-2.6,58.8,1.25]]){
   const glow=new T.Mesh(disc,pool())
   glow.rotation.x=-PI/2;glow.position.copy(V(x,Y0+.027,z));glow.scale.setScalar(r)
   groups.cave0.add(glow)
 }
 // Neck, spun shade, copper rim and cut-glass drop, eight sides each.
 function lantern(x,y,z,top){
   const p=(u,v,d)=>[x+u,y+d,z+v]
   const section=(r,h)=>ring(p,r,r,h,8)
   let prev=section(.031,top-y)
   for(const [r,h,c] of [[.031,.133,gold],[.079,.098,iron],[.079,.069,gold],[.164,.002,iron],[.164,-.014,gold],[.058,.009,fire],[.054,-.056,['#fffcb3']],[.022,-.105,fire]]){
     const here=section(r,h)
     join(prev,here,c,c)
     prev=here
   }
   fan(p(0,0,-.117),prev,fire,'#fff1ba')
 }
 lantern(-5.981,2.304,56.808,2.665)
 lantern(-4.897,2.265,59.462,2.646)
 lantern(-2.581,2.273,57.448,2.717)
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
 const junction=(u,v,d)=>[-5.32-d,2.687+.246*v-d*.175,57.62-u]
 bezel(junction,.264,.209,.049,.049,gold,6,.082)
 fan(junction(0,0,.027),ring(junction,.227,.175,.023,6),iron,'#733459')
 fan(junction(0,0,.066),cycle(12,(a,i)=>junction((i%2?.069:.14)*cos(a),(i%2?.069:.14)*sin(a),.04)),fire,'#fff9ae')
 crawler(west(-5.493,2.556,60.107),.177,-.197)
 eyes(west(-5.252,2.424,61.191),.49)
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
 // Sulkstone, compactly posed with lichen, a tool belt and a winding key.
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
 for(let i=0;i<8;i++)put('stone',-5.075+rnd(i)*.089,1.505+.032*rnd(i+1),rockZ+.044*(rnd(i+8)*2-1),.034,.023,.038,i%2?'#97b32a':'#e5bc3b',0,i,.32)
 B(-5.113,1.234,rockZ,.082,.061,.274,'#af291a')
 B(-5.162,1.234,rockZ,.033,.049,.07,bronze)
 B(-5.173,1.21,60.88,.036,.238,.033,bronze)
 bezel(west(-5.192,1.34,60.88),.068,.068,.026,0,gold,8,.038)
 // Small sorted parts on the end ledge.
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)B(-4.749+i*.041,1.105,60.632+j*.049,.032,.021,.037,j?bronze:'#ae4edd')

 // ===== The bend: a rock fin at the east end of the passage. It stands inside S5 (x -1.46..-0.84), shuts only the
 // north end of the line of sight, and leaves z 57.0..58.5 open beside it, so the glow reads as light spilling round a corner.
 const th=PI/2-.4, FX=-1.15, FZ=59.8, FT=.34   // FZ was 59.25; moved north to clear the art3 Amber Forge (z to 58.8)
 let yf=Y0
 ;[.5,.4,.55,.35,.5,.45].forEach((t,i)=>{
   B(FX,yf+t/2,FZ,1.6,t,FT,rock(i+110),0,th,0)
   yf+=t
 })

 // Two new hatchlings at the bend. The footprint remains inside the old fin.
 const fin=(u,v,d)=>{
   const depth=FT/2+.068+d
   return [FX+cos(th)*u*.716-sin(th)*depth,1.42+v*1.134,FZ+sin(th)*u*.716+cos(th)*depth]
 }
 pocket(fin,false)
 const hatch=(h,z)=>(u,v,d)=>[-1.621-.405*u-d,h+v,z-u]
 crawler(hatch(1.916,59.448),.204,.19)
 crawler(hatch(.831,59.467),.28,-.18)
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

// Art Room (#45) seat: art-lagoon. Called once from boh.mjs before ctx.finish(). Coordinates: x, height, north (plan metres).
// Opus walkthrough shot 03, seat C: "Lagoon in Miniature". Agate Lagoon (S7, level 0, room b [-35.5, 42, 9.5, 10], ceiling 4.7 m).
// Presentation only: no layout.json item, stock row or schedule row is touched. Art meshes block nothing.
//
//  THE LITTLE LAGOON play table  x -31.75..-28.8 (2.95 m), z 43.5..45.1 (1.6 m), directly in the line of sight out of the Goo Sluice
//    (the sluice mouth is x -33..-28.15 at z 42). The long side facing the Sluice (z 43.5) is the wheelchair side.
//    z 43.5..44.15  TIDE SHELF   rim 0.85 m, open knee space under it (0.72 m clear, 0.65 m deep, posts only at the two ends)
//    z 44.15..45.1   LAGOON       rim 0.60 m, child height; jade water, the Tidekeeper island, pearl stepping stones
//    a spill of water runs from the shelf down into the lagoon; five petal boats float on the two pools.
//  RIPPLE PANEL  3.3 x 1.8 m translucent panel hung at 3.6 m (north edge 3.45, south edge 3.75, so its face tips toward the exit),
//    on four hangers to the ceiling, with a plaque; it throws jade light down: a floor pool, a faint shaft, caustics on the water.
//  NIGHT LAYER   group night0 (only shown at night): cool jade spot and fill, a glowing water sheet, a brighter panel, lantern glints.
//
// Neighbours (clearances checked against layout.json and the other seats' boxes):
//   villa (shell model) x -34..-31.9, z 43..43.7      0.15 m gap to the table's west end (a closed pocket, nobody walks it)
//   S7/I island   x -32.75..-28.75, z 46.55..47.45    1.45 m aisle to the table's far long side
//   S7/E run      x -27.2..-26.6, z 43.5..45.5        1.6 m aisle to the table's east end
//   Slime Division bench x -27.5..-26.62, z 45.65..47.85 (clear)
//   Sluice side: z 42..43.5 is 1.5 m of open floor, then the sluice itself, so the exit path never narrows below 1.5 m.
// Original alien forms only: no Earth animals, no humans, no real marks. The Tidekeeper is the park's own central character,
// shrunk to a table island with the spring's signature: dome head, two gold eyes, a water-twist body, leaf fins, coral crown,
// the little floating orchard above, and the pink sixth boat on its palm.
import * as T from 'three'
import {V,ctx,cos,sin,tau} from './model.mjs'

const PI=Math.PI
const F=ctx.D.levels['0']+.08

// ---- palette ---------------------------------------------------------------------------------------------------------
const PEARL='#f2f8ee', JADE='#1f7f74', JADE2='#2a9d8c', WATER='#3fd4b4', DEEP='#1ba08f', SHALLOW='#93edd2', SAND='#e9ddb4',
 CORAL='#ff7f8f', PINK='#ff9dbb', PEACH='#ffbf8a', AMBER='#ffc766', INDIGO='#2b3aa0', GOLD='#ffc83d', TEAL='#2fc7cf', MINT='#8cf0e0', PLUM='#3b2a5a'

// ---- table geometry ----------------------------------------------------------------------------------------------------
const X0=-31.75, X1=-28.8, CX=(X0+X1)/2, W=X1-X0
const SZ0=43.5, SZ1=44.15          // tide shelf z range (near side, wheelchair side)
const LZ0=44.15, LZ1=45.1           // lagoon block z range
const HI=F+.85, LO=F+.60           // working heights: rim tops
const WHI=F+.83, WLO=F+.575        // water surfaces
const IX=-29.95, IZ=44.64          // Tidekeeper island

export default function build(){
 const {put:rawPut,box,pad,beam,tube,sign,group}=ctx
 // Sizes below are diameters for round/seed/stone (the unit meshes are radius 1) and for the width and depth of flute/post.
 const put=(k,x,y,z,w,h,d,...r)=>k==='round'||k==='seed'||k==='stone'?rawPut(k,x,y,z,w/2,h/2,d/2,...r):k==='flute'||k==='post'?rawPut(k,x,y,z,w/2,h,d/2,...r):rawPut(k,x,y,z,w,h,d,...r)
 const g=group('lagoon0')
 // Faceted cut stone, foliage and inlays share one vertex-coloured batch. Each
 // triangle receives a fixed value so the thin veins stay visible in shade.
 const vertices=[], colours=[]
 function face(a,b,c,ink,value=1){
   const col=new T.Color(ink).multiplyScalar(value)
   for(const [x,y,z] of [a,b,c]){vertices.push(x,y,-z);colours.push(col.r,col.g,col.b)}
 }
 const quad=(a,b,c,d,ink,v=1)=>{face(a,b,c,ink,v);face(a,c,d,ink,v*.9)}
 // A folded seam running across the ceiling, returning down the west wall.
 const arch=[[-35.32,.09,43.2],[-35.18,.65,43.31],[-35.33,1.48,43.6],[-35.13,2.26,43.94],[-34.72,2.71,44.18],[-34.23,2.92,44.51],[-33.55,3.15,44.84],[-32.73,3.09,45.04],[-32.25,2.89,45.15],[-31.63,2.93,45.36],[-31.18,2.76,45.39],[-30.5,2.91,45.45],[-29.69,2.8,45.39],[-29.12,2.93,45.28],[-28.64,2.86,45.12],[-27.96,3.07,44.86],[-27.3,2.93,44.54],[-26.71,2.58,44.08],[-26.15,2.23,43.4]]
 const strata=['#266275','#47b5a3','#183650','#eb7870','#ffad73','#a04470','#50285b','#9754ac','#533377','#27204a','#40316a','#231e43']
 let prev
 for(let j=0;j<=strata.length;j++){
   const row=arch.map(([x,y,z],i)=>{
     const offset=j*(.102+.028*cos(i*1.6+j*.33))+(j>8?(j-8)*.37:0)
     return [Math.max(-35.39,Math.min(-26.1,x+(i<5?-1:i>15?1:0)*offset*.55)),
       Math.min(4.63,y+offset*(i<3?.08:1)),Math.max(42.12,z-.14*j+.09*sin(i*3+j*2))]
   })
   if(j)for(let i=1;i<row.length;i++)quad(prev[i-1],prev[i],row[i],row[i-1],strata[j-1],.82+.19*sin(i*2+j))
   prev=row
 }
 function crystal(x,y,z,h,tilt){
   const ring=(i,t,r)=>[x+tilt*t+h*r*cos(i*tau/5),y+h*t,z+h*r*sin(i*tau/5)]
   for(let i=0;i<5;i++){
     const a=ring(i,.7,.235),b=ring(i+1,.7,.235)
     quad(ring(i,0,.19),ring(i+1,0,.19),b,a,'#c369ff',.48+i*.16)
     face(a,b,ring(0,1,0),'#f3a4ff',.5+i*.17)
   }
 }
 function spray(x,y,z,r,drop=false){
   for(let i=0;i<8;i++){
     const a=i*2.4+z, l=r*(.77+.2*sin(i*7)),d=drop?-.95:.55
     const point=(t,w,h)=>[x+(drop?1:.25)*l*(cos(a)*t-sin(a)*w),y+l*h,z+l*(sin(a)*t+cos(a)*w)]
     const root=point(0,0,0),ridge=point(.47,0,d*.5+.19),tip=point(1,0,d-.5-.25*sin(i))
     for(const s of [-1,1]){
       const edge=point(.5,s*.23,d*.5+.06),c=['#40895b','#bccf38','#76bb41','#e0da49'][i%4]
       face(root,ridge,edge,c,s>0?.67:.95);face(ridge,tip,edge,c,s>0?.82:1.12)
     }
   }
   for(let i=0;i<3;i++){
     const px=x+r*(i-1)*(drop?.34:.12),py=y-r*(drop?1+i*.34:.25+.12*i)
     beam([x,y,z],[px,py,z-.04],r*.024,'#829436')
     put('round',px,py,z-.04,r*.26,r*.29,r*.26,'#ff98ad')
     put('stone',px-r*.045,py+r*.055,z-.04-r*.11,r*.08,r*.08,r*.08,PEARL,0,0,0,true)
   }
 }
 for(const [x,y,z,r] of [[-32.8,3.25,44.76,.39],[-28.2,3.26,44.5,.5],[-26.98,2.93,44.26,.35],[-33.5,3.21,44.56,.26]])spray(x,y,z,r,true)
 for(const [x,y,z] of [[-33.67,2.94,43.85],[-27.45,2.81,43.95],[-35,.15,43.9],[-26.5,2.37,43.7]]){
   put('stone',x,y,z,1.04,.52,.51,'#52336d',0,.2,.15)
   for(let i=-1;i<=1;i++)crystal(x+i*.19,y,z-.21,.52-.14*Math.abs(i),.19*i)
 }
 // West-wall cutaway. A narrow relief above Splash Targets with a distant
 // headland, stilt cabanas and a closer pair of fruiting trees.
 const wall=-35.31
 let last=F
 for(const [h,c] of [[.84,'#137e9b'],[1.35,'#2cced2'],[1.75,'#7eeedf'],[1.98,'#ccfaff'],[2.58,'#76daff'],[4.25,'#409fef']]){
   box(wall,(h+last)/2,46.56,.022,h-last,8.72,c,0,0,0,true)
   last=h
 }
 for(let i=0;i<34;i++){
   const z=42.62+i*.246
   put('stone',wall+.02,1.77,z,.075,.4+.56*(1+sin(i*1.1))*.5,1.1,i%2?'#3296ad':'#57b4c1',0,0,0,true)
   put('stone',wall+.05,1.78,z,.065,.17+.25*(1+sin(i*2))*.5,.58,i%2?'#369476':'#5cc693',0,0,0,true)
   box(wall+.03,1.04+.68*(.5+.5*sin(i*13)),z,.01,.018,.16+.3*cos(i)**2,i%3?MINT:PEARL,0,0,0,true)
 }
 for(const [z,r] of [[44.1,.46],[46.3,.32],[47,.24],[49.78,.6]]){
   box(wall+.099,1.735,z,.13,.055,r*2.2,PEACH)
   for(let k=-2;k<=2;k++)beam([wall+.14,1.64,z+k*r*.42],[wall+.14,1.75+r*.8,z+k*r*.42],.013,PEARL,true)
   put('dome',wall+.11,1.75+r*.8,z,.12,r*.62,r,'#ff6699',0,0,0,true)
   box(wall+.11,1.75+r*.8,z,.245,.037,r*2,'#ffc0c1',0,0,0,true)
 }
 for(const [z,s,r] of [[43.32,1,.69],[47.24,1,.62],[48.65,-1,.49],[45.4,-1,.39]]){
   let p=[wall+.11,1.74,z]
   for(let i=1;i<=6;i++){
     const q=[wall+.11,1.74+i*r*.28,z+s*r*(i/6)**2]
     beam(p,q,r*(.091-i*.006),i%2?'#915451':'#ad6750');p=q
   }
   spray(...p,r)
 }
 // Glazed sky reflections inside the Villa's existing rolled window lips.
 for(const s of [-1,1]){
   for(const [dx,h,v,w,r] of [[0,1.15,.258,.207,.137],[-.311,.941,.203,.106,.103],[.311,.941,.203,.106,.103],[-.268,1.191,.187,.064,.078],[.268,1.191,.187,.064,.078]])
     put('round',-33.08+dx,F+h,43.35+s*(v+.052),w*1.46,r*1.44,.015,dx?'#2458bf':'#139fc7')
   const x=-32.316+s*.08
   put('round',x,F+.699,43.39,.19,.19,.101,'#fa2845')
   put('round',x,F+.716,43.335,.031,.031,.014,'#ff9397')
   put('round',x,F+.647,43.31,.169,.057,.151,'#ff485a')
   put('round',-32.316+s*.183,F+.649,43.317,.074,.158,.209,'#df2340')
 }
 // Broken arcs tessellated directly into the dry floor and the water.
 function ripple(x,y,z,r,width,c,phase=0){
   const p=(i,d)=>[x+d*cos(i*tau/24+phase),y,z+d*sin(i*tau/24+phase)]
   for(let i=0;i<24;i++)if(i%8!==0)quad(p(i,r),p(i+1,r),p(i+1,r+width),p(i,r+width),c)
 }
 for(const [i,[x,z,r]] of [[-31.47,42.18,.094],[-31.17,42.39,.142],[-30.72,42.69,.155],[-30.25,42.99,.14],[-29.94,43.31,.083]].entries()){
   ripple(x,F+.008,z,r*1.7,.019,'#73e4e3',i*.31)
   put('post',x,F+.006,z,r*2,.012,r*2,'#fff4d8')
   put('post',x,F+.013,z,r*1.7,.003,r*1.7,'#fff6de',0,0,0,true)
 }
 for(const [x,z,r] of [[-31.32,43.84,.118],[-30.52,43.78,.066],[-30.2,43.92,.075],[-29.03,43.85,.062]]){
   put('round',x,WHI+.026,z,r*1.8,.083,r*1.8,PEARL)
   for(const k of [1.23,1.65])ripple(x,WHI+.012,z,r*k,.009,'#edfffa',k)
 }


 // =====================================================================================================================
 // Table body
 // =====================================================================================================================
 // toe plinth and body of the lagoon block (child height)
 pad([X0+.04,LZ0,W-.08,LZ1-LZ0-.04],F,.08,'#0f4f4c')
 pad([X0,LZ0,W,LZ1-LZ0],F+.08,LO-F-.08-.06,JADE)
 // pearl fascia dots on the far face and both ends (the faces seen from the island aisle and from the sides)
 for(let i=0;i<10;i++)put('seed',X0+.18+i*(W-.36)/9,F+.30,LZ1+.005,.10,.13,.05,PEARL)
 for(const [x,s] of [[X0,-1],[X1,1]])for(let j=0;j<4;j++)put('seed',x+s*.005,F+.30,LZ0+.14+j*.24,.05,.13,.10,PEARL)
 // rims: pearl lacquer, 0.07 thick
 const rim=(x,z,w,d,y0,y1,c=PEARL)=>box(x+w/2,(y0+y1)/2,z+d/2,w,y1-y0,d,c)
 rim(X0,LZ1-.1,W,.1,LO-.06,LO)             // far rim
 rim(X0,LZ0,.1,LZ1-LZ0,LO-.06,LO)          // west rim
 rim(X1-.1,LZ0,.1,LZ1-LZ0,LO-.06,LO)       // east rim
 rim(X0,LZ0,W,.1,LO-.06,LO)                // near rim = the weir wall under the shelf
 // lagoon basin floor (sand), shallow ring, deep water, so the water reads as having depth
 pad([X0+.1,LZ0+.1,W-.2,LZ1-LZ0-.2],F+.5,.02,'#7fd9bb')
 pad([X0+.1,LZ0+.1,W-.2,LZ1-LZ0-.2],F+.52,.055,SHALLOW)
 pad([X0+.2,LZ0+.2,W-.4,LZ1-LZ0-.4],F+.52,.056,DEEP)
 pad([X0+.28,LZ0+.28,W-.56,LZ1-LZ0-.56],F+.52,.057,WATER)

 // tide shelf (0.85 m rim). Open underneath: posts at the two ends only.
 const sy=F+.72
 pad([X0,SZ0+.002,W,SZ1-SZ0-.002],sy,.10,JADE2)                       // slab body
 pad([X0+.02,SZ0+.001,W-.04,.012],sy,.03,'#0f4f4c')        // dark lower lip along the knee side
 rim(X0,SZ0,W,.06,F+.82,HI)                                  // near rim (wheelchair edge)
 rim(X0,SZ0,.07,SZ1-SZ0,F+.82,HI)                            // west rim
 rim(X1-.07,SZ0,.07,SZ1-SZ0,F+.82,HI)                        // east rim
 rim(X0,SZ1-.06,1.5,.06,F+.82,HI)                            // far rim, west part (the spill gap is x -30.25..-29.95)
 rim(X0+1.8,SZ1-.06,W-1.8,.06,F+.82,HI)                      // far rim, east part
 pad([X0+.07,SZ0+.06,W-.14,SZ1-SZ0-.06],F+.82,.012,SHALLOW) // pool floor of the shelf
 pad([X0+.16,SZ0+.14,W-.32,SZ1-SZ0-.2],F+.82,.016,WATER)
 // two end frames (knee clearance 0.72 m, 2.65 m wide between them)
 for(const x of [X0+.05,X1-.15])pad([x,SZ0+.04,.1,SZ1-SZ0-.08],F,.72,JADE)
 pad([X0+.05,SZ0+.04,.1,.08],F,.02,'#0f4f4c')
 // support wall behind the knee space (the lagoon block's near face), painted pale so the knee space reads as intentional
 pad([X0,SZ1,W,.06],F+.54,.18,'#16615c')
 // pearl nosing on the wheelchair edge: a row of pearls on the near rim
 for(let i=0;i<11;i++)put('seed',X0+.22+i*(W-.44)/10,HI+.012,SZ0+.03,.07,.06,.07,PEARL)
 // wheelchair marker: a small coral inlay plate in the middle of the near rim
 box(CX,F+.78,SZ0+.006,.5,.045,.012,CORAL)

 // =====================================================================================================================
 // Spill from the shelf down into the lagoon
 // =====================================================================================================================
 const sx=-30.1
 box(sx,F+.70,SZ1+.0,.30,.27,.045,SHALLOW,0,0,0,true)                  // sheet of water over the weir wall
 put('box',sx,F+.60,SZ1+.17,.30,.05,.38,WATER,.9,0,0,true)             // fall into the lagoon
 for(let i=0;i<3;i++)put('band',sx+(i-1)*.08,WLO+.006,LZ0+.22+i*.04,.07+i*.03,.07+i*.03,.5,PEARL,PI/2,0,0,true)

 // =====================================================================================================================
 // Ripples, broken island shoreline foam & directional wake helpers (flat lit pale foam, zero z-fighting above water)
 // =====================================================================================================================
 const FOAM='#f6fffe', FOAM2='#d4fff4', FOAM3='#b0f4e6'
 const lagoonBounds=[X0+.12,X1-.12,LZ0+.12,LZ1-.12]
 const shelfBounds=[X0+.09,X1-.09,SZ0+.08,SZ1-.08]
 // Clip a horizontal foam ribbon to the pool inner bounds so wakes and shore arcs never poke into table rims
 const foamStrip=(x0,z0,x1,z1,y,w,th,c,b)=>{
   let t0=0, t1=1, dx=x1-x0, dz=z1-z0
   for(const [p,q] of [[-dx,x0-b[0]],[dx,b[1]-x0],[-dz,z0-b[2]],[dz,b[3]-z0]]){
     if(Math.abs(p)<1e-6){if(q<0)return}
     else{const r=q/p; if(p<0){if(r>t1)return; if(r>t0)t0=r} else {if(r<t0)return; if(r<t1)t1=r}}
   }
   const ax=x0+t0*dx, az=z0+t0*dz, bx=x0+t1*dx, bz=z0+t1*dz
   const len=Math.hypot(bx-ax,bz-az)
   if(len<.012)return
   box((ax+bx)/2,y,(az+bz)/2,len,th,w,c,0,Math.atan2(bz-az,bx-ax),0,true)
 }
 // Tapered broken foam arc around an elliptical shore contour (alternating 0.25 mm y-stagger prevents chord-join z-fighting)
 const shoreArc=(cx,cz,rx,rz,rot,a0,a1,segs,y,w,th,c)=>{
   const ca=cos(rot), sa=sin(rot)
   const ep=a=>{const lx=rx*cos(a), lz=rz*sin(a); return [cx+lx*ca-lz*sa, cz+lx*sa+lz*ca]}
   for(let i=0;i<segs;i++){
     const p0=ep(a0+(a1-a0)*i/segs), p1=ep(a0+(a1-a0)*(i+1)/segs)
     const taper=(i===0||i===segs-1)?.68:1
     foamStrip(p0[0],p0[1],p1[0],p1[1],y+(i%2)*.00025,w*taper,th,c,lagoonBounds)
   }
 }
 // Tidekeeper island broken pale-foam shoreline arcs (water top is WLO+.002; glow plane is WLO+.010 -> sit cleanly at +.009..+.011 m above water)
 for(const [a0,a1,n] of [[-2.35,-1.25,5],[-.62,.35,5],[.65,1.55,4],[2.55,3.55,5]])
   shoreArc(IX,IZ,.372,.312,.4,a0,a1,n,WLO+.0124,.020,.0022,FOAM)
 for(const [a0,a1,n] of [[-1.70,-.82,4],[-.18,.62,4],[1.30,2.05,4],[2.88,3.72,4]])
   shoreArc(IX,IZ,.435,.348,.4,a0,a1,n,WLO+.0112,.013,.0018,FOAM3)
 // Wet foam collars hugging the two protruding shore rocks (NW pink rock & SE teal rock)
 shoreArc(IX-.30,IZ+.12,.092,.080,.5,1.35,3.20,4,WLO+.0126,.016,.0022,FOAM)
 shoreArc(IX+.29,IZ-.14,.082,.070,1.2,-2.55,-.75,4,WLO+.0126,.016,.0022,FOAM)
 // Subtle ambient rings in open lagoon corners (clear of boat wakes)
 for(const [x,z,r] of [[-30.55,44.9,.10],[-29.2,44.9,.12]])
   put('band',x,WLO+.008,z,r,r*.68,.1,PEARL,PI/2,0,0,true)

 // =====================================================================================================================
 // Tidekeeper island
 // =====================================================================================================================
 const top=WLO+.14
 put('round',IX,WLO+.0,IZ,.70,.26,.58,SAND,0,.4,0)                                 // sand mound
 put('round',IX+.02,WLO+.085,IZ,.48,.12,.40,'#c7e8a8',0,.2,0)                       // mossy cap
 put('stone',IX-.30,WLO+.05,IZ+.12,.14,.10,.12,'#e9b8a8',0,.5,0)                     // pink shore rocks
 put('stone',IX+.29,WLO+.04,IZ-.14,.12,.08,.10,TEAL,0,1.2,0)
 put('stone',IX+.12,WLO+.04,IZ+.25,.10,.07,.08,'#e9b8a8',0,2.2,0)
 // tiny alien reeds (model plant helper is far too big, so these are hand-set)
 for(const [dx,dz,h,c] of [[-.22,-.16,.14,'#47a67c'],[-.17,-.2,.10,'#aace60'],[.30,.1,.12,'#47a67c'],[.25,.2,.08,'#75d9b4']]){
   beam([IX+dx,top-.02,IZ+dz],[IX+dx*1.15,top-.02+h,IZ+dz],.008,c)
   put('seed',IX+dx*1.15,top-.02+h,IZ+dz,.04,.04,.04,GOLD,0,0,0,true)
 }
 // coral shrub beside the figure
 for(const [dx,dy,c] of [[-.18,.16,CORAL],[-.15,.12,CORAL],[-.22,.10,'#ffa6b0']]){
   beam([IX-.14,top-.01,IZ+.04],[IX+dx-.02,top+dy,IZ+.04+dx*.3],.008,c)
 }

 // Tidekeeper is drawn at table scale, then enlarged by K about the island centre so he reads from the Sluice exit
 const K=1.35, qx=x=>IX+(x-IX)*K, qy=y=>top+(y-top)*K, qz=z=>IZ+(z-IZ)*K, qp=p=>[qx(p[0]),qy(p[1]),qz(p[2])]
 const sput=(k,x,y,z,w,h,d,...r)=>put(k,qx(x),qy(y),qz(z),w*K,h*K,d*K,...r)
 const sbox=(x,y,z,w,h,d,...r)=>box(qx(x),qy(y),qz(z),w*K,h*K,d*K,...r)
 const sbeam=(a,b,r,...q)=>beam(qp(a),qp(b),r*K,...q)
 const stube=(pts,r,...q)=>tube(pts.map(qp),r*K,...q)
 // --- the Tidekeeper: dome head, two gold eyes, water-twist body, leaf fins, coral crown, pink boat on the palm
 const bodyY=top+.02
 for(let i=0;i<6;i++){                       // spiral stack of translucent-teal lobes
   const t=i/5, r=.095*(1-.55*t), y=bodyY+.03+i*.06
   sput('round',IX+sin(i*1.3)*.028,y,IZ+cos(i*1.3)*.02,r*2.1,.072,r*2.1,i%2?MINT:TEAL)
 }
 const hy=bodyY+.43
 sput('round',IX,hy,IZ,.27,.23,.24,INDIGO)                                       // dome head
 sput('round',IX,hy+.065,IZ+.012,.17,.10,.15,'#4252c4')                          // lighter crown facet
 for(const s of [-1,1]){
   sput('seed',IX+s*.062,hy+.004,IZ-.09,.085,.095,.045,GOLD,0,0,0,true)         // gold eyes
   sput('seed',IX+s*.058,hy+.004,IZ-.112,.032,.07,.02,PLUM)                    // slit pupils
   sput('seed',IX+s*.05,hy+.03,IZ-.118,.018,.018,.012,PEARL,0,0,0,true)        // glints
   // leaf fins fan out behind each side of the head
   for(let k=0;k<3;k++)sput('tri',IX+s*(.11+k*.03),hy-.02+k*.035,IZ+.05+k*.012,.05+k*.01,.20-k*.03,.012,k%2?MINT:TEAL,0,s*(.5+k*.2),-s*(.75+k*.28))
 }
 sbox(IX,hy-.075,IZ-.098,.045,.011,.012,CORAL)                                   // smile
 // coral crown
 for(const [dx,dz,tx,tz] of [[-.04,0,-.09,.03],[.035,.01,.09,.01],[0,.03,0,.1]]){
   sbeam([IX+dx,hy+.09,IZ+dz],[IX+tx,hy+.20,IZ+tz],.011,CORAL)
   sput('seed',IX+tx,hy+.205,IZ+tz,.04,.04,.04,PEACH,0,0,0,true)
 }
 // the reaching arm and the pink sixth boat on the palm, held out toward the Sluice exit side
 const hx=IX+.30, hz=IZ-.18, hh=bodyY+.30
 stube([[IX+.05,bodyY+.2,IZ-.02],[IX+.17,bodyY+.30,IZ-.1],[hx,hh,hz]],.016,TEAL,false,true)
 sput('round',hx,hh,hz,.05,.025,.04,MINT)                                       // hand
 sput('round',hx,hh+.03,hz,.17,.04,.085,PINK,0,.3,0)                           // pink sixth boat (hull)
 sput('round',hx,hh+.045,hz,.11,.03,.055,'#ffd9e6',0,.3,0)                      // cup
 sput('tri',hx,hh+.058,hz,.114,.125,.012,PINK,0,.3)
 sput('seed',hx,hh+.18,hz,.032,.032,.032,AMBER,0,0,0,true)                      // seed lantern
 // the little floating orchard held above the head by three water jets
 const dy=hy+.34
 for(const [dx,dz] of [[-.05,.0],[.05,.02],[.0,-.05]])sbeam([IX+dx*.4,hy+.10,IZ+dz*.4],[IX+dx*1.6,dy-.02,IZ+dz*1.6],.005,'#bff6ff',true)
 sput('flute',IX,dy,IZ,.30,.045,.28,PLUM,0,.3,0)
 sput('flute',IX,dy+.026,IZ,.28,.014,.26,'#6edc8a',0,.3,0)
 for(const [dx,dz,c] of [[-.07,.02,PEARL],[.05,-.03,'#ffe0b3'],[.08,.06,PEARL]]){
   sbox(IX+dx,dy+.058,IZ+dz,.045,.04,.045,c)
   sput('tri',IX+dx,dy+.078,IZ+dz,.062,.035,.062,CORAL,0,.3)
   sput('seed',IX+dx,dy+.052,IZ+dz-.024,.02,.02,.01,GOLD,0,0,0,true)
 }
 sput('seed',IX-.06,dy+.12,IZ-.04,.03,.045,.03,MINT,0,0,0,true)                 // tiny tree glow
 sbeam([IX-.06,dy+.04,IZ-.04],[IX-.06,dy+.10,IZ-.04],.006,'#604457')
 for(const [dx,dy2,dz] of [[-.14,.05,-.16],[.19,.10,.06],[-.1,.2,.1],[.1,.26,-.08]])
   sput('seed',IX+dx,bodyY+dy2+.15,IZ+dz,.03,.04,.03,'#bff6ff',0,0,0,true)   // rising droplets

 // =====================================================================================================================
 // Pearl stepping stones (echo the Pond's pearl trail) and petal boats
 // =====================================================================================================================
 // trail: from the south-west corner of the lagoon, curving to the island's west shore, and out the east side
 const pearls=[[-31.45,44.38],[-31.2,44.55],[-30.95,44.72],[-30.72,44.86],[-30.5,44.78],[-30.38,44.58],[-29.5,44.85],[-29.32,44.7],[-29.12,44.5]]
 pearls.forEach(([x,z],i)=>{
   const r=.07-i%3*.008
   put('round',x,WLO+.015,z,r*2,.05,r*2,PEARL)
   put('seed',x-r*.3,WLO+.04,z-r*.3,r*.9,r*.7,r*.9,'#ffffff',0,0,0,true)
 })
 // petal boat: curved petal hull, cream cup, little sail, lantern, plus swept bow-wave & directional V-wake. h = heading
 const boat=(x,y,z,h,c,sail,lantern=true)=>{
   const fx=cos(h), fz=sin(h), px=-fz, pz=fx
   put('round',x,y+.018,z,.22,.038,.10,c,0,h,0)
   put('round',x+fx*.10,y+.026,z+fz*.10,.07,.028,.05,c,0,h,0)                     // raised prow
   put('round',x,y+.034,z,.14,.03,.062,'#fff0d8',0,h,0)                           // cup
   // Broadside to the Sluice, with a contrasting folded edge and seed finial.
   const tip=[x,y+.245,z],fold=[x,y+.054,z-.03]
   for(const k of [-1,1])face(tip,fold,[x+k*.109*cos(h),y+.054,z+k*.109*sin(h)],sail,k>0?.74:1.14)
   beam([x,y+.033,z],tip,.005,INDIGO)
   ripple(x,y+.012,z,.146,.01,PEARL,h)
   put('seed',x,y+.245,z,.032,.032,.032,AMBER,0,0,0,true)
   if(lantern)put('seed',x-cos(h)*.085,y+.058,z-sin(h)*.085,.04,.045,.04,AMBER,0,0,0,true)
   // Directional bow-wave foam strips, diverging Kelvin V-wake arms & nested stern chevrons
   // Shelf WATER pad top is WHI+.006 (glow WHI+.010); Lagoon WATER pad top is WLO+.002 (glow WLO+.010)
   const b=y===WHI?shelfBounds:lagoonBounds
   const wy=y===WHI?WHI+.0138:WLO+.0124, wy2=y===WHI?WHI+.0124:WLO+.0112
   const pt=(f,s)=>[x+f*fx+s*px, z+f*fz+s*pz]
   for(const s of [-1,1]){
     const d=s>0?.00025:0                                                         // 0.25 mm port/starboard stagger prevents apex z-fighting
     const [bf0,bf1]=[pt(.132,s*.014),pt(.032,s*.062)]                            // swept bow-wave cheek foam
     foamStrip(bf0[0],bf0[1],bf1[0],bf1[1],wy+d,.014,.0022,FOAM,b)
     const [mh0,mh1]=[pt(.025,s*.064),pt(-.075,s*.074)]                           // hull-side foam edge
     foamStrip(mh0[0],mh0[1],mh1[0],mh1[1],wy2+d,.012,.0018,FOAM2,b)
     const [vw0,vw1]=[pt(-.060,s*.068),pt(-.185,s*.118)]                          // inner diverging V-wake arm
     foamStrip(vw0[0],vw0[1],vw1[0],vw1[1],wy+d,.015,.0022,FOAM2,b)
     const [ow0,ow1]=[pt(-.195,s*.123),pt(-.305,s*.168)]                          // outer diverging V-wake arm
     foamStrip(ow0[0],ow0[1],ow1[0],ow1[1],wy2+d,.012,.0018,FOAM3,b)
     const [c10,c11]=[pt(-.125,s*.005),pt(-.185,s*.066)]                          // primary stern V-chevron
     foamStrip(c10[0],c10[1],c11[0],c11[1],wy+d,.013,.0022,FOAM,b)
     const [c20,c21]=[pt(-.215,s*.008),pt(-.275,s*.088)]                          // secondary trailing V-chevron
     foamStrip(c20[0],c20[1],c21[0],c21[1],wy2+d,.011,.0018,FOAM3,b)
   }
 }
 boat(-30.85,WHI,43.86,.3,PINK,'#ff5266')                  // shelf: easy reach for the wheelchair side
 boat(-29.45,WHI,43.96,-.4,AMBER,'#ffe278')
 boat(-31.3,WLO,44.9,.7,CORAL,'#fff0d8')
 boat(-29.25,WLO,44.4,-.8,PEACH,PINK)
 boat(-30.7,WLO,44.52,1.9,'#c8b3ff','#fff0d8')
 // a docked basket of spare petals on the shelf, at the near edge
 for(let i=0;i<4;i++)put('round',-29.0+(i%2)*.06,WHI+.012+i*.014,43.8+(i>1?.05:0),.10,.016,.05,[PINK,PEACH,'#c8b3ff',AMBER][i],0,.5+i*.7,0)

 // =====================================================================================================================
 // Ripple panel, hung at 3.6 m
 // =====================================================================================================================
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 g.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})))
 const PW=3.3, PD=1.8, PCY=3.6, PCZ=44.3, tilt=-.17               // north edge lower so the face tips toward the Sluice exit
 const ceil=F+4.64
 const yS=PCY+PD/2*Math.sin(-tilt), yN=PCY-PD/2*Math.sin(-tilt)
 const zS=PCZ-PD/2*Math.cos(tilt), zN=PCZ+PD/2*Math.cos(tilt)
 // frame (pale jade lacquer) and hangers
 const fr=(a,b)=>beam(a,b,.035,'#bfe9dc')
 const c=[[CX-PW/2,yS,zS],[CX+PW/2,yS,zS],[CX+PW/2,yN,zN],[CX-PW/2,yN,zN]]
 for(let i=0;i<4;i++)fr(c[i],c[(i+1)%4])
 for(const p of c){
   beam(p,[p[0],ceil,p[2]],.012,'#d8f3ea')
   put('flute',p[0],ceil,p[2],.07,.04,.07,'#bfe9dc')
 }
 // panel with ripple texture
 const rip=(()=>{
   const cv=document.createElement('canvas');cv.width=1024;cv.height=560
   const a=cv.getContext('2d')
   const gr=a.createLinearGradient(0,0,0,560);gr.addColorStop(0,'#a9f2de');gr.addColorStop(1,'#4fd1b5');a.fillStyle=gr;a.fillRect(0,0,1024,560)
   a.lineWidth=7
   for(const [cx,cy,n] of [[250,220,9],[700,330,10],[470,110,6],[880,120,5],[150,470,5]]){
     for(let k=1;k<=n;k++){
       a.strokeStyle=`rgba(255,255,255,${.85-k*.07})`;a.beginPath();a.ellipse(cx,cy,k*34,k*20,0,0,tau);a.stroke()
       a.strokeStyle=`rgba(10,120,110,${.55-k*.04})`;a.beginPath();a.ellipse(cx,cy,k*34+11,k*20+7,0,0,tau);a.stroke()
     }
   }
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 })()
 const panel=new T.Mesh(new T.PlaneGeometry(PW,PD),new T.MeshBasicMaterial({map:rip,transparent:true,opacity:.58,depthWrite:false,side:T.DoubleSide}))
 panel.position.copy(V(CX,PCY,PCZ));panel.rotation.x=-PI/2+tilt;panel.name='ripplePanel';g.add(panel)
 // plaque hung under the south edge, readable from the Sluice exit
 sign('Little Lagoon',CX,yS-.34,zS-.01,1.5,.3,'#124f55',0,'#d8fbe9')
 for(const s of [-1,1])beam([CX+s*.6,yS-.17,zS],[CX+s*.6,yS-.02,zS],.008,'#d8f3ea')

 // =====================================================================================================================
 // Jade light thrown by the panel: floor pool, caustics on the water, a faint shaft
 // =====================================================================================================================
 const mkLight=rings=>{
   const cv=document.createElement('canvas');cv.width=512;cv.height=320
   const a=cv.getContext('2d')
   const rg=a.createRadialGradient(256,160,10,256,160,250);rg.addColorStop(0,'rgba(120,250,210,.62)');rg.addColorStop(.55,'rgba(70,210,175,.26)');rg.addColorStop(1,'rgba(40,180,150,0)')
   a.save();a.translate(256,160);a.scale(1,.62);a.translate(-256,-160);a.fillStyle=rg;a.fillRect(0,-100,512,520);a.restore()
   if(rings){
     a.globalCompositeOperation='lighter';a.strokeStyle='rgba(210,255,240,.6)';a.lineWidth=3
     for(const [cx,cy,n] of [[170,150,6],[330,190,7],[250,90,4]])for(let k=1;k<=n;k++){a.beginPath();a.ellipse(cx,cy,k*20,k*12,0,0,tau);a.stroke()}
   } else {   // floor: a few faint wobbling caustic bands instead of rings
     a.globalCompositeOperation='lighter';a.strokeStyle='rgba(190,255,235,.16)';a.lineWidth=6
     for(let r=0;r<7;r++){a.beginPath();for(let x=60;x<=452;x+=8){const y=70+r*30+Math.sin(x*.05+r*1.7)*10;x===60?a.moveTo(x,y):a.lineTo(x,y)}a.stroke()}
   }
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t
 }
 const light=mkLight(true), floorLight=mkLight(false)
 const lightMat=new T.MeshBasicMaterial({map:floorLight,transparent:true,opacity:.25,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2})
 const floorPool=new T.Mesh(new T.PlaneGeometry(4.6,3.3),lightMat)
 floorPool.rotation.x=-PI/2;floorPool.position.copy(V(CX,F+.012,43.7));floorPool.name='lagoonLightPool';g.add(floorPool)
 const surf=new T.Mesh(new T.PlaneGeometry(W-.3,LZ1-LZ0-.25),new T.MeshBasicMaterial({map:light,transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}))
 surf.rotation.x=-PI/2;surf.position.copy(V(CX,WLO+.006,(LZ0+LZ1)/2+.02));surf.name='lagoonCaustics';g.add(surf)
 const surf2=new T.Mesh(new T.PlaneGeometry(W-.4,SZ1-SZ0-.25),surf.material)
 surf2.rotation.x=-PI/2;surf2.position.copy(V(CX,WHI+.006,(SZ0+SZ1)/2+.04));surf2.name='shelfCaustics';g.add(surf2)
 const shaft=new T.Mesh(new T.CylinderGeometry(.95,1.28,PCY-WLO-.02,4,1,true),new T.MeshBasicMaterial({color:'#7fe8cf',transparent:true,opacity:.035,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 shaft.rotation.y=PI/4;shaft.scale.set(1.75,1,.95);shaft.position.copy(V(CX,(PCY+WLO)/2-.04,PCZ));shaft.name='lagoonShaft';g.add(shaft)

 // =====================================================================================================================
 // Night layer (cool and dim; the viewer shows every group named night* only at night)
 // =====================================================================================================================
 const n=group('night0')
 const glow=new T.Mesh(new T.PlaneGeometry(W-.28,LZ1-LZ0-.24),new T.MeshBasicMaterial({color:'#2fb89f',transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4}))
 glow.rotation.x=-PI/2;glow.position.copy(V(CX,WLO+.01,(LZ0+LZ1)/2+.02));glow.name='lagoonWaterGlow';n.add(glow)
 const glow2=new T.Mesh(new T.PlaneGeometry(W-.38,SZ1-SZ0-.24),glow.material)
 glow2.rotation.x=-PI/2;glow2.position.copy(V(CX,WHI+.01,(SZ0+SZ1)/2+.04));glow2.name='shelfWaterGlow';n.add(glow2)
 const pg=new T.Mesh(new T.PlaneGeometry(PW,PD),new T.MeshBasicMaterial({map:rip,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 pg.position.copy(V(CX,PCY-.005,PCZ));pg.rotation.x=-PI/2+tilt;pg.name='ripplePanelGlow';n.add(pg)
 const nPool=new T.Mesh(new T.PlaneGeometry(3.8,2.7),new T.MeshBasicMaterial({map:floorLight,transparent:true,opacity:.45,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}));nPool.rotation.x=-PI/2;nPool.position.copy(V(CX,F+.018,43.7));n.add(nPool)
 const sp=new T.SpotLight('#7fe8d0',60,8,.75,.6,2);sp.position.copy(V(CX,PCY-.1,PCZ));sp.target.position.copy(V(CX,WLO,PCZ+.2));n.add(sp,sp.target)
 const fill=new T.PointLight('#6fa8ff',6,5,2);fill.position.copy(V(CX,1.5,42.6));n.add(fill)
 for(const [x,z] of [[-31.45,44.38],[-30.72,44.86],[-30.38,44.58],[-29.32,44.7]])put('seed',x,WLO+.05,z,.06,.06,.06,'#d8fff2',0,0,0,true)
}

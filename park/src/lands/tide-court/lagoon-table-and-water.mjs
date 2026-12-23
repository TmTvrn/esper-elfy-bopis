// The Little Lagoon table body, its shelf and basin, the spill and the foam on the water.
import {X0,LZ0,W,LZ1,F,LO,JADE,X1,PEARL,IX,IZ,WLO,SZ0,SZ1,JADE2,HI,WHI,CX,CORAL,SHALLOW,WATER,PI} from './little-lagoon-layout.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildLagoonTableAndWater({pad,put,box,quad,ripple}){


 // =====================================================================================================================
 // Table body (sculpted pearl rim mouldings, recessed lagoon basin depth, underwater depth rings & caustic glow steps)
 // =====================================================================================================================
 // toe plinth and body of the lagoon block (child height)
 pad([X0+.04,LZ0,W-.08,LZ1-LZ0-.04],F,.08,'#0d4845')
 pad([X0,LZ0,W,LZ1-LZ0],F+.08,LO-F-.08-.065,JADE)
 // sculpted fascia panel reveals on lagoon body (far side and ends)
 pad([X0+.10,LZ1-.01,W-.20,.016],F+.14,.32,'#196e67')
 pad([X0+.10,LZ1-.01,W-.20,.018],F+.455,.018,'#32a999')
 for(const x of [X0-.006,X1-.010])pad([x,LZ0+.08,.016,LZ1-LZ0-.16],F+.14,.32,'#196e67')
 // pearl fascia dots on the far face and both ends (the faces seen from the island aisle and from the sides)
 for(let i=0;i<10;i++)put('seed',X0+.18+i*(W-.36)/9,F+.30,LZ1+.008,.10,.13,.05,PEARL)
 for(const [x,s] of [[X0,-1],[X1,1]])for(let j=0;j<4;j++)put('seed',x+s*.008,F+.30,LZ0+.14+j*.24,.05,.13,.10,PEARL)
 // Sculpted 3-tier rim moulding helper: dark underside shadow reveal -> pale-mint cove -> overhanging pearl bullnose cap
 const rim=(x,z,w,d,y0,y1,c=PEARL)=>{
   const h=y1-y0
   box(x+w/2,y0+h*.14,z+d/2,w-.006,h*.28,d-.006,'#125853')
   box(x+w/2,y0+h*.44,z+d/2,w+.006,h*.34,d+.006,'#d2eae2')
   box(x+w/2,y0+h*.79,z+d/2,w+.020,h*.42,d+.020,c)
 }
 rim(X0,LZ1-.1,W,.1,LO-.065,LO)             // far rim
 rim(X0,LZ0,.1,LZ1-LZ0,LO-.065,LO)          // west rim
 rim(X1-.1,LZ0,.1,LZ1-LZ0,LO-.065,LO)       // east rim
 rim(X0,LZ0,W,.1,LO-.065,LO)                // near rim = the weir wall under the shelf
 // Rounded corner cap bosses on lagoon corners
 for(const cx of [X0+.045,X1-.045])for(const cz of [LZ0+.045,LZ1-.045])
   put('post',cx,LO-.015,cz,.125,.030,.125,'#f7fbf6')
 // Recessed lagoon basin inner wet-tile walls (dropping from rim underside to basin floor with meniscus sheen)
 const bWall=(x,z,w,d,y0,y1)=>{
   box(x+w/2,(y0+y1)/2,z+d/2,w,y1-y0,d,'#1d8780')
   box(x+w/2,y1-.010,z+d/2,w,0.020,d,'#125a57')
 }
 bWall(X0+.10,LZ1-.116,W-.20,.016,F+.515,LO-.008)
 bWall(X0+.10,LZ0+.10,W-.20,.016,F+.515,LO-.008)
 bWall(X0+.10,LZ0+.10,.016,LZ1-LZ0-.20,F+.515,LO-.008)
 bWall(X1-.116,LZ0+.10,.016,LZ1-LZ0-.20,F+.515,LO-.008)
 // Stepped underwater bathymetry terraces (cleanly beneath surf at WLO+.006 and N06b wakes at WLO+.0112..0126)
 pad([X0+.10,LZ0+.10,W-.20,LZ1-LZ0-.20],F+.515,.056,'#7ce9cf')              // shallow outer shelf (top WLO-.004)
 pad([X0+.17,LZ0+.16,W-.34,LZ1-LZ0-.32],F+.515,.0585,'#48d5bf')             // mid-shallow aqua terrace (top WLO-.0015)
 pad([X0+.26,LZ0+.22,W-.52,LZ1-LZ0-.44],F+.515,.0605,'#23afa2')             // mid-deep jade terrace (top WLO+.0005)
 pad([X0+.36,LZ0+.28,W-.72,LZ1-LZ0-.56],F+.515,.0620,'#168a87')             // deep lagoon centre (top WLO+.002)
 // Painted underwater depth contour rings & aquamarine caustic glow steps beneath the water surface
 function depthRing(cx,cz,rx,rz,w,y,c,segs=24){
   const clampX=v=>Math.max(X0+.13,Math.min(X1-.13,v))
   const clampZ=v=>Math.max(LZ0+.13,Math.min(LZ1-.13,v))
   const p=(i,dr)=>[clampX(cx+(rx+dr)*cos(i*tau/segs)),y,clampZ(cz+(rz+dr)*sin(i*tau/segs))]
   for(let i=0;i<segs;i++)quad(p(i,0),p(i+1,0),p(i+1,w),p(i,w),c,1)
 }
 depthRing(IX,IZ,.48,.36,.038,WLO+.0032,'#5ce2cf',28)
 depthRing(IX,IZ,.58,.41,.026,WLO+.0026,'#34c4b5',28)
 depthRing(IX,IZ,.39,.31,.032,WLO+.0040,'#9af8e6',24)
 // Underwater caustic glow diamond steps across open lagoon floor (strictly at WLO+.0034, below surf & wakes)
 for(const [cx,cz,rx,rz] of [[-31.18,44.62,.19,.11],[-30.72,44.46,.15,.09],[-29.36,44.72,.17,.10],[-31.38,44.82,.12,.08]]){
   const y=WLO+.0034
   quad([cx-rx,y,cz],[cx,y,cz-rz],[cx+rx,y,cz],[cx,y,cz+rz],'#7cf0dc',1)
   quad([cx-rx*.52,y+.0006,cz],[cx,y+.0006,cz-rz*.52],[cx+rx*.52,y+.0006,cz],[cx,y+.0006,cz+rz*.52],'#b4fff0',1)
 }

 // tide shelf (0.85 m rim). Open underneath: posts at the two ends only (0.72 m clear knee space preserved).
 const sy=F+.72
 pad([X0,SZ0+.002,W,SZ1-SZ0-.002],sy,.10,JADE2)                             // slab body (underside strictly at sy = F+.72)
 pad([X0+.02,SZ0+.001,W-.04,.014],sy,.024,'#0f4f4c')                        // dark lower lip along the knee side
 pad([X0+.08,SZ0-.004,W-.16,.012],sy+.032,.054,'#1c7c73')                   // recessed apron panel along wheelchair front
 pad([X0+.08,SZ0-.005,W-.16,.014],sy+.082,.014,'#38b5a3')                   // crisp upper highlight reveal under rim
 rim(X0-.05,SZ0-.035,W+.10,.13,F+.79,HI,'#ffffff')                          // near rim (open wheelchair edge, zero tall barriers)
 rim(X0-.05,SZ0,.15,SZ1-SZ0,F+.80,HI,'#ffffff')                              // west rim
 rim(X1-.10,SZ0,.15,SZ1-SZ0,F+.80,HI,'#ffffff')                              // east rim
 rim(X0,SZ1-.06,1.5,.06,F+.814,HI)                                          // far rim, west part (the spill gap is x -30.25..-29.95)
 rim(X0+1.8,SZ1-.06,W-1.8,.06,F+.814,HI)                                    // far rim, east part
 for(const cx of [X0+.036,X1-.036])for(const cz of [SZ0+.034,SZ1-.032])
   put('post',cx,HI-.014,cz,.10,.028,.10,'#f7fbf6')                         // rounded corner cap bosses on shelf rim
 // Recessed tide-shelf inner wet basin walls & meniscus line (clean break at spill gap x -30.25..-29.95)
 bWall(X0+.07,SZ0+.065,W-.14,.014,F+.812,HI-.005)
 bWall(X0+.07,SZ0+.065,.014,SZ1-SZ0-.125,F+.812,HI-.005)
 bWall(X1-.084,SZ0+.065,.014,SZ1-SZ0-.125,F+.812,HI-.005)
 bWall(X0+.07,SZ1-.074,1.43,.014,F+.812,HI-.005)
 bWall(X0+1.80,SZ1-.074,W-1.87,.014,F+.812,HI-.005)
 // Stepped shelf bathymetry terraces & underwater caustic shimmer (strictly below surf2 at WHI+.006 and wakes at WHI+.0124)
 pad([X0+.07,SZ0+.065,W-.14,SZ1-SZ0-.125],F+.814,.015,'#b4fbf4')            // outer shallow shelf (top WHI-.001)
 pad([X0+.14,SZ0+.12,W-.28,SZ1-SZ0-.23],F+.814,.0175,'#62f0ea')             // mid aqua channel (top WHI+.0015)
 pad([X0+.24,SZ0+.17,W-.48,SZ1-SZ0-.33],F+.814,.0200,'#2ad6dc')             // deep shelf trough (top WHI+.004)
 for(const [cx,cz,rx,rz] of [[-31.18,43.84,.18,.08],[-30.35,43.86,.22,.09],[-29.68,43.84,.20,.08],[-29.08,43.85,.13,.07]]){
   const y=WHI+.0048
   quad([cx-rx,y,cz],[cx,y,cz-rz],[cx+rx,y,cz],[cx,y,cz+rz],'#7cf2df',1)
   quad([cx-rx*.48,y+.0005,cz],[cx,y+.0005,cz-rz*.48],[cx+rx*.48,y+.0005,cz],[cx,y+.0005,cz+rz*.48],'#bcfff3',1)
 }
 // two sculpted end frames (knee clearance strictly 0.72 m high, 2.65 m wide clear between them)
 for(const [x,inS] of [[X0+.05,1],[X1-.15,-1]]){
   pad([x,SZ0+.04,.10,SZ1-SZ0-.08],F,.72,JADE)                              // core leg frame
   pad([x-.006,SZ0+.036,.112,SZ1-SZ0-.072],F,.055,'#0e4845')                // recessed dark toe-kick plinth
   pad([x+(inS>0?.088:-.004),SZ0+.055,.016,SZ1-SZ0-.11],F+.055,.65,'#155f59') // darker beveled inner face facing knee opening
   pad([x+.012,SZ0+.034,.076,.014],F+.08,.60,'#2b9b8b')                     // sunlit front vertical chamfer highlight
 }
 // support wall behind the knee space (the lagoon block's near face), painted pale so the knee space reads as intentional
 pad([X0,SZ1,W,.06],F+.54,.18,'#16615c')
 // pearl nosing on the wheelchair edge: a row of sculpted pearl bumper domes on the near rim
 for(let i=0;i<7;i++){
   const px=X0+.10+i*(W-.20)/6
   put('post',px,HI+.008,SZ0+.03,.13,.016,.13,'#bfe2da')
   put('round',px,HI+.048,SZ0+.03,.115,.098,.115,'#ffffff')
 }
 for(const px of [X0+.02,X1-.02])put('round',px,HI+.06,SZ1-.03,.14,.12,.14,'#ffffff')
 // wheelchair marker: a small coral inlay plate in the middle of the near rim
 box(CX,F+.778,SZ0-.002,.52,.048,.014,'#d95f6f')
 box(CX,F+.778,SZ0-.006,.48,.038,.012,CORAL)

 // =====================================================================================================================
 // Spill from the shelf down into the lagoon
 // =====================================================================================================================
 const sx=-30.1
 box(sx,WHI+.006,SZ1-.015,.30,.012,.045,'#ecfffb',0,0,0,true)               // bright foam crest bar at weir lip
 box(sx,F+.70,SZ1+.0,.30,.27,.045,SHALLOW,0,0,0,true)                       // sheet of water over the weir wall
 for(const dx of [-.10,0,.10])box(sx+dx,F+.70,SZ1+.026,.024,.24,.012,'#d8fff7',0,0,0,true) // glistening vertical cascade ribs
 put('box',sx,F+.60,SZ1+.17,.30,.05,.38,WATER,.9,0,0,true)                  // fall into the lagoon
 for(let i=0;i<3;i++)put('band',sx+(i-1)*.08,WLO+.007,LZ0+.22+i*.04,.07+i*.03,.07+i*.03,.5,PEARL,PI/2,0,0,true)
 ripple(sx,WLO+.0115,LZ0+.25,.11,.013,'#f0fffc',.4)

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
 return {FOAM,FOAM2,FOAM3,lagoonBounds,shelfBounds,foamStrip}
}

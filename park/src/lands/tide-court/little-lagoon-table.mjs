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
//   S7/E run      stands against the table's east end (plan_front.py)
//   Slime Division bench x -27.5..-26.62, z 45.65..47.85 (clear)
//   Sluice side: z 42..43.5 is 1.5 m of open floor, then the sluice itself, so the exit path never narrows below 1.5 m.
// Original alien forms only: no Earth animals, no humans, no real marks. The Tidekeeper is the park's own central character,
// shrunk to a table island with the spring's signature: dome head, two gold eyes, a water-twist body, leaf fins, coral crown,
// the little floating orchard above, and the pink sixth boat on its palm.
import * as T from 'three'
import {ctx,cos,sin,tau} from '../../core/scene-context.mjs'
import {F,PEARL,X0,X1,SZ0,SZ1,LZ0,LZ1,WHI} from './little-lagoon-layout.mjs'
import {buildAgateArch} from './agate-arch.mjs'
import {buildLagoonBeachRelief} from './lagoon-beach-relief.mjs'
import {buildLagoonTableAndWater} from './lagoon-table-and-water.mjs'
import {buildTidekeeperIsland} from './tidekeeper-island.mjs'
import {buildLagoonBoatsAndToys} from './lagoon-boats-and-toys.mjs'
import {buildRipplePanel} from './ripple-panel.mjs'



          // tide shelf z range (near side, wheelchair side)
           // lagoon block z range
           // working heights: rim tops
        // water surfaces
          // Tidekeeper island

export default function buildLittleLagoon(){
 const {put:rawPut,box,pad,beam,tube,sign,group}=ctx
 // Sizes below are diameters for round/seed/stone (the unit meshes are radius 1) and for the width and depth of flute/post.
 const put=(k,x,y,z,w,h,d,...r)=>k==='round'||k==='seed'||k==='stone'?rawPut(k,x,y,z,w/2,h/2,d/2,...r):k==='flute'||k==='post'?rawPut(k,x,y,z,w/2,h,d/2,...r):rawPut(k,x,y,z,w,h,d,...r)
 const g=group('lagoon0')
 // Faceted cut stone, foliage, painted contact shadows, hull bevels and inlays share one vertex-coloured batch.
 // Each triangle receives a fixed value so the thin veins stay visible in shade.
 const vertices=[], colours=[]
 function face(a,b,c,ink,value=1){
   const col=new T.Color(ink).multiplyScalar(value)
   for(const [x,y,z] of [a,b,c]){vertices.push(x,y,-z);colours.push(col.r,col.g,col.b)}
 }
 const quad=(a,b,c,d,ink,v=1)=>{face(a,b,c,ink,v);face(a,c,d,ink,v*.9)}
 // Flat floor disc/ellipse helper for crisp painted contact shadows (strictly flush on floor, zero physical obstruction).
 function shadowDisc(cx,cz,rx,rz,y,ink,segs=16){
   const c=[cx,y,cz]
   for(let i=0;i<segs;i++){
     const a0=i*tau/segs, a1=(i+1)*tau/segs
     face(c,[cx+rx*cos(a0),y,cz+rz*sin(a0)],[cx+rx*cos(a1),y,cz+rz*sin(a1)],ink,1)
   }
 }
 const {spray}=buildAgateArch({quad,beam,face,put})
 buildLagoonBeachRelief({box,face,quad,put,beam,spray})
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
 // Crisp painted floor contact shadows (flat at F+.0015..0028: grounding Villa, stepping stones & table legs, zero knee-space obstruction).
 shadowDisc(-32.95,43.35,1.22,.49,F+.0016,'#114f5e',20)
 shadowDisc(-32.95,43.35,1.11,.41,F+.0024,'#093542',20)
 // Soft ambient occlusion footprint under the table overhang & tight dark contact shadows under the two end frames and lagoon plinth.
 quad([X0-.06,F+.0016,SZ0+.02],[X1+.06,F+.0016,SZ0+.02],[X1+.06,F+.0016,LZ1+.08],[X0-.06,F+.0016,LZ1+.08],'#104d5d',1)
 quad([X0-.02,F+.0024,LZ0-.04],[X1+.02,F+.0024,LZ0-.04],[X1+.02,F+.0024,LZ1+.05],[X0-.02,F+.0024,LZ1+.05],'#093542',1)
 for(const lx of [X0+.05,X1-.15]){
   quad([lx-.09,F+.0020,SZ0-.03],[lx+.19,F+.0020,SZ0-.03],[lx+.19,F+.0020,SZ1+.03],[lx-.09,F+.0020,SZ1+.03],'#0d4250',1)
   quad([lx-.035,F+.0028,SZ0+.005],[lx+.135,F+.0028,SZ0+.005],[lx+.135,F+.0028,SZ1-.005],[lx-.035,F+.0028,SZ1-.005],'#072c38',1)
 }
 // Broken arcs tessellated directly into the dry floor and the water.
 function ripple(x,y,z,r,width,c,phase=0){
   const p=(i,d)=>[x+d*cos(i*tau/24+phase),y,z+d*sin(i*tau/24+phase)]
   for(let i=0;i<24;i++)if(i%8!==0)quad(p(i,r),p(i+1,r),p(i+1,r+width),p(i,r+width),c)
 }
 for(const [i,[x,z,r]] of [[-31.47,42.18,.094],[-31.17,42.39,.142],[-30.72,42.69,.155],[-30.25,42.99,.14],[-29.94,43.31,.083]].entries()){
   shadowDisc(x+.016,z+.016,r*1.12,r*1.12,F+.0026,'#0b3f4e',14)
   ripple(x,F+.008,z,r*1.7,.021,'#78ebea',i*.31)
   ripple(x,F+.009,z,r*2.45,.018,'#5ee0ff',i*.31+.9)
   ripple(x,F+.0095,z,r*3.2,.013,i%2?'#ff9ad0':'#b69cff',i*.31+1.7)
   put('post',x,F+.006,z,r*2.04,.012,r*2.04,'#dfd3b2')
   put('post',x,F+.0125,z,r*1.90,.005,r*1.90,'#fff4d8')
   put('post',x,F+.0155,z,r*1.65,.002,r*1.65,'#fff9e8',0,0,0,true)
 }
 for(const [x,z,r] of [[-31.32,43.84,.118],[-30.52,43.78,.066],[-30.2,43.92,.075],[-29.03,43.85,.062]]){
   put('round',x,WHI+.026,z,r*1.8,.083,r*1.8,PEARL)
   for(const k of [1.23,1.65])ripple(x,WHI+.012,z,r*k,.009,'#edfffa',k)
 }
 const {FOAM,FOAM2,FOAM3,lagoonBounds,shelfBounds,foamStrip}=buildLagoonTableAndWater({pad,put,box,quad,ripple})
 buildTidekeeperIsland({put,beam,box,tube})
 buildLagoonBoatsAndToys({put,face,quad,beam,ripple,shelfBounds,lagoonBounds,foamStrip,FOAM,FOAM2,FOAM3})
 buildRipplePanel({vertices,colours,g,beam,put,sign,box,group})
}

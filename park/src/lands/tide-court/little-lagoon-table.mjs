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
import {V,ctx,cos,sin,tau} from '../../core/scene-context.mjs'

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
 // A folded, stepped banded agate-geode seam sweeping across the ceiling and curving down both west and east edges.
 const arch=[
   [-35.34,.08,43.18],[-35.22,.66,43.30],[-35.33,1.48,43.60],[-35.14,2.26,43.94],
   [-34.72,2.72,44.18],[-34.23,2.94,44.51],[-33.55,3.16,44.84],[-32.73,3.10,45.04],
   [-32.25,2.90,45.16],[-31.63,2.94,45.36],[-31.18,2.78,45.40],[-30.50,2.92,45.45],
   [-29.69,2.81,45.39],[-29.12,2.94,45.28],[-28.64,2.87,45.12],[-27.96,3.08,44.86],
   [-27.30,2.94,44.54],[-26.72,2.58,44.08],[-26.20,2.20,43.46],[-26.12,1.46,43.36],
   [-26.08,.74,43.28],[-26.06,.08,43.22]
 ]
 // Banded crystalline strata: deep teal underside -> turquoise & cream-aqua quartz veins -> warm peach/coral agate ->
 // faceted amethyst/lilac crystalline veins -> crisp dark obsidian/basalt outer mineral rind.
 const strata=[
   ['#144a5e',.085,0,0],
   ['#3bc7b5',.115,.035,-.025],
   ['#9cf6e6',.052,.015,-.012],
   ['#1e6476',.095,-.028,.020],
   ['#ffae74',.115,.032,-.024],
   ['#ef6d72',.118,.018,-.014],
   ['#b3457d',.110,-.024,.018],
   ['#682b7a',.120,.028,-.022],
   ['#a956cf',.125,.022,-.018],
   ['#e3adff',.050,.016,-.014],
   ['#532b7a',.135,-.022,.020],
   ['#2c1e52',.180,.025,-.018],
   ['#171336',.280,0,0]
 ]
 // Inner forward-facing cutaway bevel thickness along the innermost turquoise arch lip so it reads as solid carved stone.
 const innerBack=arch.map(([x,y,z],i)=>[
   Math.max(-35.42,Math.min(-26.04,x+(i<4?-.06:i>17?.06:0))),
   Math.min(4.64,y+(i<3||i>18?.02:.09)),
   z+.16
 ])
 for(let i=1;i<arch.length;i++)quad(innerBack[i-1],innerBack[i],arch[i],arch[i-1],'#144658',.74+.16*sin(i*2.1))
 let prev=arch, accOff=0, accZ=0
 for(let j=0;j<strata.length;j++){
   const [ink,stepW,stepY,stepZ]=strata[j]
   // Optional stepped mineral terrace riser at crisp crystalline band transitions
   if(stepY!==0||stepZ!==0){
     const stepped=prev.map(([x,y,z],i)=>{
       const side=i<4||i>17
       return [
         Math.max(-35.42,Math.min(-26.04,x+(i<4?-Math.abs(stepZ)*.9:i>17?Math.abs(stepZ)*.9:0))),
         Math.min(4.64,y+(side?stepY*.18:stepY)),
         Math.max(42.08,z+(side?stepZ*.5:stepZ))
       ]
     })
     const riserVal=stepY>0?1.16:.62
     for(let i=1;i<stepped.length;i++)quad(prev[i-1],prev[i],stepped[i],stepped[i-1],ink,riserVal*(.88+.12*sin(i*2.3+j)))
     prev=stepped
   }
   accOff+=stepW
   accZ+=.125
   const row=arch.map(([x,y,z],i)=>{
     const wave=accOff*(1+.22*cos(i*1.65+j*.37))+(j>9?(j-9)*.18:0)
     const isWest=i<5, isEast=i>16
     const xShift=(isWest?-1:isEast?1:0)*wave*.48
     const yScale=(i<3||i>18)?.10:(i===3||i===18)?.48:1
     const nx=Math.max(-35.42,Math.min(-26.04,x+xShift))
     const ny=Math.min(4.64,y+wave*yScale)
     const nz=Math.max(42.08,z-accZ+(isWest||isEast?0:.085*sin(i*2.9+j*1.8)))
     return [nx,ny,nz]
   })
   for(let i=1;i<row.length;i++)quad(prev[i-1],prev[i],row[i],row[i-1],ink,.82+.18*sin(i*2.1+j*1.3))
   prev=row
 }
 // Three warm cream-gold ceiling accent light slats tucked radially into the agate arch underside in front of the skylight.
 for(const [x0,x1] of [[-32.45,-32.0],[-30.3,-30.28],[-28.1,-28.55]]){
   beam([x0,3.46,43.95],[x1,3.06,44.75],.055,'#ffeaa0',true)
   beam([x0,3.43,43.93],[x1,3.03,44.73],.034,'#fffbe0',true)
 }
 // Hexagonal beveled quartz/amethyst crystal prism with bright specular crest facets & dark shadow facets.
 function crystal(x,y,z,h,tiltX=0,tiltZ=0,pal=['#c36bff','#f8d9ff','#5e2391']){
   const [mid,hi,lo]=pal
   const sides=6
   const ring=(i,t,r)=>[x+tiltX*t+h*r*cos(i*tau/sides+.25),y+h*t,z+tiltZ*t+h*r*sin(i*tau/sides+.25)]
   const apex=ring(0,1,0)
   for(let i=0;i<sides;i++){
     const b0=ring(i,0,.20), b1=ring(i+1,0,.20)
     const s0=ring(i,.68,.245), s1=ring(i+1,.68,.245)
     const c0=ring(i,.80,.195), c1=ring(i+1,.80,.195)
     const shade=[1.16,1.02,.76,.54,.68,.95][i]
     const ink=i===0||i===5?hi:i===3?lo:mid
     quad(b0,b1,s1,s0,ink,shade)
     quad(s0,s1,c1,c0,i<2||i===5?hi:mid,shade*1.08)
     face(c0,c1,apex,i===0||i===1||i===5?'#ffffff':hi,shade*1.12)
   }
 }
 // Multi-tooth amethyst crystal cluster anchored in dark mineral matrix.
 function crystalCluster(x,y,z,scale,dirX=1,dirZ=-1){
   put('stone',x,y,z,.95*scale,.44*scale,.46*scale,'#351c54',0,.25*dirX,.15*dirX)
   put('stone',x+dirX*.16*scale,y-.05*scale,z+dirZ*.08*scale,.62*scale,.32*scale,.36*scale,'#4d2875',0,-.3,.2)
   crystal(x,y+.02*scale,z+dirZ*.16*scale,.64*scale,.10*dirX*scale,-.06*scale)
   crystal(x-.22*scale,y+.01*scale,z+dirZ*.20*scale,.46*scale,-.18*scale,-.08*scale)
   crystal(x+.23*scale,y+.01*scale,z+dirZ*.18*scale,.42*scale,.22*scale,-.05*scale)
   crystal(x+dirX*.10*scale,y-.02*scale,z+dirZ*.28*scale,.30*scale,.14*dirX*scale,-.14*scale,['#d88cff','#ffffff','#7130a8'])
   crystal(x-dirX*.14*scale,y-.04*scale,z+dirZ*.25*scale,.24*scale,-.16*dirX*scale,-.10*scale,['#b255f0','#f5cfff','#4c1c78'])
 }
 // Faceted amethyst boulders: the arch lands on a rock jamb at each side instead of stopping in mid-air.
 const ico=new T.IcosahedronGeometry(1,0).attributes.position
 function rock(cx,cy,cz,rx,ry,rz,ink,turn=0){
   for(let i=0;i<ico.count;i+=3){
     const tri=[0,1,2].map(k=>{
       const x=ico.getX(i+k),y=ico.getY(i+k),z=ico.getZ(i+k),j=1+.16*sin(x*7.1+y*3.7+z*5.3+turn*9)
       return [cx+rx*j*(x*cos(turn)-z*sin(turn)),cy+ry*j*y,cz+rz*j*(x*sin(turn)+z*cos(turn))]
     })
     const up=(ico.getY(i)+ico.getY(i+1)+ico.getY(i+2))/3, side=(ico.getX(i)+ico.getX(i+1)+ico.getX(i+2))/3
     face(...tri,ink,.86+.42*up-.14*side+.08*sin(i*1.7+turn*5))
   }
 }
 for(const [x,y,z,rx,ry,rz,c] of [
   [-34.86,.34,43.30,.52,.40,.40,'#5b2a86'],[-34.98,.90,43.42,.46,.42,.36,'#7b3aa8'],[-34.80,1.45,43.52,.40,.42,.34,'#4a2170'],
   [-34.88,2.00,43.62,.44,.40,.36,'#6d309c'],[-34.58,2.48,43.80,.48,.38,.38,'#8f43bd'],[-34.02,2.86,44.02,.50,.34,.38,'#5b2a86'],
   [-34.52,.16,43.02,.30,.22,.26,'#8f43bd'],
   // The east foot stays slim: this is the way to the baths, and 1.2 m has to be free beside it.
   [-26.28,.36,43.02,.24,.42,.36,'#5b2a86'],[-26.27,.92,43.05,.23,.44,.35,'#7b3aa8'],[-26.29,1.48,43.08,.24,.44,.33,'#4a2170'],
   [-26.32,2.04,43.04,.28,.42,.38,'#6d309c'],[-26.86,2.50,43.50,.50,.40,.40,'#8f43bd'],[-27.22,2.88,43.98,.54,.34,.40,'#5b2a86'],
   [-26.24,.18,42.94,.18,.24,.22,'#8f43bd']
 ])rock(x,y,z,rx,ry,rz,c,x*3+y*5)
 for(const [x,y,z,h,tx,pal] of [
   [-34.62,.34,43.02,.66,.20],[-34.44,.18,43.12,.44,.34],[-34.72,1.20,43.18,.50,.28],[-34.52,2.20,43.42,.52,.30],
   [-26.2,.36,42.94,.58,-.04],[-26.24,.18,42.98,.34,-.05],[-26.2,1.22,42.94,.48,-.04],[-26.6,2.20,42.92,.52,-.30]
 ])crystal(x,y,z,h,tx,-.22*h,pal)
 function spray(x,y,z,r,drop=false){
   for(let i=0;i<8;i++){
     const a=i*2.4+z, l=r*(.77+.2*sin(i*7)),d=drop?-.95:.55
     const point=(t,w,h)=>[x+(drop?1:.25)*l*(cos(a)*t-sin(a)*w),y+l*h,z+l*(sin(a)*t+cos(a)*w)]
     const root=point(0,0,0),ridge=point(.47,0,d*.5+.21),tip=point(1,0,d-.5-.25*sin(i))
     for(const s of [-1,1]){
       const edge=point(.5,s*.24,d*.5+.05),c=['#2e7b54','#c4d63a','#5db447','#e5e24f'][i%4]
       face(root,ridge,edge,c,s>0?.64:1.02);face(ridge,tip,edge,c,s>0?.80:1.18)
     }
   }
   for(let i=0;i<3;i++){
     const px=x+r*(i-1)*(drop?.34:.12),py=y-r*(drop?1+i*.34:.25+.12*i)
     beam([x,y,z],[px,py,z-.04],r*.022,'#7c9434')
     put('round',px,py,z-.04,r*.26,r*.29,r*.26,'#ff98ad')
     put('stone',px-r*.045,py+r*.055,z-.04-r*.11,r*.085,r*.085,r*.085,PEARL,0,0,0,true)
   }
 }
 for(const [x,y,z,r] of [[-32.8,3.25,44.76,.41],[-28.2,3.26,44.5,.52],[-26.98,2.93,44.26,.37],[-33.5,3.21,44.56,.28],[-26.35,2.56,43.82,.27]])spray(x,y,z,r*1.35,true)
 // Hero crystal clusters framing top-left, top-right, bottom-left & bottom-right foreground corners (clear of S7/E & Villa).
 crystalCluster(-33.67,2.94,43.85,1.08,1,-1)
 crystalCluster(-27.45,2.81,43.95,1.05,-1,-1)
 crystalCluster(-26.48,2.36,43.68,.92,-1,-1)
 crystalCluster(-35.02,F+.08,43.82,.94,1,-1)
 crystalCluster(-26.20,F+.06,43.24,.72,-1,-1)
 crystalCluster(-26.16,F+.36,43.18,.55,-1,-1)
 // Small twinkling crystalline quartz teeth tucked along the upper turquoise/amethyst cutaway arch rim.
 for(const [x,y,z,h,tx] of [[-34.25,2.95,44.32,.22,.08],[-32.25,2.92,44.98,.20,.05],[-29.25,2.96,45.12,.21,-.06],[-27.95,3.06,44.68,.24,-.09]])
   crystal(x,y-.06,z,h,tx,-.06,['#dca0ff','#ffffff','#7d3bb3'])

 // Extra colour: wall-grown aqua, rose and citrine sprays, and hanging stalactite crystals along the arch lip (all above 1.9 m, clear of the sightline).
 const AQUA=['#4fe3d6','#e8fffb','#127c86'], ROSE=['#ff7fb0','#ffe0ee','#a02f66'], CITRINE=['#ffcf4d','#fff3b8','#b57812'], LILAC=['#c36bff','#f8d9ff','#5e2391']
 for(const [x,y,z,h,tx,pal] of [[-35.12,2.15,44.35,.46,.20,AQUA],[-35.12,2.0,44.62,.34,.16,ROSE],[-35.1,2.32,44.1,.30,.14,CITRINE],[-35.1,1.95,43.95,.26,.14,LILAC],
   [-26.2,2.05,44.1,.44,-.2,ROSE],[-26.2,1.9,44.34,.32,-.16,AQUA],[-26.2,2.22,43.86,.28,-.14,CITRINE]])
   crystal(x,y,z,h,tx,0,pal)
 arch.slice(4,19).forEach(([x,y,z],i)=>{
   if(i%2)return
   const pal=[LILAC,AQUA,ROSE,CITRINE][i/2%4|0]
   crystal(x,y-.015,z+.1,-(.2+.12*((i*7)%3)/2),.03*sin(i),0,pal)
 })

 // West-wall cutaway. A narrow relief above Splash Targets with layered mountain headlands,
 // waterfront boardwalk balustrade, stilt cabanas, sky clouds and closer fruiting palm trees.
 const wall=-35.31
 let last=F
 for(const [h,c] of [[.84,'#137e9b'],[1.35,'#2cced2'],[1.75,'#7eeedf'],[1.98,'#ccfaff'],[2.58,'#76daff'],[4.25,'#409fef']]){
   box(wall,(h+last)/2,46.56,.022,h-last,8.72,c,0,0,0,true)
   last=h
 }
 // Crisp faceted distant headland mountain ridges (flat flush relief on the west wall)
 const peaks=[
   [42.5,2.45,1.15,'#2e83a6'],[43.85,2.68,1.30,'#3795b5'],[45.35,2.52,1.20,'#2c7c9e'],
   [46.85,2.78,1.35,'#3d9dbd'],[48.55,2.60,1.25,'#3085a8'],[50.10,2.72,1.20,'#3c98b8']
 ]
 for(const [pz,py,w,c] of peaks){
   const x=wall+.017
   face([x,1.74,pz-w],[x,1.74,pz],[x,py,pz],c,1.12)
   face([x,1.74,pz],[x,1.74,pz+w],[x,py,pz],c,.84)
 }
 // Midground emerald/teal faceted headland slopes
 for(const [pz,py,w,c] of [[42.9,2.18,.88,'#3ca895'],[44.45,2.24,.95,'#49bc98'],[46.05,2.14,.85,'#389f8d'],[47.65,2.28,.98,'#50c49b'],[49.45,2.20,.92,'#3ca692']]){
   const x=wall+.025
   face([x,1.72,pz-w],[x,1.72,pz],[x,py,pz],c,1.10)
   face([x,1.72,pz],[x,1.72,pz+w],[x,py,pz],c,.82)
 }
 // Crisp stylized low-poly white clouds in the upper sky band
 for(const [cz,cy,w,h] of [[44.65,3.26,.55,.16],[46.95,3.48,.68,.18],[49.15,3.18,.48,.14]]){
   const x=wall+.024
   quad([x,cy,cz-w],[x,cy,cz+w],[x,cy+h*.55,cz+w*.7],[x,cy+h*.55,cz-w*.7],'#ffffff',1)
   face([x,cy+h*.55,cz-w*.55],[x,cy+h*.55,cz+w*.25],[x,cy+h*1.15,cz-w*.12],'#ffffff',1)
   face([x,cy+h*.55,cz-.05],[x,cy+h*.55,cz+w*.65],[x,cy+h*.95,cz+w*.32],'#e4f9ff',1)
   quad([x,cy-.04,cz-w*.88],[x,cy-.04,cz+w*.88],[x,cy,cz+w],[x,cy,cz-w],'#b8ecff',1)
 }
 // Distant faceted headland foliage tufts & sunlit water sparkle ribbons
 for(let i=0;i<34;i++){
   const z=42.62+i*.246
   put('stone',wall+.02,1.77,z,.07,.38+.50*(1+sin(i*1.1))*.5,1.02,i%2?'#3296ad':'#57b4c1',0,0,0,true)
   put('stone',wall+.048,1.78,z,.06,.16+.24*(1+sin(i*2))*.5,.55,i%2?'#369476':'#5cc693',0,0,0,true)
   box(wall+.028,1.02+.68*(.5+.5*sin(i*13)),z,.01,.018,.18+.32*cos(i)**2,i%3?MINT:PEARL,0,0,0,true)
 }
 // Flush seaside waterfront boardwalk railing & coastal coral blossoms (strictly <= wall+.038 below y 1.64, clear of Splash Targets)
 box(wall+.022,1.22,46.56,.016,.038,8.64,'#e8ad76',0,0,0,true)
 box(wall+.022,1.03,46.56,.014,.026,8.64,'#c98756',0,0,0,true)
 for(let i=0;i<22;i++)box(wall+.020,1.05,42.38+i*.40,.016,.38,.032,'#b87349',0,0,0,true)
 for(const [sz,sy,r,c] of [[43.05,1.38,.26,'#ff7aa8'],[43.65,1.32,.22,'#99e05a'],[44.85,1.34,.20,'#ff96bc'],[46.85,1.36,.24,'#ff7aa8'],[49.35,1.40,.28,'#ff8eb5'],[50.15,1.34,.24,'#8ad957']]){
   const x=wall+.032
   face([x,sy,sz-r],[x,sy,sz+r],[x,sy+r*1.1,sz],c,1.08)
   face([x,sy,sz],[x,sy,sz+r*1.15],[x,sy+r*.85,sz+r*.45],c,.82)
 }
 // Stilt cabanas with connecting timber boardwalk, water reflection strips, scalloped pink dome roofs & cream eaves
 box(wall+.08,1.71,45.55,.09,.036,3.55,'#d49263')
 for(const [z,r] of [[44.1,.46],[46.3,.32],[47,.24],[49.78,.6]]){
   box(wall+.022,1.48,z,.012,.22,r*1.85,'#198e9c',0,0,0,true)               // dark water reflection under cabana
   box(wall+.099,1.735,z,.13,.058,r*2.25,PEACH)
   for(let k=-2;k<=2;k++)beam([wall+.14,1.64,z+k*r*.42],[wall+.14,1.75+r*.8,z+k*r*.42],.013,PEARL,true)
   box(wall+.06,1.75+r*.4,z,.04,r*.68,r*1.6,'#8ef0f5',0,0,0,true)          // bright sky-glass cabana screen
   put('dome',wall+.11,1.75+r*.8,z,.12,r*.64,r,'#ff6096',0,0,0,true)
   put('dome',wall+.118,1.75+r*.84,z-.03*r,.11,r*.56,r*.78,'#ff8ab4',0,0,0,true)
   box(wall+.11,1.75+r*.8,z,.245,.040,r*2.08,'#ffe2e6',0,0,0,true)
   put('seed',wall+.11,1.75+r*1.42,z,.05,.07,.05,PEARL,0,0,0,true)         // roof finial
 }
 // Curved fruiting palm trees with segmented tan trunks, coconut clusters and lush faceted fronds
 for(const [z,s,r] of [[43.32,1,.69],[47.24,1,.62],[48.65,-1,.49],[45.4,-1,.39]]){
   let p=[wall+.11,1.74,z]
   for(let i=1;i<=6;i++){
     const q=[wall+.11,1.74+i*r*.28,z+s*r*(i/6)**2]
     beam(p,q,r*(.094-i*.006),i%2?'#995a4c':'#c27d58');p=q
   }
   for(let c=0;c<3;c++){
     const cz=p[2]+(c-1)*r*.14, cy=p[1]-r*.12-(c%2)*r*.06
     put('round',p[0]+.04,cy,cz,r*.18,r*.19,r*.18,'#ffbfcc')
     put('stone',p[0]+.09,cy+r*.03,cz-r*.03,r*.06,r*.06,r*.06,PEARL,0,0,0,true)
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

 // =====================================================================================================================
 // Tidekeeper island (layered beach collar, dry-sand headland, stepped moss tiers & faceted quartz/coral shore rocks)
 // =====================================================================================================================
 const top=WLO+.14
 put('round',IX,WLO-.012,IZ,.73,.16,.60,'#c9b183',0,.4,0)                          // wet-sand tidal beach collar
 put('round',IX,WLO+.018,IZ,.66,.22,.54,'#f4e5bc',0,.4,0)                          // warm dry-sand beach tier
 put('round',IX+.01,WLO+.072,IZ,.52,.13,.43,'#6cc978',0,.28,0)                     // lower emerald headland shelf
 put('round',IX+.02,WLO+.102,IZ,.40,.095,.33,'#b3ec8d',0,.18,0)                    // sunlit upper moss terrace
 put('stone',IX-.30,WLO+.052,IZ+.12,.14,.10,.12,'#eea9a0',0,.5,0)                  // NW pink shore rock (hugs N06b collar)
 put('stone',IX-.23,WLO+.075,IZ+.16,.075,.065,.07,'#f7d0c4',0,1.1,0)               // secondary rose quartz pebble
 put('stone',IX+.29,WLO+.042,IZ-.14,.12,.085,.10,TEAL,0,1.2,0)                     // SE teal shore rock (hugs N06b collar)
 put('stone',IX+.22,WLO+.062,IZ-.19,.07,.055,.065,'#64ded0',0,.4,0)                // secondary aqua pebble
 put('stone',IX+.12,WLO+.045,IZ+.25,.10,.07,.08,'#e9b8a8',0,2.2,0)
 put('stone',IX-.11,WLO+.065,IZ-.22,.085,.055,.07,'#d8a4e8',0,.8,0)                // tiny amethyst beach cobble
 // tiny alien reeds (model plant helper is far too big, so these are hand-set)
 for(const [dx,dz,h,c] of [[-.22,-.16,.14,'#3c9e74'],[-.17,-.2,.10,'#aace60'],[.30,.1,.12,'#3c9e74'],[.25,.2,.08,'#75d9b4']]){
   beam([IX+dx,top-.02,IZ+dz],[IX+dx*1.15,top-.02+h,IZ+dz],.008,c)
   put('seed',IX+dx*1.15,top-.02+h,IZ+dz,.044,.044,.044,GOLD,0,0,0,true)
 }
 // coral shrub beside the figure
 for(const [dx,dy,c] of [[-.18,.16,CORAL],[-.15,.12,CORAL],[-.22,.10,'#ffa6b0']]){
   beam([IX-.14,top-.01,IZ+.04],[IX+dx-.02,top+dy,IZ+.04+dx*.3],.008,c)
   put('seed',IX+dx-.02,top+dy,IZ+.04+dx*.3,.024,.024,.024,'#ffd2d9',0,0,0,true)
 }

 // Tidekeeper is drawn at table scale, then enlarged by K about the island centre so he reads from the Sluice exit
 const K=1.35, qx=x=>IX+(x-IX)*K, qy=y=>top+(y-top)*K, qz=z=>IZ+(z-IZ)*K, qp=p=>[qx(p[0]),qy(p[1]),qz(p[2])]
 const sput=(k,x,y,z,w,h,d,...r)=>put(k,qx(x),qy(y),qz(z),w*K,h*K,d*K,...r)
 const sbox=(x,y,z,w,h,d,...r)=>box(qx(x),qy(y),qz(z),w*K,h*K,d*K,...r)
 const sbeam=(a,b,r,...q)=>beam(qp(a),qp(b),r*K,...q)
 const stube=(pts,r,...q)=>tube(pts.map(qp),r*K,...q)
 // --- the Tidekeeper: dome head, two gold eyes, water-twist body, leaf fins, coral crown, pink boat on the palm
 const bodyY=top+.02
 for(let i=0;i<6;i++){                       // spiral stack of translucent-teal lobes with crisp shadow collar separation
   const t=i/5, r=.095*(1-.55*t), y=bodyY+.03+i*.06, ox=sin(i*1.3)*.028, oz=cos(i*1.3)*.02
   sput('round',IX+ox,y-.018,IZ+oz,r*1.85,.034,r*1.85,'#167d85')
   sput('round',IX+ox,y,IZ+oz,r*2.15,.074,r*2.15,i%2?MINT:TEAL)
 }
 const hy=bodyY+.43
 sput('round',IX,hy,IZ,.27,.23,.24,INDIGO)                                       // dome head
 sput('round',IX,hy+.065,IZ+.012,.17,.10,.15,'#4658cf')                          // lighter crown facet
 for(const s of [-1,1]){
   sput('seed',IX+s*.062,hy+.004,IZ-.09,.088,.098,.045,GOLD,0,0,0,true)          // gold eyes
   sput('seed',IX+s*.058,hy+.004,IZ-.112,.032,.072,.02,PLUM)                     // slit pupils
   sput('seed',IX+s*.048,hy+.032,IZ-.119,.020,.020,.012,PEARL,0,0,0,true)        // crisp eye glints
   // leaf fins fan out behind each side of the head
   for(let k=0;k<3;k++)sput('tri',IX+s*(.11+k*.03),hy-.02+k*.035,IZ+.05+k*.012,.05+k*.01,.20-k*.03,.012,k%2?MINT:TEAL,0,s*(.5+k*.2),-s*(.75+k*.28))
 }
 sbox(IX,hy-.075,IZ-.098,.045,.011,.012,CORAL)                                   // smile
 // coral crown
 for(const [dx,dz,tx,tz] of [[-.04,0,-.09,.03],[.035,.01,.09,.01],[0,.03,0,.1]]){
   sbeam([IX+dx,hy+.09,IZ+dz],[IX+tx,hy+.20,IZ+tz],.011,CORAL)
   sput('seed',IX+tx,hy+.205,IZ+tz,.044,.044,.044,PEACH,0,0,0,true)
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
 // petal boat: beveled chine hull, cream gunwale & cup, two-panel cambered main sail + foresail jib, boom spar, lantern,
 // plus swept bow-wave & directional V-wake (N06b preserved). h = heading
 const boat=(x,y,z,h,c,sail,lantern=true,kind='sloop')=>{
   const fx=cos(h), fz=sin(h), px=-fz, pz=fx
   const pt3=(f,s,yy)=>[x+f*fx+s*px, y+yy, z+f*fz+s*pz]
   // kind: sloop (two-panel sail + jib), cat (twin hulls, wing sail), shell (clam-fan sail), junk (battened lug sail), schooner (two small masts), pod (wide drum hull, lantern mast)
   const HL=kind==='cat'?[[-.07,'#7ce9cf',.8,.5],[.07,PINK,.8,.5]]:kind==='pod'?[[0,c,.8,1.35]]:kind==='junk'?[[0,c,1.05,1.1]]:[[0,c,1,1]]
   for(const [lat,c,fs,ws] of HL){
   const pt3=(f,s,yy)=>[x+f*fs*fx+(s*ws+lat)*px, y+yy, z+f*fs*fz+(s*ws+lat)*pz]
   // Faceted beveled low-poly hull chine with crisp sunlit upper sheer, shaded lower chine, cream gunwale & dark keel shadow
   const bowTop=pt3(.132,0,.048), bowWat=pt3(.112,0,.014)
   const stnTopL=pt3(-.104,-.038,.042), stnTopR=pt3(-.104,.038,.042)
   const stnWatL=pt3(-.092,-.028,.014), stnWatR=pt3(-.092,.028,.014)
   for(const s of [-1,1]){
     const midTop=pt3(.012,s*.056,.044), midChine=pt3(.010,s*.050,.028), midWat=pt3(.008,s*.038,.014)
     const stnTop=s<0?stnTopL:stnTopR, stnWat=s<0?stnWatL:stnWatR
     const stnChine=pt3(-.098,s*.034,.027)
     const hi=s<0?1.12:.88, lo=s<0?.82:.64
     // Fore & aft sheer facets + lower chine bevel facets
     face(bowTop,midTop,midChine,c,hi); face(bowTop,midChine,bowWat,c,lo)
     quad(midTop,stnTop,stnChine,midChine,c,hi); quad(midChine,stnChine,stnWat,midWat,c,lo)
     face(bowWat,midChine,midWat,'#134f56',.85)
     // Crisp cream gunwale lip bevel along top sheer
     const gunInM=pt3(.010,s*.042,.047), gunInS=pt3(-.096,s*.026,.045)
     face(bowTop,midTop,gunInM,'#fff4dc',1.02)
     quad(midTop,stnTop,gunInS,gunInM,'#fff4dc',.96)
   }
   quad(stnTopL,stnTopR,stnWatR,stnWatL,c,.72)                                      // bevelled transom stern
   }
   put('round',x,y+.034,z,.14,.028,.062,'#fff0d8',0,h,0)                            // inner cream petal cup
   const mastBase=(f,yy=.034)=>pt3(f,0,yy)
   if(kind==='sloop'){
   // Two-panel cambered main sail + triangular foresail jib with sunlit/shaded facet contrast, boom spar & masthead pennant
   const mastTop=pt3(.005,0,kind==='pod'?.2:.252), boomFwd=pt3(.005,0,.064), boomAft=pt3(-.096,0,.060)
   const belly=pt3(-.044,.024,.138), jibFoot=pt3(.110,0,.056), jibMid=pt3(.048,-.014,.118)
   face(mastTop,boomFwd,belly,sail,1.16)                                            // sunlit luff facet of main sail
   face(mastTop,belly,boomAft,sail,.84)                                             // shaded leech facet of main sail
   face(boomFwd,boomAft,belly,sail,.96)                                             // lower cambered foot facet
   face(mastTop,pt3(.014,0,.068),jibMid,'#fff6e3',1.12)                             // crisp cream foresail jib (upper)
   face(pt3(.014,0,.068),jibFoot,jibMid,'#fff6e3',.88)                              // foresail jib (lower)
   face(mastTop,pt3(.005,0,.232),pt3(-.052,.010,.242),c,1.18)                       // tiny fluttering masthead pennant
   beam(pt3(.005,0,.034),mastTop,.0055,INDIGO)                                      // mast
   beam(boomFwd,boomAft,.0045,'#5e3b5c')                                            // horizontal boom spar
   }
   if(kind==='pod'){                                   // drum hull: ring of port lamps and a striped awning instead of a main sail
     for(let i=0;i<6;i++){const a=i*tau/6;put('seed',x+fx*.07*cos(a)+px*.08*sin(a),y+.055,z+fz*.07*cos(a)+pz*.08*sin(a),.026,.026,.026,i%2?AMBER:MINT,0,0,0,true)}
     const top=pt3(.005,0,.205)
     for(let i=0;i<6;i++){const a0=i*tau/6,a1=(i+1)*tau/6
       face(top,pt3(.005+.1*cos(a0),.11*sin(a0),.1),pt3(.005+.1*cos(a1),.11*sin(a1),.1),['#ff6096','#ffe278','#7ce9cf'][i%3],1+.1*(i%2))}
   }
   if(kind==='junk'){                                  // battened lug sail: three stacked coloured panels
     const mt=pt3(.005,0,.27)
     beam(pt3(.0,0,.034),mt,.006,INDIGO)
     for(let k=0;k<3;k++){const y0=.07+k*.065,y1=y0+.062,w0=.092-k*.018,w1=.092-(k+1)*.018
       quad(pt3(.0,.004,y0),pt3(-.095*w0/.092,.004,y0),pt3(-.095*w1/.092,.004,y1),pt3(.0,.004,y1),['#ff5266','#ffe278','#7ce9cf'][k],1.05)
       beam(pt3(-.095*w1/.092,.004,y1),pt3(.0,.004,y1),.004,'#5e3b5c')}
   }
   if(kind==='cat'){                                   // wing sail on a short crossbar, plus two pennant streamers
     beam(pt3(.02,-.07,.05),pt3(.02,.07,.05),.007,'#5e3b5c')
     const wt=pt3(.0,0,.24)
     face(wt,pt3(.04,0,.06),pt3(-.1,0,.06),sail,1.12)
     face(wt,pt3(-.1,0,.06),pt3(-.02,.012,.14),'#fff6e3',.9)
     beam(pt3(.0,0,.05),wt,.005,INDIGO)
     for(const s2 of [-1,1])face(pt3(.02,s2*.07,.05),pt3(.02,s2*.07,.15),pt3(-.05,s2*.07,.10),s2<0?'#7ce9cf':PINK,1.1)
   }
   if(kind==='shell'){                                 // scallop-fan sail: seven rainbow wedges from the mast foot
     const root=pt3(.0,0,.07)
     const cols=['#ff5266','#ff9a4d','#ffe278','#8cf0a0','#7ce9cf','#7aa0ff','#c8b3ff']
     for(let i=0;i<7;i++){const a0=-1.25+i*.36,a1=a0+.36,rr=.17
       face(root,pt3(.005+rr*.2*sin(a0),rr*sin(a0)*.9,.07+rr*cos(a0)),pt3(.005+rr*.2*sin(a1),rr*sin(a1)*.9,.07+rr*cos(a1)),cols[i],1+.1*(i%2))}
     beam(mastBase(.0),pt3(.0,0,.07),.006,INDIGO)
   }
   if(kind==='schooner'){                              // fore and aft small masts, one tall triangular sail each, mismatched colours
     for(const [f,hh,sc] of [[.07,.2,sail],[-.055,.16,'#fff6e3']]){
       const mt=pt3(f,0,hh), bf=pt3(f+.0,0,.062), ba=pt3(f-.075,0,.06)
       beam(pt3(f,0,.034),mt,.0045,INDIGO)
       face(mt,bf,pt3(f-.03,.014,.1),sc,1.12);face(mt,pt3(f-.03,.014,.1),ba,sc,.82)
       face(mt,pt3(f,0,hh-.02),pt3(f+.05,.01,hh-.03),'#ff5266',1.1)
     }
   }
   ripple(x,y+.012,z,.146,.01,PEARL,h)
   if(kind==='sloop')put('seed',x+fx*.005,y+.254,z+fz*.005,.030,.030,.030,AMBER,0,0,0,true)           // masthead seed finial
   if(kind==='junk')put('seed',x+fx*.005,y+.275,z+fz*.005,.030,.030,.030,CORAL,0,0,0,true)
   if(lantern)put('seed',x-cos(h)*.085,y+.058,z-sin(h)*.085,.04,.045,.04,AMBER,0,0,0,true)
   // Directional bow-wave foam strips, diverging Kelvin V-wake arms & nested stern chevrons (N06b)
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
 for(const [x,z,sc,hull] of [[-31.05,43.80,'#ff4a5f','#ffb039'],[-29.34,43.80,'#fff3d2','#ff7a4a']]){
   put('round',x,WHI+.05,z,.36,.10,.17,hull); put('round',x,WHI+.085,z,.30,.04,.13,'#fff0d8')
   beam([x,WHI+.06,z],[x,WHI+.52,z],.011,INDIGO)
   face([x+.012,WHI+.51,z],[x+.012,WHI+.14,z],[x+.22,WHI+.14,z],sc,1.08)
   face([x-.012,WHI+.43,z],[x-.012,WHI+.14,z],[x-.15,WHI+.14,z],sc,.82)
   for(const r of [.24,.31])ripple(x,WHI+.012,z,r,.018,'#f2fffc',x)
 }
 boat(-30.55,WHI,43.92,.3,PINK,'#ff5266')                  // shelf: easy reach for the wheelchair side
 boat(-29.68,WHI,43.98,-.4,AMBER,'#ffe278',true,'junk')
 boat(-31.3,WLO,44.9,.7,CORAL,'#fff0d8',true,'shell')
 boat(-29.25,WLO,44.4,-.8,PEACH,PINK,true,'cat')
 boat(-30.7,WLO,44.52,1.9,'#c8b3ff','#fff0d8',true,'schooner')
 boat(-31.38,WHI,43.9,-2.5,'#7aa0ff','#fff0d8',false,'pod')
 // Lagoon toys, each its own design: striped lighthouse, pearl-diver bell, buoys, lily pads with gold buds.
 { const lx=-29.06, lz=44.92
   put('round',lx,WLO+.012,lz,.14,.05,.14,'#f4e5bc')
   for(let i=0;i<4;i++)put('post',lx,WLO+.04+i*.04,lz,.085-i*.012,.04,.085-i*.012,i%2?PEARL:'#ff5266')
   put('post',lx,WLO+.2,lz,.1,.012,.1,'#2b3aa0')
   put('seed',lx,WLO+.225,lz,.05,.05,.05,AMBER,0,0,0,true)
   put('dome',lx,WLO+.206,lz,.06,.03,.06,'#ff5266') }
 { const bx=-31.58, bz=44.7
   put('round',bx,WLO+.07,bz,.11,.10,.11,'#c8b3ff')
   put('post',bx,WLO+.02,bz,.14,.02,.14,GOLD)
   for(const a of [0,2.1,4.2])put('seed',bx+.056*cos(a),WLO+.075,bz+.056*sin(a),.03,.03,.03,MINT,0,0,0,true)
   put('seed',bx,WLO+.14,bz,.03,.03,.03,CORAL,0,0,0,true) }
 for(const [x,z,c] of [[-30.45,44.95,CORAL],[-29.62,44.28,AMBER],[-30.38,44.3,'#7aa0ff']]){
   put('round',x,WLO+.028,z,.07,.07,.07,c); put('post',x,WLO+.03,z,.074,.016,.074,PEARL); put('seed',x,WLO+.075,z,.02,.02,.02,PEARL,0,0,0,true) }
 for(const [x,z,c,r] of [[-29.9,43.72,'#6cc978',.15],[-30.6,43.98,'#8cf0a0',.12],[-29.25,43.68,'#b3ec8d',.11]]){
   put('round',x,WHI+.012,z,r,.014,r*.8,c,0,x*3,0); put('seed',x+.01,WHI+.035,z,.035,.05,.035,i_c(x),0,0,0,true) }
 function i_c(x){return x>-29.5?GOLD:x>-30.2?PINK:'#ffd9e6'}

 // a docked basket of spare petals on the shelf, at the near edge
 for(let i=0;i<4;i++)put('round',-29.0+(i%2)*.06,WHI+.012+i*.014,43.8+(i>1?.05:0),.10,.016,.05,[PINK,PEACH,'#c8b3ff',AMBER][i],0,.5+i*.7,0)

 // =====================================================================================================================
 // Ripple panel, hung at 3.6 m
 // =====================================================================================================================
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 g.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})))
 const PW=3.7, PD=2.0, PCY=3.36, PCZ=43.95, tilt=-.36               // north edge lower so the face tips toward the Sluice exit
 const ceil=F+4.64
 // Hexagonal skylight bezel (flat-top hexagon, pale mint outer lip + recessed teal step), hung from six hangers.
 const fr=(a,b,r,ink)=>beam(a,b,r,ink)
 const HEX=[[-PW/2,0],[-PW/4,-PD/2],[PW/4,-PD/2],[PW/2,0],[PW/4,PD/2],[-PW/4,PD/2]]
 const wp=(u,v,k=1,dy=0,dz=0)=>[CX+u*k,PCY+v*k*Math.sin(tilt)+dy,PCZ+v*k*Math.cos(tilt)+dz]
 const c=HEX.map(([u,v])=>wp(u,v)), cIn=HEX.map(([u,v])=>wp(u,v,.94,-.025,0))
 const zS=43.30, yS=3.80                                             // the name plaque keeps its place
 for(let i=0;i<6;i++){
   fr(c[i],c[(i+1)%6],.095,'#eafff8')
   fr(cIn[i],cIn[(i+1)%6],.042,i%2?'#ffd36b':'#ffe9a8')
 }
 for(const p of c){
   beam(p,[p[0],ceil,p[2]],.012,'#d8f3ea')
   put('flute',p[0],ceil,p[2],.07,.04,.07,'#bfe9dc')
   put('seed',p[0],p[1]-.03,p[2],.07,.07,.07,'#ffd36b',0,0,0,true)
 }
 // panel with crisp concentric turquoise & white agate-ripple rings
 const rip=(()=>{
   const cv=document.createElement('canvas');cv.width=1024;cv.height=560
   const a=cv.getContext('2d')
   const rg=a.createRadialGradient(512,280,24,512,280,540)
   rg.addColorStop(0,'#9af7e6');rg.addColorStop(.55,'#57d9c4');rg.addColorStop(1,'#29a59c')
   a.fillStyle=rg;a.fillRect(0,0,1024,560)
   // Bold concentric centre skylight ripples echoing the ceiling medallion
   for(let k=1;k<=11;k++){
     a.lineWidth=k%2?8:5
     a.strokeStyle=`rgba(244,255,252,${Math.max(.22,.92-k*.065)})`
     a.beginPath();a.ellipse(512,280,k*46,k*26,0,0,tau);a.stroke()
     a.lineWidth=4
     a.strokeStyle=`rgba(16,118,114,${Math.max(.15,.52-k*.035)})`
     a.beginPath();a.ellipse(512,280,k*46+11,k*26+6,0,0,tau);a.stroke()
   }
   // Subtle corner shimmer rings
   a.lineWidth=5
   for(const [cx,cy,n] of [[190,150,4],[835,410,4]]){
     for(let k=1;k<=n;k++){
       a.strokeStyle=`rgba(232,255,250,${.55-k*.10})`;a.beginPath();a.ellipse(cx,cy,k*30,k*17,0,0,tau);a.stroke()
     }
   }
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 })()
 const hexGeo=(()=>{const sh=new T.Shape(HEX.map(([u,v])=>new T.Vector2(u,v)));const gg=new T.ShapeGeometry(sh),uv=gg.attributes.uv,ps=gg.attributes.position
   for(let i=0;i<uv.count;i++)uv.setXY(i,ps.getX(i)/PW+.5,ps.getY(i)/PD+.5)
   return gg})()
 const panel=new T.Mesh(hexGeo,new T.MeshBasicMaterial({map:rip,transparent:true,opacity:.96,depthWrite:false,side:T.DoubleSide}))
 panel.position.copy(V(CX,PCY,PCZ));panel.rotation.x=-PI/2+tilt;panel.name='ripplePanel';g.add(panel)
 // plaque hung under the south edge, readable from the Sluice exit
 sign('Little Lagoon',CX,yS-.34,zS-.01,1.5,.3,'#124f55',0,'#d8fbe9')
 for(const s of [-1,1])beam([CX+s*.6,yS-.17,zS],[CX+s*.6,yS+.2,zS],.008,'#d8f3ea')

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
 // Back-wall display (S7/W top, y 2.04): one hero silhouette (the Pearl Beacon) and eight collectible-scale characters,
 // plus a high glow ledge on the north wall. All presentation only: they stand on the shelf top (above 2 m) and the ledge (2.9 m).
 // =====================================================================================================================
 {
  const TOP=F+2.04, BZ=51.3
  const eyes=(x,y,z,r,c=PEARL,pc='#2b1a4a')=>{for(const s of [-1,1]){put('round',x+s*r*.55,y,z-r*.2,r*.7,r*.8,r*.32,c);put('seed',x+s*r*.55,y-r*.03,z-r*.38,r*.34,r*.42,r*.14,pc,0,0,0,true)}}
  const eye1=(x,y,z,r)=>{put('round',x,y,z,r*1.2,r*1.3,r*.4,PEARL);put('seed',x,y-r*.05,z-r*.2,r*.6,r*.7,r*.18,'#2b1a4a',0,0,0,true)}
  // HERO: Pearl Beacon. wide scalloped plinth, three telescoping tiers in coral, gold and teal, four swept fins, a big glowing pearl.
  { const bx=-31.9
    put('round',bx,TOP+.05,BZ,.95,.12,.95,'#ff6096'); put('round',bx,TOP+.11,BZ,.75,.1,.75,'#ffc83d')
    for(const [r,h,y,c] of [[.5,.5,.2,'#2fc7cf'],[.38,.5,.62,'#ff7f8f'],[.27,.45,1.04,'#ffc83d'],[.17,.4,1.4,'#8cf0e0']]){
      put('flute',bx,TOP+y,BZ,r*2,h,r*2,c); put('post',bx,TOP+y+h,BZ,r*2.3,.04,r*2.3,PEARL)}
    for(let i=0;i<4;i++){const a=i*PI/2+.6
      put('tri',bx+.34*cos(a),TOP+.6,BZ+.34*sin(a),.28,1.05,.04,i%2?'#c36bff':'#ff9dbb',0,-a+PI/2,0)}
    put('seed',bx,TOP+1.95,BZ,.5,.56,.5,'#ffffff',0,0,0,true)
    put('seed',bx,TOP+1.95,BZ,.62,.7,.62,'#bff6ff',0,0,0,true)
    for(let i=0;i<5;i++){const a=i*tau/5;put('seed',bx+.38*cos(a),TOP+1.95+.1*sin(a*2),BZ+.38*sin(a),.07,.07,.07,[AMBER,CORAL,MINT,PINK,GOLD][i],0,0,0,true)}
  }
  // eight collectible characters, each a different silhouette and palette
  const row=[-34.2,-33.3,-32.3,-29.6,-28.6,-27.8,-27.1]
  // 1 Bloop: teardrop of stacked cones with antenna bulb
  { const x=-34.45; put('round',x,TOP+.16,BZ,.34,.30,.30,'#ff2f8e'); put('round',x,TOP+.38,BZ,.24,.22,.22,'#ff5fae'); put('flute',x,TOP+.5,BZ,.12,.2,.12,'#ff9ad0')
    eye1(x,TOP+.22,BZ-.12,.09); beam([x,TOP+.7,BZ],[x+.05,TOP+.82,BZ],.012,'#7c9434'); put('seed',x+.05,TOP+.85,BZ,.07,.07,.07,GOLD,0,0,0,true) }
  // 2 Tri-pod: three stacked spheres, arms
  { const x=-33.75; put('round',x,TOP+.11,BZ,.26,.22,.26,'#ff9a4d'); put('round',x,TOP+.3,BZ,.20,.18,.20,'#ffe278'); put('round',x,TOP+.46,BZ,.14,.14,.14,PEARL)
    eyes(x,TOP+.31,BZ-.08,.07); for(const s of [-1,1])beam([x+s*.09,TOP+.3,BZ],[x+s*.22,TOP+.45,BZ],.012,'#c26b2a') }
  // 3 Fan-head: round indigo body, big fan tail of tris
  { const x=-33.05; put('round',x,TOP+.14,BZ,.30,.26,.28,INDIGO); eyes(x,TOP+.18,BZ-.1,.08,'#bff6ff')
    for(let i=-3;i<=3;i++)put('tri',x+i*.075,TOP+.36+.06*(3-Math.abs(i))*.4,BZ+.05,.07,.28-Math.abs(i)*.02,.015,['#ff5266','#ff9a4d','#ffe278','#8cf0a0','#7ce9cf','#7aa0ff','#c8b3ff'][i+3],0,0,i*.1) }
  // 4 Tower: four cubes in rainbow, one eye each
  { const x=-29.6; for(let i=0;i<4;i++){const w=.26-i*.03; box(x+(i%2?.02:-.02),TOP+.05+i*.2+.08,BZ,w,.2,w,['#ff5266','#ffc83d','#3fd4b4','#7aa0ff'][i]); eye1(x+(i%2?.02:-.02),TOP+.13+i*.2,BZ-w/2-.002,.05)} }
  // 5 Crescent: arc of seven beads, gold with pink studs
  { const x=-28.6; for(let i=0;i<7;i++){const a=-1.25+i*.42;put('round',x+.2*sin(a),TOP+.12+.2*(1-cos(a))*1.6,BZ,.1+.04*Math.sin(i*.45*3),.1,.1,i%2?'#ffc83d':'#ff9dbb')}
    put('round',x,TOP+.07,BZ,.34,.06,.2,'#2b3aa0'); eye1(x,TOP+.2,BZ-.05,.05) }
  // 6 Mushroom-dome: lilac cap with spots, thin stalk
  { const x=-27.8; put('flute',x,TOP,BZ,.07,.3,.07,'#f4e5bc'); put('dome',x,TOP+.3,BZ,.38,.2,.38,'#a956cf')
    for(const [dx,dz] of [[-.1,-.05],[.08,-.08],[.0,.08]])put('seed',x+dx,TOP+.46,BZ+dz,.06,.04,.06,PEARL,0,0,0,true); eyes(x,TOP+.2,BZ-.04,.04,PEARL) }
  // 7 Lantern-tripod: three legs and a glowing glass body
  { const x=-27.1; for(const a of [0,2.1,4.2])beam([x+.13*cos(a),TOP,BZ+.13*sin(a)],[x,TOP+.3,BZ],.012,'#5e3b5c')
    put('seed',x,TOP+.42,BZ,.26,.28,.26,'#8cf0e0',0,0,0,true); put('seed',x,TOP+.42,BZ,.12,.14,.12,AMBER,0,0,0,true); put('round',x,TOP+.58,BZ,.16,.04,.16,CORAL) }
  // 8 Star-flower: five petals around a face (fills the gap west of the beacon)
  { const x=-32.95-.0; /* placed east of the beacon at -31.7 */ const fx=-30.75
    for(let i=0;i<5;i++){const a=i*tau/5+PI/2;put('seed',fx+.17*cos(a),TOP+.26+.17*sin(a),BZ,.15,.15,.06,[CORAL,PEACH,PINK,'#ffd9e6',CORAL][i])}
    put('round',fx,TOP+.26,BZ-.02,.2,.2,.1,GOLD); eyes(fx,TOP+.28,BZ-.07,.04); put('flute',fx,TOP,BZ+.02,.05,.1,.05,'#3c9e74') }
  // north-wall glow ledge at 2.9 m (over the shelf run, clear of the Splash target) with seven beads and gems
  const LY=F+2.95
  box(-30.95,LY,51.88,7.2,.05,.2,'#2c1e52'); box(-30.95,LY+.03,51.86,7.2,.02,.22,'#ffc83d')
  for(let i=0;i<9;i++){const x=-34.1+i*.82
    put('seed',x,LY+.15,51.86,.2,.26,.2,[AMBER,'#ff5fae','#3fd4b4','#a956cf'][i%4],0,0,0,true)
    put('post',x,LY+.04,51.86,.26,.03,.26,PEARL) }
 }

 // =====================================================================================================================
 // Night layer (cool and dim; the viewer shows every group named night* only at night)
 // =====================================================================================================================
 const n=group('night0')
 const glow=new T.Mesh(new T.PlaneGeometry(W-.28,LZ1-LZ0-.24),new T.MeshBasicMaterial({color:'#2fb89f',transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4}))
 glow.rotation.x=-PI/2;glow.position.copy(V(CX,WLO+.01,(LZ0+LZ1)/2+.02));glow.name='lagoonWaterGlow';n.add(glow)
 const glow2=new T.Mesh(new T.PlaneGeometry(W-.38,SZ1-SZ0-.24),glow.material)
 glow2.rotation.x=-PI/2;glow2.position.copy(V(CX,WHI+.01,(SZ0+SZ1)/2+.04));glow2.name='shelfWaterGlow';n.add(glow2)
 const pg=new T.Mesh(hexGeo,new T.MeshBasicMaterial({map:rip,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 pg.position.copy(V(CX,PCY-.005,PCZ));pg.rotation.x=-PI/2+tilt;pg.name='ripplePanelGlow';n.add(pg)
 const nPool=new T.Mesh(new T.PlaneGeometry(3.8,2.7),new T.MeshBasicMaterial({map:floorLight,transparent:true,opacity:.45,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}));nPool.rotation.x=-PI/2;nPool.position.copy(V(CX,F+.018,43.7));n.add(nPool)
 const sp=new T.SpotLight('#7fe8d0',60,8,.75,.6,2);sp.position.copy(V(CX,PCY-.1,PCZ));sp.target.position.copy(V(CX,WLO,PCZ+.2));n.add(sp,sp.target)
 const fill=new T.PointLight('#6fa8ff',6,5,2);fill.position.copy(V(CX,1.5,42.6));n.add(fill)
 for(const [x,z] of [[-31.45,44.38],[-30.72,44.86],[-30.38,44.58],[-29.32,44.7]])put('seed',x,WLO+.05,z,.06,.06,.06,'#d8fff2',0,0,0,true)
}

// The banded agate arch with its crystal clusters over the Little Lagoon table.
import {sin,cos} from '../../core/scene-context.mjs'
import * as T from 'three'
import {PEARL,F} from './little-lagoon-layout.mjs'
import {tau} from '../../core/math.mjs'

export function buildAgateArch({quad,beam,face,put}){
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
 return {spray}
}

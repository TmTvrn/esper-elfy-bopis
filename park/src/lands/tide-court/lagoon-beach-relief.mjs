// The flat beach relief on the west wall of the Agate Lagoon, above Splash Targets.
import {F,MINT,PEARL,PEACH} from './little-lagoon-layout.mjs'
import {sin,cos} from '../../core/scene-context.mjs'

export function buildLagoonBeachRelief({box,face,quad,put,beam,spray}){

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
}

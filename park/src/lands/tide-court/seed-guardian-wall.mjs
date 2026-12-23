// The purple and gold wall of Seed Court: planter back, seat alcove and the Seed Guardian statue.
import {cos,sin} from '../../core/scene-context.mjs'

export function buildSeedGuardianWall({tri,tint,face,plate,plum,gold,sun,bronze,sides,bevelLeaf,quad,leaf,jade,line,gem,wine,star,lathe,ink,fan}){

 // =========================================================================
 // 2. LEFT PURPLE-AND-GOLD FEATURE WALL, SEATING ALCOVE & SEED GUARDIAN
 // =========================================================================
 const surface=(w,y0,y1,v,palette,n=8,m=5)=>{
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
     const p=(u,t)=>[(u/n-.5)*w,y0+(y1-y0)*t/m,v]
     const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1),e=p(i+.5+.25*cos(j+i*9),j+.5+.2*sin(j*5+i))
     const k=(i*7+j*11)%palette.length
     const t=palette[k],u=palette[(k+1)%palette.length]
     const shade=.78+.32*(j/m)
     tri(a,b,e,tint(t,shade),tint(t,shade),tint(u,shade))
     tri(b,c,e,tint(u,shade),tint(u,.69*shade),tint(t,shade))
     tri(c,d,e,tint(t,.83*shade),tint(u,shade),tint(u,shade))
     tri(d,a,e,tint(u,.62*shade),tint(t,shade),tint(t,shade))
   }
 }
 face(9,45.55)
 // In the park the wall is a low planter back, so the court sees the street and the Switchyard behind it.
 surface(5.99,.01,1.36,.004,['#49234e','#673165','#85457a','#6d3b72','#4b2955'],12,2);plate(0,.68,-.1,5.99,1.36,.19,'#4a2856',.03,plum);plate(0,1.4,-.08,6.1,.1,.34,gold,.03,sun)
 plate(0,.18,.046,5.985,.158,.045,plum,.018,sun)
 // Recessed dark-aubergine seating alcove so family silhouettes pop crisply
 face(7.67,45.55)
 plate(0,.91,.041,3.34,1.18,.025,'#35153c',.08,plum)
 for(let i=0;i<12;i++){
   const x=-1.37+i*.247,d=.68-.079*x*x
   plate(x,.236,d-.049,.253,.395,d-.053,'#5c204e',.021,bronze)
   plate(x,.072,d-.012,.252,.068,.068,gold,.014,sun)
   plate(x,.455,d,.249,.132,d-.01,i%3===1?'#a54472':'#8e2f64',.038,'#f29a8a')
   plate(x,.685,.208,.249,.348,.198,i%3===2?'#692252':'#7d2858',.036,'#ba5d78')
   plate(x,.935,.134,.249,.218,.128,'#561f49',.025,'#c45d72')
   plate(x,1.06,.145,.25,.034,.06,gold,.008,sun)
 }
 for(const s of sides){
   plate(1.5*s,.38,.575,.168,.74,.56,plum,.072,gold)
   plate(1.5*s,.765,.575,.18,.045,.58,gold,.016,sun)
 }
 // Three lush chunky faceted crystal-cushions (pistachio, guava-rose, chartreuse-gold)
 for(const [u,cD,cM,cB,h,ang] of [[-1.12,'#5e8a26','#a2d83c','#e2ff7c',.48,-.16],[-.84,'#b02854','#ff4c78','#ff9cb8',.4,-.1],[-.54,'#9b9e22','#e6db44','#fff99e',.26,-.06]]){
   bevelLeaf([u+.08,.488,.48],[u+ang,.56+h,.21],.195,cD,cM,cB,'#ffe39e',.02)
 }
 // Illustrated folded park brochure helper (used in wall pocket & parent's hand)
 function guide(u,y,z,w){
   for(const s of sides){
     const p=[u,y,z+w*.16],q=[u+s*w*.5,y+w*.08,z]
     quad(p,q,[q[0],q[1]+1.12*w,z],[u,y+w*1.14,p[2]],'#fed18f','#fff3c3','#fffdda','#ffe19e')
     leaf([u,y+.47*w,z+w*.18],[u+s*.394*w,y+w*.926,z+.022],w*.115,jade,'#75ed99')
     line([[u+s*.07*w,y+.296*w,z+w*.18],[u+s*.34*w,y+.333*w,z+.047]],.008,bronze)
   }
 }
 // Brass wall leaflet holder with staggered cream park maps
 plate(1.032,1.202,.132,.44,.345,.124,bronze,.054,gold)
 guide(1.01,1.25,.138,.36)
 guide(1.065,1.23,.158,.375)
 plate(1.032,1.164,.22,.452,.202,.136,gold,.062,sun)
 // Brass hook & hanging plum/terracotta satchel bag with gold star clasp
 gem(.453,1.34,.148,.062,.078,.132,gold,7)
 line([[.309,1.07,.2],[.455,1.325,.208],[.558,1.068,.2]],.018,gold)
 plate(.421,1.021,.222,.315,.25,.142,wine,.054,'#eb895d')
 plate(.421,1.09,.255,.308,.095,.055,'#b8483c',.032,gold)
 star(.423,1.02,.258,.082,sun)
 // Friendly golden seated Seed Guardian statue ("Seed Sage") on the stone plinth
 face(8.478,45.963,.32)
 lathe(0,0,[[.49,.35,.25,ink],[.555,.335,.235,gold],[.964,.295,.215,plum],[1.015,.365,.245,gold],[1.045,.34,.23,sun]],10)
 for(const s of sides){
   // Cross-legged golden husk base & fanned lotus sepal skirt
   line([[.165*s,1.165,-.014],[s*.2,1.098,.08],[-.11*s,1.058,.182+s*.032]],.074,'#c9893d',.048)
   for(let i=0;i<4;i++)leaf([0,1.206,.011],[s*(.14+i*.1),1.135+.042*i,.255-i*.095],.096,'#a85228','#ffd16b')
 }
 gem(0,1.488,0,.31,.365,.268,'#42114e',9)
 // Exposed cluster of glossy faceted purple-grape kernels down the cleft
 for(let i=0;i<5;i++)for(let j=-1;j<=1;j++){
   const x=j*.08+.022*(i%2)
   gem(x,1.275+i*.112,.252-.026*(i-2)**2-.016*j*j,.07,.08,.068,i%2?'#823bb0':'#68289c',6)
 }
 // Angular faceted split golden husk shell, crossed arms & contented dark eyes
 for(const s of sides){
   const shell=[[.135,1.19,.175],[.078,1.292,.2],[.018,1.57,.32],[.092,1.745,.218],[.025,1.895,.055],[.245,1.72,.062],[.33,1.536,.062],[.288,1.342,.108]]
   const p=shell.map(([x,y,z])=>[x*s,y,z])
   const k=[s*.21,1.568,.268]
   p.forEach((a,i)=>tri(a,p[(i+1)%p.length],k,['#b56f32','#cf7c2e','#ffc642','#f29b38','#ffd55a','#d18330','#dc8832','#a6532c'][i],gold,'#f5ab48'))
   fan(p,[0,1.495,-.208],bronze)
   // Contented dark slit eyes angled gently inward
   tri([s*.054,1.64,.324],[s*.212,1.678,.256],[s*.142,1.604,.306],ink)
   // Chunky folded crossed arms across the chest
   line([[s*.236,1.46,.13],[s*.23,1.398,.302],[s*.156,1.38,.34],[-s*.128,1.47,.344+.028*s]],.072,'#dc923c',.048)
 }
 tri([-.072,1.584,.338],[.074,1.584,.338],[0,1.56,.344],ink)
 return {surface,guide}
}

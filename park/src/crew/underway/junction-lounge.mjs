// Crew lounge side of the Spine Street junction: transfer wall and lounge doorway, coral-lit freight shutter, crew desk with
// planters, mascot bench and route mural, and the floor reflections and shadows.
import {mix,PI,STEEL,COOL,CREAM} from './sectors-and-lanes.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'

export function buildCrewLounge(kit){
 const {dark,iron,cobalt,gold,hot,red,milk,light,local,head,emblem}=kit
 {
   const f=local(-43.5,39.59)
   const {rect,disc,front,panel,oct,cyl,leaf,gem}=f
   for(let i=0;i<6;i++){
     const u=-3.75+i*1.5,c=i%2?'#323c84':'#2b3472'
     rect(u,1.97,.011,1.49,3.52,[dark,iron,c,'#202458'])
     if(i%2)front([[u-.40,3.54],[u+.40,3.54],[u+1.06,.96],[u-1.02,.96]],.018,['#b36368','#874d68',iron,c])
     rect(u,3.60,.054,.84,.084,'#ffd684')
     rect(u,.47,.050,1.50,.16,gold)
   }
   // Friendly gear-and-wave mural emblem + 3 bold yellow directional chevrons
   emblem(f,-1.10,1.90,.084,.90)
   for(let i=0;i<3;i++){
     const u=.32+i*.57
     for(const s of [-1,1])front([[u,1.74],[u-.42,1.74+s*.58],[u-.06,1.74+s*.58],[u+.37,1.74]],.078,gold)
   }
   // Warmed Crew Lounge / Service doorway with glowing amber transom & flanking potted glowing greenery
   rect(3.345,1.34,.025,1.72,2.68,'#ffcf7c')
   panel(oct(3.345,1.30,1.48,2.48,.12),.064,.055,cobalt,.096)
   rect(3.345,2.62,.072,1.40,.14,'#ffe7a8')
   rect(3.345,1.58,.075,.34,.36,gold)
   rect(3.85,1.27,.085,.11,.34,gold)
   for(let i=0;i<4;i++)rect(3.32,2.92+i*.115,.066,1.08,.078,dark)
   // Potted glowing alien foliage tucked flush on both sides of doorway (v <= .22, zero lane intrusion!)
   for(const pu of [2.28,4.34]){
     cyl(pu,.25,.16,.20,.46,'#854b44',8)
     for(let i=0;i<5;i++){
       const ang=-.6+i*.32
       leaf([pu,.47,.16],[pu+.20*sin(ang),.82+.08*(i%2),.18+.05*cos(ang)],[pu+.34*sin(ang),1.10+.10*(i%2),.20],.11,'#1e766e','#49d494','#ffbe7a')
     }
     gem(pu,.95,.20,.052,'#ffe07a')
   }
   // Chunky orange-framed convex safety mirror reflecting the curved tunnel
   for(const [r,v,c] of [[.85,.052,hot],[.76,.062,dark],[.69,.078,'#6c8fd4']])disc(-3.46,2.66,v,r,c,16)
   front([[-4.03,2.42],[-3.48,2.72],[-3.00,2.31],[-3.42,2.05]],.087,['#5c51a0',milk,'#d1576c',dark])
   rect(-3.41,2.76,.098,.90,.064,COOL)
 }

 // 7) RIGHT FAR SERVICE BAY: warm coral-lit freight shutter, latched totes, sink & mop rack
 {
   const {box,rect,front,rod,panel,oct,tube}=local(-28.68,24.15,-PI/2)
   for(const s of [-1,1]){
     const u=1.53*s
     rect(u,1.73,.004,3.05,3.34,[iron,dark,'#bd6f55','#ffa45c'])
     panel(oct(u,2.95,2.98,.79,.037),.76,.72,'#514666',.075)
     for(let i=0;i<7;i++){
       const a0=u-1.43+.39*i
       front([[a0,2.69],[a0+.23,2.69],[a0+.49,3.20],[a0+.26,3.20]],.772,gold)
     }
     rect(u,2.465,.71,1.52,.10,milk)
   }
   for(const u of [-3,0,3])box(u,1.61,.35,.13,3.22,.82,iron)
   for(let i=0;i<3;i++){
     const h=.312+i*.69
     box(-1.55,h,.42,2.36,.092,.72,iron)
     for(const u of [-2.09,-.96]){
       box(u,h+.31,.435,.90,.485,.615,i%2?'#ef4a7a':'#f05d48')
       box(u,h+.555,.44,.95,.108,.655,gold)
       rect(u,h+.365,.756,.32,.084,dark)
       rect(u,h+.365,.762,.20,.042,CREAM)
     }
   }
   box(1.21,.885,.41,1.66,.31,.71,STEEL)
   tube([[.94,1.04,.39],[.94,1.65,.39],[1.10,1.81,.39],[1.41,1.81,.39],[1.56,1.65,.39],[1.56,1.39,.39]],.036,STEEL)
   rod([1.56,1.49,.39],[1.56,1.38,.39],.06,gold,6)
   for(const u of [.51,1.92])box(u,.466,.61,.074,.845,.086,iron)
   for(const u of [2.28,2.63]){
     rod([u,.45,.42],[u,2.18,.42],.034,gold,6)
     rod([u,.20,.42],[u,.54,.42],.155,milk,7,.07)
   }
 }

 // 8) CREW DESK, APRICOT DISPATCHER, GLOWING GREENERY PLANTERS, MASCOT BENCH & ROUTE MURAL
 {
   const f=local(-38.4,35.39)
   const {panel,oct,rect,disc,box,cyl,gem}=f
   panel(oct(0,.57,2.40,.96,.10),.145,.176,'#444682',.09)
   emblem(f,-.15,.585,.158,.325)
   rect(0,1.035,.17,2.40,.08,'#ffc47c')
   for(const u of [-1.07,1.07])rect(u,.56,.17,.048,.70,hot)
   // Glowing cyan crew terminal screen on left of counter
   box(-.92,1.27,-.18,.38,.30,.08,iron)
   rect(-.92,1.27,-.135,.32,.22,'#5efff6')
   // Shift card racks, lidded crew drink & tiny matching toy tugger on counter
   for(const u of [.63,.86,1.08]){
     box(u,1.265,-.135,.19,.29,.15,CREAM)
     rect(u,1.33,-.048,.12,.035,hot)
     disc(u,1.22,-.045,.028,iron,6)
   }
   cyl(-.28,1.22,-.11,.075,.21,'#ed557c',8);cyl(-.28,1.35,-.11,.088,.05,CREAM,8)
   box(-.58,1.20,-.08,.26,.12,.18,hot);box(-.58,1.30,-.08,.25,.055,.17,gold)
   for(const u of [-.66,-.50])disc(u,1.16,.02,.045,dark,7)
   // Exuberant Apricot Alien Dispatcher waving a glowing golden paddle (peopleB)
   const d=local(-38.4,35.39,0,'peopleB')
   d.oval(.57,1.34,-.72,.30,.42,.23,cobalt,9)
   d.rod([.72,1.33,-.71],[1.07,1.58,-.48],.092,cobalt,7,.062)
   d.rod([1.07,1.52,-.48],[1.15,1.95,-.47],.026,hot,6)
   d.oval(1.14,1.87,-.48,.128,.175,.074,gold,8)
   d.disc(1.14,1.88,-.392,.092,milk,8,.132)
   head(d,.54,1.69,-.72,.256,'#ffb060',-1,2)
 }
 // Plush coral Crew Lounge bench with discarded smiling yellow mascot head + headphones
 {
   const f=local(-33.68,32.76,-.69)
   f.panel(f.oct(0,.50,2.24,.22,.05),.30,.64,'#e86f8c',.08)
   f.oval(0,.95,0,.39,.385,.35,gold,10)
   emblem(f,0,.98,.32,.295)
   for(const s of [-1,1]){
     f.oval(s*.35,.88,.06,.12,.148,.148,iron,7)
     f.disc(s*.39,.88,.14,.065,gold,6)
   }
 }
 // Warm Crew Lounge route & shape mural board tucked cleanly behind the bench & planters
 {
   const {panel,oct,rect,disc,front,rod}=local(-31.6,34.9,-.78)
   panel(oct(0,1.96,2.45,1.52,.08),.12,.10,'#5d4b7a',.07)
   rect(0,1.96,.128,2.24,1.32,'#f7f1e2')
   rect(0,2.67,.14,1.65,.09,'#ffe08e')
   // Connecting grey route lines + 6 colorful sector geometric chips (triangle, square, circle, diamond, star)
   rod([-.72,2.22,.135],[.74,2.22,.135],.018,'#9ea8be',4)
   rod([-.56,1.68,.135],[.62,1.68,.135],.018,'#9ea8be',4)
   rod([0,2.22,.135],[0,1.68,.135],.018,'#9ea8be',4)
   front([[-.88,2.04],[-.56,2.04],[-.72,2.38]],.142,red)
   rect(0,2.22,.142,.28,.28,cobalt)
   disc(.74,2.22,.142,.15,gold,10)
   front([[-.70,1.68],[-.56,1.84],[-.42,1.68],[-.56,1.52]],.142,'#46cf74')
   disc(0,1.68,.142,.14,'#a366eb',8)
   front([[.46,1.54],[.78,1.54],[.62,1.86]],.142,'#ff6699')
 }
 // Sculpted glowing alien greenery in both Crew Lounge planters (folded jade leaves + luminous peach tips!)
 for(const z of [30.3,38.1]){
   const {rod,box,leaf,gem}=local(-33.4,z)
   box(0,.52,.905,4.22,.08,.075,hot)
   box(0,.58,.915,4.10,.03,.04,'#ffd888')
   for(let i=0;i<9;i++){
     const u=-1.72+.43*i,h=1.48+.66*(1+sin(i*6.89+z)),v=.52+.12*sin(i)
     const c0=['#1d6e68','#278b6e','#195b70'][i%3],c1=['#46c486','#62e59a','#30a8ab'][i%3]
     // Faceted folded jade crystal-tree crown with luminous warm-peach tips
     rod([u,.52,v],[u,h*.72,v],.05,c0,5,.33)
     rod([u,h*.72,v],[u+.06,h,v],.33,c1,5,.08)
     rod([u+.06,h,v],[u+.08,h+.19,v],.08,'#ffbe86',5,.008)
     // Side splayed folded blades & glowing peach/lemon fruit buds
     for(const sd of [-1,1]){
       leaf([u,.68,v],[u+sd*.24,h*.62,v+.12],[u+sd*.42,h*.82,v+.16],.14,c0,c1,'#ffd294')
     }
     if(i%2===0)gem(u+.08,h+.21,v,.06,'#ffe696',1.2)
   }
 }

 // 9) JUNCTION FLOOR REFLECTIONS, BOLLARDS & CRISPLY GROUNDED SHADOWS
 //    All flush/below the existing +4 mm road paint so lanes & markings stay 100% crisp.
 {
   const {pool,floor,cyl}=local(0,0)
   const road='#393950',path='#b8c0e0',slate='#54516d'
   const paving=(x0,x1,z0,z1,y,c)=>floor([[x0,-z0],[x1,-z0],[x1,-z1],[x0,-z1]],y,c)
   for(let i=0;i<10;i++){
     const z=22+i*1.48,glow=i%3?'#4a435e':'#705468'
     paving(-44.466,-41.724,z,z+1.48,.128,[road,glow,road,road])
     paving(-41.29,-39.74,z,Math.min(36.2,z+1.463),.129,[path,light(path,.20),path,'#8999cb'])
     if(i%2)for(const u of [-43.852,-42.41])paving(u,u+.046,z+.14,z+1.31,.129,'#4a435a')
   }
   for(const [x,z,w,d] of [[-39.592,22,1.59,13.37],[-38,18.2,9.14,9.69],[-38,28.5,9.16,6.84],[-45.56,28,1.02,8.52]]){
     const y=x===-39.592||x===-45.56?.087:.082
     paving(x,x+w,z,z+d,y,'#302e46')
     for(let i=0;i<w;i+=1.52)for(let j=0;j<d;j+=1.54){
       const k=sin(i+2*j)*.5+.5
       paving(x+i,x+Math.min(w,i+1.501),z+j,z+Math.min(d,j+1.522),y+.001,[slate,mix(slate,'#826476',.52*k),mix(slate,'#686f8e',k),slate])
     }
   }
   // Paired cobalt 3-toe alien bootprints along the pedestrian walkway
   for(const z of [26.7,30.2,33.7])for(const s of [-1,1]){
     const x=-40.5+s*.26,v=-z-(s>0?.35:0)
     floor(aroundCircle(9,t=>[x+.115*cos(t),v+.154*sin(t)]),.14,cobalt)
     for(const j of [-1,0,1])floor(aroundCircle(6,t=>[x+.084*j+.037*cos(t),v-.203+.041*sin(t)]),.14,cobalt)
   }
   // Radiant cyan hero-pump bounce pool, warm Crew Desk glow pool & right shutter amber bounce
   pool(-38.05,.094,-26.68,1.85,1.42,'#1df4ec',slate,14)
   pool(-38.12,.096,-26.68,.92,.72,'#88ffff','#1df4ec',12)
   pool(-38.54,.096,-35.28,1.72,.96,'#e89262',slate,12)
   pool(-30.10,.091,-24.60,1.65,1.55,'#d47f5a',slate,12)
   // Foreground cobalt bollards with bolted flange collars, white reflective band, chamfered lemon caps & long cast shadows
   for(let i=0;i<5;i++){
     const z=24.2+i*2.4
     cyl(-41.5,.306,-z,.148,.076,'#1f3c96',8)
     cyl(-41.5,.410,-z,.095,.18,cobalt,8)
     cyl(-41.5,1.276,-z,.102,.10,gold,8,.066)
     floor([[-41.43,-z-.075],[-41.43,-z+.075],[-40.42,-z+.68],[-40.36,-z+.56]],.142,['#465688','#586192','#9ca9cf','#a2add4'])
     for(const s of [-1,1])cyl(-41.5+s*.10,.36,-z-.054,.020,.042,STEEL,5)
   }
   // Flush drain grate slots along the tugger siding
   for(let i=0;i<5;i++)paving(-45.49,-44.816,31.79+i*.101,31.838+i*.101,.099,dark)
 }
}

// Geode wall, amethyst ledges, and the giant overhead automaton with its telescope arm above the Bolt Crew tables.
import {frame,PI,berry,ink,gold,sun,mint,steel,fire,neonPink} from './bolt-crew-kit.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import {coupler} from './bolt-crew-playsets.mjs'

// Looking south, the rail frame runs from the back of the stock wall toward the portal.
export function foundry(){
 const F=frame(0,0,69,-PI/2),{box,beam,ball,cyl,put,face}=F
 const red='#f03823',redHi='#ff7633',oxide='#9b1830',bone='#ffe1bc',brass='#c36520',hose='#b32eda'
 const line=(pts,r,c,lit=false)=>pts.slice(1).forEach((p,i)=>beam(pts[i],p,r,c,lit))
 const rock=['#491f4c','#301b3e','#6b2956','#391a3f','#5a295a','#251732','#451941']
 const gem=(x,y,z,r,halo=true)=>{
  for(const [dx,dy,dz,s,c] of [
   [0,2.18,0,.40,'#b830ff'],[-.82,1.46,.36,.34,'#e445ff'],[.84,1.38,-.28,.33,'#c938f8'],
   [-.38,1.22,-.52,.28,'#8c24d8'],[.44,1.62,.48,.31,'#ff5ae8']
  ]){
   const v=[x+dx*r,y+dy*r,z+dz*r],p=[x,y,z]
   beam(p,v,r*s,c,false,'gem')
   face([v,[x+r*dx*.44-r*.18,y+.48*r,z+r*dz*.44+.22*r],[x+r*dx*.44+r*.18,y+.58*r,z+r*dz*.44+.26*r]],['#fff6ff','#b12cf2','#ff88fd'])
  }
  if(halo)put('glowSeed',x,y+r*1.05,z,r*.92,r*1.18,r*.92,berry)
 }
 // Lava-cut geode wall, with shallow facets behind the existing wall signs (BOLT CREW & ODD remain 100% clear).
 box(-3.888,2.85,4.42,.022,4.25,8.86,rock[0])
 box(-1.474,2.551,-.777,4.776,4.942,.043,rock[1])
 box(-1,4.995,4.27,5.77,.1,8.87,rock[1])
 for(let j=0;j<13;j++)for(let i=0;i<5;i++){
  const z=.39+j*.643,y=1.87+i*.656,r=(17*i+3*j)%7
  put('stone',-3.875,y,z,i===0?.01:.034,.634,.571,rock[r],.41*r)
  if(i===4||(i>0&&(j>10||j<2)))put('stone',-3.76,y+.04,z,.183,.49,.588,rock[(r+3)%7],.72*r)
  if(j<10){
   put('stone',-3.406+.542*j,y-.102,-.644,.567,.489,.196,rock[(r+1)%7],0,0,.71*r)
   put('stone',-3.452+.543*j,4.854,1.05+i*1.54,.499,.24,1.33,rock[(r+2)%7],0,.028*(r-3))
  }
 }
 // Slotted warm-amber ceiling gantry channels + slanted warm sunlight shafts
 for(const x of [-3.54,-1.24,.9]){
  box(x,4.588,4.45,.299,.204,8.52,ink)
  box(x,4.47,4.45,.247,.055,8.5,brass)
  for(let i=0;i<11;i++){
   const z=.528+i*.757
   box(x,4.414,z,.16,.069,.63,gold,0,0,0,true)
   box(x,4.374,z,.098,.017,.523,sun,0,0,0,true)
  }
 }
 for(const z of [2.1,4.3,6.4]){
  face([[-2.8,4.36,z],[-2.25,4.36,z+.48],[-1.15,2.25,z+.95],[-1.75,2.25,z+.42]],['#ffcf64','#ffcf64','#1a0d04','#1a0d04'],'glow')
 }
 for(let j=0;j<7;j++){
  box(-2.419,4.59,.817+j*1.235,2.89,.142,.12,'#613151')
  box(-3.688,3.991,.817+j*1.235,.139,1.01,.144,ink)
  beam([-3.69,4.085,.817+j*1.235],[-3.096,4.55,.817+j*1.235],.071,brass)
 }
 // Glowing purple-amethyst crystal ledges along upper west wall (clear of BOLT CREW & ODD)
 for(const [z,h,s] of [[.52,2.03,.14],[2.98,1.93,.13],[4.56,1.93,.15],[6.39,1.87,.14],[7.42,2.01,.15],[8.2,1.86,.16]]){
  ball(-3.735,h,z,.171,.16,.36,rock[4],false,'stone')
  gem(-3.651,h+.06,z,s)
 }
 // ---- GIANT OVERHEAD GEODE AUTOMATON (chunky armored torso/shoulders + curious porcelain-shell head) ----
 // Dark amethyst cutaway rock arch behind the automaton shoulders
 for(let i=0;i<7;i++){
  const a=PI*.12+i*PI*.76/6
  put('stone',-.41+cos(a)*2.15,2.65+sin(a)*1.72,-.24,.64,.56,.46,rock[i%7],.3*i,0,a)
 }
 ball(-.41,2.91,.348,1.38,.74,.74,oxide)
 // Layered red/copper armored pectoral collar & beveled gold rib plates
 put('stone',-.41,2.66,.88,1.18,.42,.48,red,.12,0,0)
 box(-.41,2.92,1.02,.88,.14,.22,brass)
 for(const d of [-1,1]){
  ball(-.41+d*1.126,2.951,.746,.88,.78,.74,red)
  put('stone',-.446+d*1.2,3.166,.782,.86,.69,.77,redHi,0,0,d*.31)
  // Faceted shoulder armor chevrons + bolted gold trim ribs
  box(-.41+d*1.04,3.52,.98,.74,.14,.32,gold,.14,d*-.22,d*.34)
  box(-.41+d*.78,2.62,1.10,.56,.18,.26,redHi,.18,d*-.18,-d*.26)
  cyl(-.44+d*1.278,2.956,1.282,.30,.36,'z',brass)
  cyl(-.44+d*1.278,2.956,1.469,.18,.062,'z',ink)
  cyl(-.44+d*1.278,2.956,1.51,.092,.045,'z',mint,true)
  put('glowSeed',-.44+d*1.278,2.956,1.54,.16,.16,.08,mint)
 }
 // Giant expressive head tilted toward the workshop benches
 const H=frame(-.535,3.574,67.85,-PI/2-.34)
 H.put('round',0,0,0,1.10,.86,.82,red,.1,0,.32)
 H.put('round',0,-.022,.402,.96,.77,.65,'#652034',0,0,.34)
 H.put('round',-.054,-.104,.554,.84,.67,.61,bone,.14,0,.277)
 // Chunky faceted copper/orange armored brow cowl & gold crest ribs
 H.put('stone',-.099,.483,.41,1.06,.46,.59,redHi,.09,0,.215)
 H.put('stone',-.37,.463,.687,.70,.26,.42,red,.02,.04,.28)
 H.box(-.06,.56,.62,.92,.11,.24,gold,.14,0,.22)
 H.box(-.05,-.58,.66,.54,.14,.28,brass,.2,0,.22)
 // Three luminous diamond mint eyes in a triangle with glowing halos
 for(const [u,v] of [[-.357,-.196],[.083,.061],[.195,-.321]]){
  const z=1.053-.345*(u*u+v*v)
  H.box(u,v,z,.33,.33,.16,brass,.193,-.34,.97)
  H.box(u-.02,v-.013,z+.089,.275,.275,.11,ink,.193,-.34,.97)
  H.put('seed',u-.046,v-.037,z+.153,.168,.192,.07,mint,.12,-.18,.18,true)
  H.put('seed',u-.067,v-.016,z+.196,.092,.128,.042,'#f6fff5',0,0,.178,true)
  H.put('glowSeed',u-.058,v-.024,z+.21,.22,.25,.09,mint)
 }
 // Ear turbines & coiled copper wire antennae with glowing mint bulbs
 for(const d of [-1,1]){
  H.cyl(d*.947,.06,.143,.256,.256,'x',ink)
  H.cyl(d*1.078,.06,.143,.172,.11,'x',gold)
  H.cyl(d*1.14,.06,.143,.095,.05,'x',brass)
  const start=[d*.534,.634,.244]
  H.cyl(...start,.152,.138,'y',brass)
  H.cyl(start[0],start[1]+.09,start[2],.112,.045,'y',gold)
  let p=start
  for(let i=1;i<=7;i++){
   const t=i/7,q=[d*(.534+.60*t*t),.665+.485*sin(t*2.52),.244+.30*t]
   H.beam(p,q,.041,gold);p=q
  }
  H.ball(...p,.112,.112,.112,mint,true)
  H.put('glowSeed',...p,.21,.21,.21,mint)
 }
 // ---- GIANT ARTICULATED OVERHEAD COPPER/ORANGE/GOLD MECHANICAL ARM & HAND ----
 // Telescope arm follows ceiling gantry rail cleanly clear of BOLT CREW sign.
 const shoulder=[-1.439,3.092,1.199],elbow=[-1.582,3.868,3.943],palm=[-2.109,3.319,6.072]
 beam(shoulder,elbow,.448,red,false,'flute')
 beam(elbow,palm,.382,redHi,false,'tip')
 for(const [a,b] of [[shoulder,elbow],[elbow,palm]])for(let i=0;i<4;i++){
  const P=t=>a.map((v,k)=>v+(b[k]-v)*t)
  beam(P(.142+i*.21),P(.192+i*.21),.472-.034*i,i%2?gold:ink,false,'post')
 }
 // Chunky armored elbow drum with steel ratchet gear teeth
 ball(...elbow,.57,.59,.56,red)
 cyl(-1.582,3.868,4.221,.505,.224,'z',brass)
 for(let i=0;i<14;i++){
  const a=i*PI/7
  box(-1.582+.51*cos(a),3.868+.51*sin(a),4.228,.13,.105,.168,steel,0,0,a)
 }
 // Twin looping violet hydraulic flex hoses
 for(const d of [0,.18]){
  const path=Array.from({length:11},(_,i)=>[-1.433+.51*sin(.1+i*.41)+d,3.769+.62*cos(i*.41+.1),3.49+.165*i])
  line(path,.052,hose)
 }
 // Golden-yellow lattice-cage parts trolley riding the ceiling rail with glowing amethyst crystal cargo
 box(-1.148,3.901,2.628,.80,.24,.78,gold)
 box(-1.148,3.82,2.628,.84,.08,.82,fire)
 for(const dx of [-.36,0,.36])for(const dz of [-.34,.34])box(-1.148+dx,4.16,2.628+dz,.055,.32,.055,gold)
 box(-1.148,4.31,2.628,.78,.055,.74,gold)
 for(const d of [-1,1]){
  cyl(-1.148+d*.25,3.71,2.628,.16,.86,'z',ink)
  cyl(-1.148+d*.25,3.71,3.06,.095,.05,'z',gold)
  cyl(-1.148+d*.25,4.18,2.628,.17,.58,'z',ink)
  cyl(-1.148+d*.25,4.18,2.93,.10,.05,'z',gold)
 }
 gem(-1.10,4.02,2.62,.24)
 // Sculpted copper/orange/gold mechanical wrist cuff, bolted knuckle bridge & faceted dorsal hand shell
 const wrist=[-1.96,3.49,5.48]
 beam(wrist,palm,.41,brass,false,'post')
 cyl(-2.01,3.44,5.68,.43,.16,'z',ink)
 cyl(-2.05,3.40,5.84,.45,.12,'z',gold)
 ball(...palm,.54,.39,.50,redHi)
 // Beveled orange-copper dorsal hand armor plate + gold spine ribs
 box(-2.14,3.48,6.12,.76,.22,.62,fire,.16,.18,.18)
 box(-2.12,3.58,6.14,.62,.10,.52,gold,.16,.18,.18)
 box(-2.10,3.26,6.16,.58,.14,.48,ink,.16,.18,.18)
 // Four chunky articulated mechanical fingers (thumb + index pinching core, dramatic curled middle & ring fingers)
 const core=[-2.341,2.49,6.536]
 for(const [a,b,c,pinch] of [
  [[-2.42,3.31,6.18],[-2.635,2.84,6.47],[-2.488,2.548,6.540],true],
  [[-1.86,3.25,6.02],[-1.965,2.81,6.33],[-2.196,2.528,6.518],true],
  [[-2.12,3.38,6.33],[-2.32,2.94,6.71],[-2.30,2.68,6.75],false],
  [[-2.58,3.40,6.06],[-2.74,3.04,6.32],[-2.66,2.80,6.42],false]
 ]){
  // Brass knuckle housing + steel pivot bolt
  ball(...a,.235,.21,.22,brass)
  cyl(a[0],a[1],a[2]+.12,.09,.08,'z',gold)
  // Upper faceted ivory phalanx + dorsal copper armor ridge
  beam(a,b,.192,bone,false,'tip')
  const mid1=[(a[0]+b[0])/2,(a[1]+b[1])/2+.06,(a[2]+b[2])/2+.04]
  box(mid1[0],mid1[1],mid1[2],.18,.16,.14,redHi,.2,.15,.22)
  // Middle gunmetal knuckle joint + brass pin
  ball(...b,.142,.146,.138,ink)
  cyl(b[0],b[1],b[2]+.09,.072,.06,'z',brass)
  // Distal tapered ivory finger tip + mechanical pinch pad
  beam(b,c,.138,bone,false,'tip')
  ball(...c,.086,.082,.082,pinch?mint:steel,pinch,'stone')
 }
 // Glowing translucent violet star core + crackling neon-pink/cyan energy spark between the fingertips!
 coupler(F,...core,.205)
 put('glowSeed',core[0],core[1],core[2],.32,.32,.24,neonPink)
 put('glowSeed',core[0],core[1],core[2],.22,.22,.22,mint)
 // Sharp star-burst spark spikes crackling around the pinched core
 for(let i=0;i<8;i++){
  const a=i*PI/4+.2, len=.26+(i%2)*.14
  beam(core,[core[0]+cos(a)*len,core[1]+sin(a)*len,core[2]+(i%2?.05:-.05)],.016,i%2?neonPink:mint,true,'gem')
 }
 // Luminous mint/cyan tractor beam landing precisely on the Twin Claws socket + sparkling motes
 const socket=[-3.32,1.324,6.9]
 beam(core,socket,.011,'#e6ffff',true)
 face([[-2.321,2.49,6.54],[-2.365,2.49,6.54],[-3.372,1.324,6.905],[-3.275,1.324,6.905]],[mint,'#19fbb6','#1ea5f9',mint],true)
 face([[-2.30,2.49,6.55],[-2.38,2.49,6.55],[-3.40,1.324,6.91],[-3.24,1.324,6.91]],[neonPink,mint,mint,neonPink],'glow')
 for(let i=0;i<14;i++){
  const mx=-2.39-.064*i+.067*sin(i*14), my=2.407-.077*i, mz=6.581+.023*i
  ball(mx,my,mz,.014,.022,.014,i%3?mint:neonPink,true,'seed')
  if(i%2===0)put('glowSeed',mx,my,mz,.034,.044,.034,i%4?mint:neonPink)
 }
 // Mineral amethyst crystal border rising out of the Northern showcase crown, clear of the last table & sign.
 for(let j=0;j<9;j++){
  const x=-1.88+j*.43
  ball(x,2.24,.04,.40,.22,.32,rock[j%7],false,'stone')
  if(j%2===0)gem(x,2.28,.16,.18)
 }
}

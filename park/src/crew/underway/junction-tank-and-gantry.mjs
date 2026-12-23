// Middle of the Spine Street junction: the glowing coolant tank column with its floating bobbler, and the overhead gantry
// with glass coolant pipes, valves and task lamps (lidB). Tugger and walking lanes stay clear.
import {PI,STEEL,COOL} from './sectors-and-lanes.mjs'
import {cos,sin} from '../../core/scene-context.mjs'
import * as T from 'three'
import {aroundCircle} from '../../core/lists.mjs'

export function buildTankAndGantry(kit){
 const {dark,iron,blue,cobalt,gold,brass,hot,red,aqua,milk,shade,light,tau,local}=kit
 // 1) CENTRAL JUNCTION HERO COLUMN: bioluminescent cyan specimen/coolant tank,
 //    a floating bobbler + folded skiff, brass viewport, dials & red handwheel.
 {
   const {panel,oct,rect,disc,rod,gRod,flange,gem,tube,front,gFront,cyl,face,join,oval}=local(-37.68,27.23,-.93)
   // Rear structural pier armor with crisp cobalt-blue corner ribs & gold trim collars
   panel(oct(0,1.94,2.56,3.62,.28),.11,.56,iron,.06)
   for(const s of [-1,1]){
     panel(oct(s*1.19,1.92,.22,3.44,.04),.22,.46,cobalt,.08)
     rect(s*1.19,1.92,.228,.06,3.12,gold)
   }
   // Indigo riveted waist plinth & glowing cyan-teal flared foot
   panel(oct(0,.46,2.70,.82,.13),.61,.88,'#354296',.11)
   rect(0,.84,.618,2.34,.045,gold)
   panel(oct(-.31,.20,2.26,.40,.11),.77,1.12,'#196e94',.16)
   rect(-.31,.36,.784,1.88,.042,aqua)
   rect(-.31,.05,.784,1.96,.048,'#1cf6eb')
   // Safety-orange shoulder housing, dark gasket & thick beveled brass viewport bezel
   {
     const o=oct(-.34,1.84,1.94,2.38,.39),win=oct(-.34,1.85,1.38,1.93,.30),at=(q,v)=>q.map(([u,h])=>[u,h,v])
     join(at(o,.12),at(o,.58),i=>i%3===0?light(hot,.3):i%3===1?hot:shade(hot,.3))
     join(at(o,.58),at(win,.58),i=>i<3||i>6?light(hot,.2):shade(hot,.12))
   }
   for(const s of [-1,1])rod([-.34+s*.92,.82,.58],[-.34+s*.92,2.86,.58],.045,cobalt,6)
   // Open window frames (solid panels here used to hide the whole chamber): dark collar, then brass bezel ring
   {
     const win=oct(-.34,1.85,1.38,1.93,.30),dk=oct(-.34,1.85,1.74,2.21,.34),br=oct(-.34,1.85,1.62,2.12,.34)
     const at=(q,v)=>q.map(([u,h])=>[u,h,v])
     join(at(dk,.618),at(win,.618),i=>i%2?shade(dark,.1):dark)
     join(at(dk,.618),at(br,.618),i=>shade(dark,.2))
     join(at(br,.618),at(br,.682),i=>i<4?light(brass,.25):shade(brass,.25))
     join(at(br,.682),at(win,.682),i=>i%2?light(brass,.35):brass)
   }
   // Recessed 3D octagonal bioluminescent specimen/coolant chamber (v = .30 back -> .68 front)
   const gOuter=oct(-.34,1.85,1.38,1.93,.30)
   const gBack=oct(-.34,1.85,1.20,1.74,.27)
   front(gBack,.30,['#09567c','#0f8b9d','#12bac0','#0b789a','#063d69','#0b6d90','#094d78','#0c8a9e'])
   // Subtle backlit vertical coolant ribs & luminous aqua core behind the fluid
   for(let i=-2;i<=2;i++)rect(-.34+i*.22,1.85,.308,.032,1.52,i===0?'#6afffa':'#1ad6d8')
   disc(-.34,1.92,.314,.52,'#26f5ea',10,.68)
   disc(-.34,1.92,.320,.30,'#a2ffff',8,.40)
   join(
     gBack.map(([u,h])=>[u,h,.30]),
     gOuter.map(([u,h])=>[u,h,.68]),
     i=>i<2||i>5?['#0a728e','#1095a6','#3cf8f0','#2be6e2']:['#085278','#0b6b8d','#22d6d8','#15b3c4']
   )
   // Sculpted 3D 6-blade golden turbine impeller at tank bottom (v = .47)
   cyl(-.34,1.25,.47,.16,.18,'#b55519',10)
   for(let i=0;i<6;i++){
     const a=i*PI/3,a1=a+.44
     const b0=[-.34+.11*cos(a),1.25+.11*sin(a),.43]
     const b1=[-.34+.46*cos(a+.18),1.25+.46*sin(a+.18),.55]
     const b2=[-.34+.49*cos(a1+.22),1.25+.49*sin(a1+.22),.49]
     const b3=[-.34+.16*cos(a1),1.25+.16*sin(a1),.40]
     face([b0,b1,b2,b3],['#d46d18','#ffe85c',milk,gold])
     // Thickness rim on leading edge
     face([b1,b2,[b2[0],b2[1],b2[2]-.045],[b1[0],b1[1],b1[2]-.045]],['#fff6c4',gold,'#c46212','#d9781a'])
   }
   rod([-.34,1.25,.34],[-.34,1.25,.56],.13,'#dd6b27',10)
   disc(-.34,1.25,.568,.086,milk,8)
   // 3D helical bioluminescent cyan coolant vortex ribbon spiraling in full depth (v = .40..62)
   let last
   for(let i=0;i<=26;i++){
     const t=i/26,h=.96+t*1.82,ang=t*8.8-.72,u=-.34+.44*sin(ang),vz=.50+.11*cos(ang)
     const row=[-.11,-.052,-.018,.105].map(dx=>[u+dx,h,vz+dx*.18])
     if(last)for(let j=0;j<3;j++){
       const cA=['#0bc4da','#f8ffff',aqua][j],cB=['#58ffff','#c4ffff','#17c9c2'][j]
       face([last[j],last[j+1],row[j+1],row[j]],[cA,cB,cB,cA])
     }
     last=row
   }
   // A bobbler floating in upper-left of tank
   {
     const ju=-.54,jh=2.24,jv=.49
     // Faceted glowing dome bell with scalloped skirt
     const bellRim=aroundCircle(8,t=>[ju+.20*cos(t),jh-.05+.025*sin(t*4),jv+.14*sin(t)])
     const bellMid=aroundCircle(8,t=>[ju+.16*cos(t),jh+.09,jv+.11*sin(t)])
     const bellTop=[ju,jh+.19,jv]
     join(bellRim,bellMid,i=>i%2?['#38fff6','#8cffff','#d8ffff','#52fff4']:['#20d8e6','#68f8ff','#b2ffff','#3aeef4'])
     for(let i=0;i<8;i++)face([bellMid[i],bellMid[(i+1)%8],bellTop],['#82ffff','#d4ffff','#ffffff'])
     // Radiant pink-gold glowing nucleus under the bell
     gem(ju,jh+.03,jv,.075,'#ff7ce0',1.15)
     // three eyes in a row, two mitten paddles: the same bobblers that swim past the portholes
     for(let k=0;k<3;k++){gem(ju-.075+k*.075,jh+.055,jv+.135,.028,'#fffaf0',1);gem(ju-.07+k*.075,jh+.052,jv+.16,.014,'#1c1826',1)}
     for(const s of [-1,1])tube([[ju+s*.18,jh-.02,jv],[ju+s*.27,jh-.1,jv+.03],[ju+s*.24,jh-.19,jv+.04]],.035,'#ff9ce8',5)
     tube([[ju,jh+.18,jv],[ju-.04,jh+.28,jv],[ju+.05,jh+.33,jv]],.018,'#d4ffff',5)
   }
   // Iconic 3D folded magenta origami sailboat riding the cyan vortex (upper-right of tank)
   {
     const su=-.14,sh=1.90,sv=.56
     // 3D faceted hull
     face([[su-.26,sh+.06,sv],[su+.20,sh+.04,sv],[su+.12,sh-.06,sv+.05],[su-.18,sh-.05,sv+.05]],['#ff90e4','#fff6ee','#a41e8e','#f4238a'])
     face([[su-.26,sh+.06,sv],[su-.18,sh-.05,sv+.05],[su-.15,sh-.04,sv-.05]],['#ff75d8','#9e1b85','#721466'])
     face([[su+.20,sh+.04,sv],[su+.12,sh-.06,sv+.05],[su+.10,sh-.05,sv-.05]],['#ffe0f8','#c22296','#851672'])
     // Twin angled folded triangular sails catching cyan light
     face([[su-.03,sh+.08,sv+.01],[su-.03,sh+.46,sv],[su-.26,sh+.09,sv-.02]],['#ff38a6','#ffe8fd','#ff289f'])
     face([[su+.01,sh+.39,sv+.02],[su+.01,sh+.08,sv+.01],[su+.19,sh+.07,sv-.01]],['#ff94e8','#ff4ec2','#d81f92'])
   }
   // 20 3D faceted polygonal bubbles rising at varied depths inside the tank
   for(let i=0;i<20;i++){
     const bu=-.34+.52*sin(i*11.37),bh=1.08+1.52*((i*7)%19)/19,bv=.39+.22*((i*5)%7)/7,br=.019+.036*(i%4)/3
     gem(bu,bh,bv,br,i%3?'#b4ffff':'#56fff6',1.08)
   }
   // Translucent octagonal glass front pane + specular diagonal streaks (glassBuckets -> shellB)
   gFront(gOuter,.685,['#3ad8f0','#1cb8d4','#0f8ec0','#0c72b4','#14a0c8','#30d8f0','#1090c0','#28c8e0'])
   gFront([[-.84,2.52],[-.66,2.52],[-.02,1.22],[-.18,1.22]],.690,'#f2ffff')
   gFront([[-.42,2.62],[-.31,2.62],[.14,1.64],[.04,1.64]],.690,'#d4ffff')
   // Crisp aqua rim lines + 16 sculpted 3D brass hex bolts around viewport bezel
   for(const u of [-.98,.29])rect(u,1.85,.694,.018,1.28,'#beffff')
   for(const [u,h] of oct(-.34,1.85,1.52,2.01,.33))rod([u,h,.665],[u,h,.715],.042,gold,6)
   for(const [u,h] of [[-.76,2.85],[.08,2.85],[-.76,.85],[.08,.85]])rod([u,h,.665],[u,h,.715],.042,STEEL,6)
   // Riveted safety-orange octagonal shoulder cupola + brass crown collar + overhead manifold neck
   panel([[-1.30,2.82],[-1.27,3.16],[-.64,3.66],[.22,3.66],[.62,3.28],[1.20,3.10],[1.27,2.80]],.55,.78,hot,.13)
   for(let i=0;i<5;i++){
     const ru=-.88+i*.32
     rod([ru,2.86,.56],[ru*.65-.12,3.58,.46],.032,brass,6)
   }
   for(const [h,r,H,c] of [[3.66,.52,.18,dark],[3.80,.46,.22,hot],[3.93,.56,.14,iron],[3.71,.55,.06,gold]])cyl(-.29,h,.07,r,H,c,10)
   // Two expressive analog pressure dial gauges with brass bezels, red danger arcs, needles & copper tubes
   for(const [u,h,r,s] of [[.79,2.48,.365,1],[1.08,1.98,.255,-1]]){
     rod([u,h,.08],[u,h,.47],r,dark,12)
     rod([u,h,.43],[u,h,.495],r*1.04,brass,12)
     disc(u,h,.498,r*.92,gold,12)
     disc(u,h,.503,r*.81,'#fff2cc',12)
     // Red-orange high-pressure zone arc on right quadrant of dial
     for(let k=0;k<3;k++){
       const a0=.25+k*.42,a1=a0+.38
       front([[u+r*.62*sin(a0),h+r*.62*cos(a0)],[u+r*.76*sin(a0),h+r*.76*cos(a0)],[u+r*.76*sin(a1),h+r*.76*cos(a1)],[u+r*.62*sin(a1),h+r*.62*cos(a1)]],.506,k===2?red:hot)
     }
     // 9 crisp radial tick marks
     for(let i=0;i<9;i++){
       const a=(i-4)*.52,ca=cos(a),sa=sin(a),r0=i%2?r*.60:r*.54,r1=r*.75
       rod([u+r0*sa,h+r0*ca,.508],[u+r1*sa,h+r1*ca,.508],r*.026,iron,4)
     }
     // Expressive tapered needle with crimson counterweight tail
     front([[u-.036,h+s*.034],[u+.036,h-s*.030],[u+s*r*.54,h+r*.48]],.514,dark)
     front([[u+.024,h-s*.022],[u-.024,h+s*.024],[u-s*r*.20,h-r*.18]],.514,red)
     disc(u,h,.520,r*.115,brass,8);disc(u,h,.524,r*.06,dark,6)
     // Subtle glass highlight wedge on dial
     gFront([[u-r*.48,h+r*.52],[u-r*.12,h+r*.66],[u+r*.32,h+r*.12],[u-r*.08,h-.06]],.528,'#ffffff')
     // Copper capillary tube into side wall
     tube([[u,h-r*.95,.28],[u-.12,h-r*1.12,.22],[.42,h-r*1.12,.22]],.026,brass,5)
   }
   // Curved friendly-face louver grille ("smile") in chamfered gold frame
   panel(oct(.75,1.62,.68,.36,.07),.44,.38,brass,.14)
   for(let i=0;i<3;i++){
     rect(.75,1.52+i*.092,.448,.42+.045*i,.056,dark)
     rect(.75,1.495+i*.092,.454,.41+.045*i,.014,gold)
   }
   // Chunky red 5-spoke shutoff handwheel valve with brass packing bonnet & finger grips
   cyl(.93,1.05,.18,.19,.18,cobalt,8)
   rod([.93,1.05,.14],[.93,1.05,.52],.15,brass,6)
   rod([.93,1.05,.50],[.93,1.05,.65],.105,iron,8)
   const wheel=aroundCircle(16,t=>[.93+.415*cos(t),1.05+.415*sin(t),.65])
   tube([...wheel,wheel[0]],.062,red,6)
   for(let i=0;i<5;i++){
     const ang=i*tau/5
     rod([.93,1.05,.65],[.93+.41*cos(ang),1.05+.41*sin(ang),.65],.042,red,6)
     gem(.93+.44*cos(ang),1.05+.44*sin(ang),.65,.046,'#ff5454')
   }
   disc(.93,1.05,.714,.102,red,8);disc(.93,1.05,.720,.056,gold,6)
   // Glowing curved turquoise overflow return glass pipe with brass flanges & cyan flow rings
   tube([[.76,.57,.56],[.76,.57,.85],[.86,.44,.93],[.86,.18,.93]],.072,'#62ffff',8)
   gRod([.76,.57,.56],[.76,.57,.85],.115,aqua,10)
   gRod([.76,.57,.85],[.86,.44,.93],.115,aqua,10)
   gRod([.86,.44,.93],[.86,.18,.93],.115,aqua,10)
   for(const [u,h,v] of [[.76,.57,.74],[.82,.49,.90],[.86,.34,.93]])gem(u,h,v,.032,'#e2ffff')
   cyl(.86,.16,.93,.19,.20,iron,10);cyl(.86,.27,.93,.175,.065,gold,10)
   rod([.76,.57,.53],[.76,.57,.62],.145,gold,8)
   // SPINE 1 cobalt square emblem & bolted rivets on lower base
   rect(-.34,.56,.622,.36,.34,COOL);rect(-.34,.56,.627,.265,.265,blue)
   for(const u of [-1.15,-.72,.12,.47])rod([u,.53,.61],[u,.53,.65],.052,STEEL,6)
 }

 // 2) OVERHEAD SPINE 1 / UTILIDOR GLOWING GANTRY TRUSS, TRANSLUCENT TURQUOISE
 //    GLASS COOLANT CONDUITS, BOLTED BRASS FLANGES, PRESSURE VALVES & AMBER TASK BARS (lidB)
 {
   const {rod,gRod,flange,gem,tube,box,front,face,gFace}=local(0,0,0,'lidB')
   // Reusable translucent turquoise glass sight-conduit segment with glowing flow rings,
   // 3D bubbles, optional directional arrow, and twin bolted iron/brass pipe flanges.
   const sightSpan=(A,B,r,arrowFace=null)=>{
     const vA=new T.Vector3(...A),vB=new T.Vector3(...B),d=vB.clone().sub(vA),len=d.length(),dir=d.clone().normalize()
     flange(A,[dir.x,dir.y,dir.z],r,8)
     flange(B,[dir.x,dir.y,dir.z],r,8)
     const inset=p=>[vA.x+dir.x*p,vA.y+dir.y*p,vA.z+dir.z*p]
     // Inner luminous teal-cyan core stream
     rod(inset(.06),inset(len-.06),r*.48,'#14c8cf',8)
     // 4 glowing aqua pressure flow rings spaced along the glass tube
     for(let i=1;i<=4;i++){
       const s=.18+(len-.36)*(i-.5)/4
       rod(inset(s-.024),inset(s+.024),r*.76,'#8affff',10)
     }
     // 12 3D faceted polygonal bubbles suspended in the coolant stream
     const U=new T.Vector3(0,Math.abs(dir.y)>.95?0:1,Math.abs(dir.y)>.95?1:0).cross(dir).normalize()
     const W=dir.clone().cross(U)
     for(let i=0;i<12;i++){
       const s=.20+(len-.40)*(i+.5)/12,ang=i*2.15,rad=r*(.38+.32*(i%3)/2)
       const p=inset(s)
       gem(p[0]+rad*(U.x*cos(ang)+W.x*sin(ang)),p[1]+rad*(U.y*cos(ang)+W.y*sin(ang)),p[2]+rad*(U.z*cos(ang)+W.z*sin(ang)),r*(.12+.07*(i%3)),i%2?'#e2ffff':'#66fff8')
     }
     // Optional glowing flow arrow floating inside the sight glass
     if(arrowFace==='S'){
       const m=inset(len*.5),vz=m[2]+r*.82
       front([[m[0]-.24,m[1]+.026],[m[0]+.04,m[1]+.026],[m[0]+.04,m[1]-.026],[m[0]-.24,m[1]-.026]],vz,milk)
       front([[m[0]+.02,m[1]+.095],[m[0]+.20,m[1]],[m[0]+.02,m[1]-.095]],vz,milk)
     }else if(arrowFace==='W'){
       const m=inset(len*.5),vx=m[0]-r*.82
       face([[vx,m[1]+.026,m[2]-.24],[vx,m[1]+.026,m[2]+.06],[vx,m[1]-.026,m[2]+.06],[vx,m[1]-.026,m[2]-.24]],milk)
       face([[vx,m[1]+.095,m[2]+.04],[vx,m[1],m[2]+.22],[vx,m[1]-.095,m[2]+.04]],milk)
     }
     // Outer translucent turquoise glass cylinder jacket (glassBuckets -> lidB)
     gRod(inset(.05),inset(len-.05),r*.98,aqua,10)
   }
   // Left-of-SPINE-1 Hero Conduit (aligned directly left of SPINE 1 sign, clear of text!)
   rod([-47.9,3.45,-27.92],[-45.72,3.45,-27.92],.23,blue,10)
   sightSpan([-45.72,3.45,-27.92],[-44.24,3.45,-27.92],.23,'S')
   // Stepped cobalt gantry beam & truss brackets framing SPINE 1 and UTILIDOR (cleanly above signs h>=3.60)
   box(-42.6,3.78,-28.18,10.6,.34,.32,blue)
   box(-42.6,3.59,-28.18,10.6,.05,.38,cobalt)
   for(const x of [-46.8,-44.2,-41.4,-38.6]){
     box(x,3.82,-28.18,.18,.42,.42,iron)
     box(x,3.62,-28.18,.22,.07,.44,brass)
   }
   // Foreground overhead coolant main (z = 25.64, h = 3.68) with translucent sight glass
   rod([-48,3.68,-25.64],[-45.9,3.68,-25.64],.24,blue,10)
   sightSpan([-45.9,3.68,-25.64],[-44.38,3.68,-25.64],.24,'S')
   rod([-44.38,3.68,-25.64],[-41.1,3.68,-25.64],.24,blue,10)
   sightSpan([-41.1,3.68,-25.64],[-39.5,3.68,-25.64],.24,'S')
   rod([-39.5,3.68,-25.64],[-38.0,3.68,-25.64],.24,blue,10)
   tube([[-38.0,3.68,-25.64],[-37.72,3.68,-25.94],[-37.72,3.68,-27.43]],.24,blue,9)
   // RIGHT-SIDE HERO COOLANT CONDUIT bursting out of Hero Pump cupola -> huge sight glass -> arrowed blue main!
   tube([[-37.62,3.34,-26.95],[-37.54,3.52,-26.62],[-37.50,3.60,-26.25]],.26,blue,10)
   sightSpan([-37.50,3.60,-26.25],[-37.50,3.60,-24.25],.26,'W')
   rod([-37.50,3.60,-24.25],[-37.50,3.60,-18.4],.26,blue,10)
   flange([-37.50,3.60,-21.7],[0,0,1],.26,8)
   flange([-37.50,3.60,-19.4],[0,0,1],.26,8)
   // Crisp white stenciled directional flow arrow on the cobalt pipe's west flank (z = 23.1)
   face([[-37.77,3.645,-23.52],[-37.77,3.645,-23.02],[-37.77,3.555,-23.02],[-37.77,3.555,-23.52]],milk)
   face([[-37.77,3.72,-23.04],[-37.77,3.60,-22.74],[-37.77,3.48,-23.04]],milk)
   // Branching safety-orange steam manifold radiating from Hero Pump crown across upper ceiling
   tube([[-37.95,3.92,-27.15],[-38.9,3.92,-27.15],[-39.6,3.92,-26.3],[-41.6,3.92,-26.3]],.15,hot,8)
   tube([[-37.95,3.92,-27.15],[-36.6,3.92,-27.15],[-35.4,3.88,-26.4],[-32.0,3.88,-26.4]],.15,hot,8)
   tube([[-37.95,3.92,-27.15],[-37.95,3.92,-25.0],[-36.9,3.84,-24.1]],.13,hot,8)
   for(const [px,py,pz,dx,dz] of [[-38.9,3.92,-27.15,1,0],[-36.6,3.92,-27.15,1,0],[-35.4,3.88,-26.4,1,0]])flange([px,py,pz],[dx,0,dz],.15,6)
   // Overhead tangerine steam, yellow air & cobalt utility lines with bolted collars + pressure valves
   for(const [z,h,r,c] of [[24.62,3.82,.125,hot],[24.26,3.78,.092,'#ed5230'],[24.01,3.65,.058,gold],[27.42,3.18,.062,gold],[30.36,3.45,.083,hot],[30.63,3.46,.055,gold],[35.5,3.53,.13,blue]]){
     const xEnd=z===27.42?-44.3:-37.65
     rod([-48,h,-z],[xEnd,h,-z],r,c,7)
     if(z!==27.42)rod([xEnd,h,-z],[xEnd,4,-z],r,c,7)
     for(let lx=-47;lx<xEnd-.4;lx+=2.6)rod([lx,h,-z],[lx+.11,h,-z],r*1.36,iron,6)
   }
   // Overhead mini pressure valves (brass stem + red wheel) hanging from pipes
   for(const [vx,vh,vz] of [[-44.6,3.18,-27.42],[-39.8,3.65,-24.01],[-36.1,3.37,-25.2],[-35.48,3.37,-22.4]]){
     rod([vx,vh,vz],[vx,vh-.22,vz],.028,brass,6)
     const vw=aroundCircle(10,t=>[vx+.13*cos(t),vh-.22,vz+.13*sin(t)])
     tube([...vw,vw[0]],.022,red,5)
     gem(vx,vh-.22,vz,.038,gold)
   }
   // Ceiling hanger girders & bolted saddle straps
   for(const gx of [-46.52,-43.68,-40.74,-39.33]){
     box(gx,3.965,-31.1,.12,.14,16.2,iron)
     for(const gz of [24.4,25.65,27.9,30.5,35.5])box(gx,3.76,-gz,.082,.52,.092,iron)
   }
   // Right-bay longitudinal orange, yellow & cobalt service pipes over the SweepVolt bay
   for(const [rx,rh,rr,rc] of [[-36.1,3.36,.115,hot],[-35.48,3.34,.072,gold],[-35.02,3.44,.095,'#be5238'],[-33.88,3.36,.105,hot],[-32.1,3.38,.12,blue]]){
     rod([rx,rh,-27.76],[rx,rh,-18.3],rr,rc,7)
     for(const rz of [20.3,23.6,26.68]){
       rod([rx,rh,-rz-.08],[rx,rh,-rz+.08],rr*1.34,iron,7)
       rod([rx,rh,-rz-.04],[rx,rh,-rz+.04],rr*1.40,brass,7)
     }
   }
   // Warm amber soffit task light bars (beveled dark housing, bright louvered amber bars & soft glow skirt)
   const lamps=[
     [-44.1,26.52,3.76,0],[-40.36,25.0,3.48,0],[-46.31,30.5,3.20,0],
     [-43.0,32.7,3.43,0],[-41.0,36.3,3.57,0],[-46.5,38.6,3.44,0],
     [-34.48,24.0,3.16,0],[-31.4,21.0,3.12,0],[-37.3,21.9,3.32,1],[-33.2,26.6,3.18,0]
   ]
   for(const [lx,lz,lh,cool] of lamps){
     box(lx,lh,-lz,1.24,.15,.50,iron)
     box(lx,lh-.06,-lz,1.28,.04,.54,cool?'#45608a':brass)
     box(lx,(lh+4)/2,-lz,.14,4-lh,.14,dark)
     const cBar=cool?'#e0ffff':'#ffdc7a',cCore=cool?'#ffffff':'#fff5cc'
     for(const s of [-1,1]){
       face([[lx-.54,lh-.082,-lz+s*.03],[lx+.54,lh-.082,-lz+s*.03],[lx+.54,lh-.082,-lz+s*.19],[lx-.54,lh-.082,-lz+s*.19]],[cBar,cCore,cBar,cCore])
     }
     // Subtle translucent light halo bar underneath each task fixture
     gFace([[lx-.58,lh-.105,-lz-.22],[lx+.58,lh-.105,-lz-.22],[lx+.58,lh-.105,-lz+.22],[lx-.58,lh-.105,-lz+.22]],cool?'#8cf8ff':'#ffbe55')
   }
   // Warm Crew Desk circular rotunda canopy: layered violet/rose fascia, radial glowing amber light ribs & central peach oculus!
   const ringAt=(r,t,y)=>[-33.5+r*cos(t),y,-34+r*.64*sin(t)]
   for(let i=0;i<30;i++){
     const a0=tau*i/30,b0=a0+tau/30
     face([ringAt(8.62,a0,3.21),ringAt(8.62,b0,3.21),ringAt(8.62,b0,3.34),ringAt(8.62,a0,3.34)],i%3?'#8b5598':'#ffd6f2')
     if(i%2)face([ringAt(8.25,a0,3.18),ringAt(8.25,b0,3.18),ringAt(7.65,b0,3.18),ringAt(7.65,a0,3.18)],['#ffb85c','#ffe6a4','#ffd278','#ffb85c'])
   }
   // 10 radial glowing warm amber soffit light strips pointing into the central oculus
   for(let i=0;i<10;i++){
     const a0=tau*i/10,da=.075
     face([ringAt(7.45,a0-da,3.17),ringAt(7.45,a0+da,3.17),ringAt(3.15,a0+da*1.3,3.15),ringAt(3.15,a0-da*1.3,3.15)],['#ff9838','#ff9838','#fff1b8','#fff1b8'])
   }
   for(let i=0;i<18;i++){
     const a0=tau*i/18,b0=a0+tau/18
     face([ringAt(2.85,a0,3.13),ringAt(2.85,b0,3.13),ringAt(1.75,b0,3.11),ringAt(1.75,a0,3.11)],['#ff943a','#ff943a','#fff2c4','#fff2c4'])
   }
 }
}

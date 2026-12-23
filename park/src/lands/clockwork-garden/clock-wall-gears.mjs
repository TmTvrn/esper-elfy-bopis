// Gears, escapements, pendulums and keys flush against the walls behind the marble run.
import {cos,sin} from '../../core/scene-context.mjs'
import {mixPoints} from '../../core/points.mjs'
export function buildWallGears(kit){
 const {aura,tri,lathe,line,rod,blade,gem,hoop,face,dial,orb,bloom,wheel,escWheel,archPanel,brassKey,shadowPatch,jewel,PI,BR,BR2,TEAL,CORAL,TAU,ink,gold,hot,ivory,wine,jade,polar,sample}=kit
 {
  // West wall: x = -35.395..-35.35 (marble tracks sit at x = -35.16 ± 0.154 -> back edge -35.314, >= 3.6 cm clearance).
  const wRibs=[43.1,44.6,46.1,47.6,49.1,50.6,51.75]
  for(const z of wRibs){
   rod([-35.374,1.02,z],[-35.374,4.28,z],.017,BR)
   gem([-35.368,1.06,z],.04,.07,.13,gold);gem([-35.368,4.24,z],.045,.08,.14,hot)
  }
  for(let i=0;i<wRibs.length-1;i++){
   const zMid=(wRibs[i]+wRibs[i+1])*.5,span=wRibs[i+1]-wRibs[i]-.22
   archPanel(face([-35.394,1.62,zMid]),span,.98,'#ffaa48')
   archPanel(face([-35.394,3.92,zMid]),span*.94,.58,'#ffbe5c')
   hoop(face([-35.376,3.56,zMid]),span*.5,.046,BR,14,0,PI)
   jewel([-35.368,3.56+span*.5,zMid],.044,hot)
   aura.halo(face([-35.356,1.68,zMid]),.62,'#ffae42',.14,12)
   aura.halo(face([-35.356,3.94,zMid]),.52,'#ffc964',.13,12)
  }
  // Master horizontal brass drive shaft & upper escapement rail (flush at x = -35.36)
  rod([-35.36,1.58,43.35],[-35.36,1.58,51.48],.024,gold)
  rod([-35.36,3.92,43.3],[-35.36,3.92,51.52],.018,BR)
  for(const z of [43.85,45.35,46.85,48.35,49.85,51.18]){
   escWheel(face([-35.358,3.92,z]),.21,12,.4*z,gold)
   gem([-35.352,1.58,z],.032,.07,.06,BR2)
  }
  // Interlocking background wall gears, escapements & mounted brass keys
  for(const [z,h,r,n,esc] of [
   [43.85,1.82,.39,14,false],[44.32,1.48,.21,10,true],
   [45.32,1.72,.44,16,false],[46.62,1.86,.46,16,false],[46.16,1.50,.23,10,true],
   [49.10,1.54,.30,12,false],[49.10,2.48,.25,10,true],
   [51.24,1.66,.27,12,false],[51.24,2.58,.33,14,false]
  ]){
   const wf=face([-35.355,h,z])
   if(esc)escWheel(wf,r,n,.5*z,gold)
   else wheel(wf,r,n,.45*z)
  }
  // Delicate recessed wall pendulum & escapement anchor behind Tick-Top's bell (Bay 1)
  {
   const pf=face([-35.356,1.94,45.88])
   hoop(pf,.15,.03,hot,10,.2,PI-.2)
   rod(pf(0,0),pf(.06,-.52),.013,gold)
   hoop((u,v)=>pf(.06+u,-.56+v,.006),.088,.082,hot,12)
   jewel(pf(.06,-.56,.014),.036,CORAL)
  }
  // Mounted wall wind-up keys on brass escutcheon rings
  for(const [z,h,s,ang] of [[43.75,3.16,.14,-.35],[46.30,2.02,.105,.42],[44.36,3.76,.095,.25],[48.38,3.78,.095,-.28]]){
   const kf=face([-35.356,h,z])
   hoop(kf,s*1.25,.028,BR2,12)
   brassKey(kf,s,ang)
  }
  // North wall: z = 51.72..51.68 (Track 3 runs at z = 51.5, back edge 51.654; Seed Clock blades reach 51.61).
  const nRibs=[-35.38,-34.0,-32.6,-31.28]
  for(const x of nRibs){
   rod([x,1.02,51.715],[x,4.28,51.715],.017,BR)
   gem([x,1.06,51.705],.13,.07,.04,gold);gem([x,4.24,51.705],.14,.08,.045,hot)
  }
  for(let i=0;i<nRibs.length-1;i++){
   const xMid=(nRibs[i]+nRibs[i+1])*.5,span=nRibs[i+1]-nRibs[i]-.2
   archPanel(dial([xMid,2.30,51.72]),span,2.35,'#ffae4c')
   hoop(dial([xMid,3.55,51.70]),span*.48,.044,BR,14,0,PI)
   aura.halo(dial([xMid,2.45,51.68]),.82,'#ffb448',.16,12)
  }
  // NW corner gear train linking Silica's trunnion stand into the North Seed Clock
  for(const [x,h,r,n,esc] of [[-34.72,2.24,.40,14,false],[-34.44,1.56,.25,10,true],[-34.56,2.94,.28,12,false]]){
   const nf=dial([x,h,51.685])
   if(esc)escWheel(nf,r,n,.6*x,gold)
   else wheel(nf,r,n,.5*x)
  }
  brassKey(dial([-31.82,1.62,51.68]),.115,.32)
  // East wall: flush backlit panels & drive rod behind Loopworks wheel train (clear of Station 4 & glass chute)
  for(const z of [43.0,45.0,47.0,49.0]){
   archPanel((u,v,d=0)=>[-26.312-d,3.25+v,z-u],1.66,1.82,'#ffa644')
  }
  rod([-26.33,3.25,42.5],[-26.33,3.25,49.2],.022,BR)
  for(const z of [42.05,44.0,46.0,48.0,50.0,51.7])rod([-26.31,2.2,z],[-26.31,4.28,z],.015,BR)
 }

 // Wheel train above the existing east wall run. Apertures alternate open and enamel.
 for(const [z,h,r,n] of [[43.4,3.3,.94,20],[45.1,3.3,.65,14],[46.15,3.95,.45,10],[46.1,2.65,.42,10],[47.2,3.8,.56,12],[48.4,3.1,.72,16]]){
  const f=(u,v,d=0)=>[-26.39-d,h+v,z-u]
  wheel(f,r,n,.32*z)
  hoop(f,r*.41,.034,jade,n)
 }
 // North clock: splayed blades stand behind the deep geared case.
 {
  const base=dial([-32.99,2.42,51.42]),f=(u,v,d=0)=>base(u*1.2,v*1.2,d)
  for(let i=0;i<24;i++){
   const a=i*TAU/24,r=i%2?1.44:1.69
   blade(f(...polar(a,.8),-.19),f(...polar(a+.08,r),-.095),.34,
      ['#e8341f','#1f9e52','#ff8a1e','#0f7d6a'][i%4],[0,0,-1])
  }
  wheel(base,1.315,24)
  const g=(u,v,d=0)=>f(u,v,.084+d)
  for(let i=0;i<36;i++){
   const a=i*TAU/36,b=a+TAU/36
   tri(g(0,0),g(...polar(a,1.006)),g(...polar(b,1.006)),i%2?'#148790':'#167888',1.25,.32+.28*(1-sin(a)),.74-.27*sin(b))
  }
  hoop(g,1.04,.09,'#ffc24a',36)
  hoop((u,v)=>g(u,v,.01),.626,.023,gold,24)
  hoop((u,v)=>g(u,v,.012),.34,.018,BR,18)
  for(let i=0;i<12;i++){
   const a=i*TAU/12,pt=(r,d)=>g(...polar(a,r),d)
   rod(pt(.16,.016),pt(.61,.016),.009,BR)
   blade(pt(.62,.028),pt(.986,.028),.115,gold,[0,0,-1])
   blade(pt(.64,.07),pt(.97,.07),.17,ivory,[0,0,-1])
   jewel(pt(.58,.028),.027,hot);jewel(pt(.34,.022),.019,ivory)
  }
  for(const [a,r] of [[.62,.86],[2.72,.64]]){
   rod(g(0,0,.09),g(...polar(a,r),.09),.043,gold)
   blade(g(...polar(a,-.14),.105),g(...polar(a,r),.105),.27,'#ffd23a',[0,0,-1])
   rod(g(...polar(a,.18),.118),g(...polar(a,r*.92),.118),.012,ivory)
  }
  hoop((u,v)=>g(u,v,.132),.154,.095,hot,14)
  jewel(g(0,0,.15),.106,'#ef164e');jewel(g(-.034,.046,.235),.026,ivory)
  // Waxing crescent pendulum, actually open between the cusps, with escapement crown & warm glow.
  escWheel(dial([-31.53,3.98,51.50]),.19,10,.2,hot)
  rod([-31.53,3.98,51.48],[-31.59,2.96,51.21],.027)
  for(let k=1;k<=5;k++)jewel(mixPoints([-31.53,3.98,51.48],[-31.59,2.96,51.21],k/6),.036,k%2?hot:gold)
  const cres=(i,r)=>[-31.59+.26*cos(i*PI/14),2.98-r*sin(i*PI/14),51.21]
  for(let i=0;i<14;i++){
   if(i<13)tri(cres(i,.26),cres(i+1,.26),cres(i+1,.065),hot,.65,.63,1.4)
   if(i>0)tri(cres(i,.26),cres(i+1,.065),cres(i,.065),hot,.65,1.4,1.22)
  }
  line(sample(14,t=>[-31.59+.255*cos(t*PI),2.98-.068*sin(t*PI),51.19]),.012,ivory,4)
  jewel([-31.56,3.42,51.34],.083,TEAL)
  aura.halo(dial([-31.59,2.96,51.40]),.3,'#ffd070',.14,16)
 }
 for(const [x,z,k] of [[-34.95,43.15,1],[-34.95,49.55,1.12],[-34.1,51.25,.9]]){
  lathe([x,0,z],[[0,.3,wine],[.42,.4,wine],[.47,.43,gold],[.5,.34,'#2a1530']],8)
  for(let i=0;i<13;i++){
   const a=i*2.4,d=(i%3===0?.18:.5)*k,top=(i%3===0?1.75:1.05+.1*(i%4))*k
   blade([x,.46,z],[x+d*cos(a)*.7,top,z+d*sin(a)],.15*k,i%5===4?'#c2378f':['#2fb95c','#7ddc4a','#14845f'][i%3],[cos(a),.25,sin(a)])
  }
 }
 // Silica tips in the arched trunnion stand at the corner.
 {
  const f=face([-35.08,2.41,50.601])
  const tilt=(u,v,d=0)=>f(.86*u+.51*v,.86*v-.51*u,d)
  hoop(f,.487,.084,hot,16,0,PI)
  // Arch crest finial & geared trunnion pivot rings
  blade(f(0,.48,.02),f(0,.70,.02),.072,hot,[1,0,0])
  for(const s of [-1,1]){
   blade(f(.06*s,.49,.01),f(.18*s,.62,.01),.042,gold,[1,0,0])
   rod(f(.45*s,-1.384),f(.45*s,0),.048)
   rod(f(.46*s,0),f(.064*s,0),.024)
   hoop((u,v)=>f(.45*s+u,v,.032),.098,.024,gold,10)
   jewel(f(.443*s,0,.03),.072,hot)
   shadowPatch([-35.08,1.036,50.601+.45*s],.14,.14,'#291532')
  }
  lathe(null,[[-.47,0],[-.46,.218,hot],[-.36,.218,gold],[-.32,.175,hot],[-.22,.166,'#76fff2'],[0,.044,'#94ffe1'],[.22,.177,'#8ef6e5'],[.33,.17,'#f9c66a'],[.37,.216,hot],[.465,.208,gold],[.47,0,hot]],10,tilt)
  // Flowing golden sand stream inside waist & bright cut-glass glints
  rod(tilt(0,.30,.04),tilt(0,-.30,.04),.016,hot)
  rod(tilt(0,.22,.055),tilt(0,-.20,.055),.007,ivory)
  for(const s of [-1,1]){
   rod(tilt(.134*s,.3,.124),tilt(0,0,.048),.012,ivory)
   rod(tilt(.134*s,-.3,.124),tilt(0,0,.048),.012,ivory)
   const [x,h,z]=tilt(s*.184,.38,.025)
   rod([x,h,z],[x,h-.26,z],.009)
   gem([x,h-.28,z],.04,.086,.04,s<0?CORAL:TEAL)
  }
  aura.halo(tilt,.44,'#7cfce8',.22,12)
  const head=tilt(0,.646)
  gem(head,.204,.192,.21,'#6df1d9')
  for(const s of [-1,1]){
   jewel(tilt(.087*s,.638,.153),.046,ink);jewel(tilt(.083*s,.647,.19),.017,ivory)
  }
  lathe(null,[[.766,.19],[.83,.146,gold],[.86,.056,hot]],8,tilt)
  bloom(f(0,-.944),.282);orb(f(0,-.647,.05),.122,'#416fff')
 }
 // The one-note launch. Strong fluting draws the eye into the screw lift.
}

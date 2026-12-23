// The jewelled pedestal drum of the Calyx Orbit demo with five royal wands, and the lilac counter mascot.
import * as T from 'three'
import {ctx,cos,sin} from '../../core/scene-context.mjs'

const PI=Math.PI
export function buildWandDrum(kit){
 const {tau,cream,shine,gold,bronze,plum,berry,deepPlum,rose,cyan,opal,paints,tri,quad,rod,base,drop,star,front,hoop,planet,L,floor}=kit
 // Center Calyx Orbit pedestal carousel drum & 5 bespoke royal wands.
 // The existing Calyx dish, reversible stylus, six-petal demo & Calyx Orbit nameplate stay completely free.
 for(const y of [.206,.856,1.125])base(37,y,31.7,y>.98?.482:y>.7?.612:.508,y>.98?.482:y>.7?.612:.508,.026,bronze,gold)
 // Royal jeweled carousel drum: 12 sculpted vertical gold ribs & inlaid gold diamond starbursts around the pedestal,
 // cleanly framing the front Calyx Orbit nameplate window (z ~ 31.39, y ~ 0.48..0.60, x ~ 36.75..37.25).
 for(let k=0;k<12;k++){
  const a=k*tau/12,am=(k+.5)*tau/12,R=.312
  const rx=37+R*cos(a),rz=31.7+R*sin(a)
  const frontSign=rz<31.48&&Math.abs(rx-37)<.26
  if(!frontSign)rod([rx,.23,rz],[rx,.85,rz],.011,gold)
  else{
   rod([rx,.23,rz],[rx,.455,rz],.01,gold)
   rod([rx,.625,rz],[rx,.85,rz],.01,gold)
  }
  const mx=37+(R+.006)*cos(am),mz=31.7+(R+.006)*sin(am)
  const midSign=mz<31.48&&Math.abs(mx-37)<.25
  const dp=(u,v,w=0)=>[mx-u*sin(am)+w*cos(am),(midSign?.735:.54)+v,mz+u*cos(am)+w*sin(am)]
  star(dp,midSign?.054:.088,4,gold)
  if(!midSign)star(dp,.038,4,shine)
 }
 // Alternating faceted jewel studs around the dais step perimeter (R = 0.918, flush with marquee bulbs).
 for(let k=0;k<12;k++){
  const a=k*tau/12+PI/12
  drop(37+.918*cos(a),.088,31.7+.918*sin(a),.024,.034,k%2?[rose,shine,opal[3],cream,rose,gold]:[cyan,shine,opal[0],cream,cyan,gold])
 }
 // Beveled gold-and-berry wand holder collar + 5 individually designed royal wands.
 base(37.07,1.14,32.075,.272,.082,.112,berry,gold)
 for(let k=-2;k<=2;k++)drop(37.07+k*.088,1.195,31.992,.022,.034,[gold,cream,opal[(k+3)%6],shine,gold,bronze],.012)
 for(let j=-2;j<=2;j++){
  const X=37.07+.252*j,Y=1.825+.076*(2-Math.abs(j))+.108*(j%2),Z=32.073
  const stick=t=>[37.07+.099*j+.153*j*t,1.23+(Y-1.23)*t,Z]
  rod(stick(0),stick(1),.025,gold)
  // candy-spiral ribbon wrap along each wand shaft
  for(let n=0;n<7;n++){
   const a=stick(n/7),b=stick((n+.52)/7)
   quad([a[0]-.031,a[1],Z-.025],[a[0]+.03,a[1]+.038,Z-.025],[b[0]+.027,b[1]+.032,Z-.026],[b[0]-.027,b[1],Z-.026],paints[4+j],shine,paints[4+j],cream)
  }
  // sculpted gold calyx leaf hilt cup at the base of each wand finial
  const h0=stick(.88)
  for(const s of [-1,1])tri(h0,[h0[0]+s*.065,h0[1]+.068,Z-.01],[h0[0]+s*.02,h0[1]+.092,Z+.01],bronze,gold,cream)
  if(j===-2){
   // Aqua crystal spire wand with crescent guard
   drop(X,Y+.04,Z,.058,.145,[cyan,shine,opal[0],opal[1],cream,cyan])
   hoop(front(X,Y-.01,Z),.095,.055,.018,-.3,12)
  }else if(j===-1){
   // Glowing ringed Saturn-planet wand
   planet(X,Y,Z,.112,'#e47bff')
  }else if(j===0){
   // Grand layered 5-point royal gold star wand with faceted opal core
   star(front(X,Y+.02,Z),.188,5,gold)
   star(front(X,Y+.02,Z-.016),.092,5,cream)
   drop(X,Y+.02,Z-.024,.044,.052)
  }else if(j===1){
   // Sculpted blooming pink-and-opal lotus crystal flower wand
   for(let n=-2;n<=2;n++){
    tri([X,Y-.097,Z],[X+.084*n-.048,Y+.135-.044*Math.abs(n),Z],[X+.084*n+.048,Y+.136-.044*Math.abs(n),Z],cream,opal[n+2],rose)
   }
   drop(X,Y+.02,Z-.022,.042,.068,[rose,shine,opal[3],cream,opal[4],rose])
  }else{
   // Winged rose-quartz diamond prism wand
   for(const s of [-1,1])tri([X,Y-.02,Z],[X+s*.135,Y+.075,Z-.01],[X+s*.095,Y-.055,Z+.01],gold,cream,opal[3])
   drop(X,Y+.02,Z,.062,.128,[rose,shine,opal[3],cream,opal[2],rose])
  }
 }

 // Cute lilac counter mascot perched on a stepped velvet stand.
 // Upgraded with multi-faceted crystal fan crest, sculpted pointed ears, gold tunic trim & cupped hands.
 {
  const x=33.98,z=28.92
  const local=(a,y,d=0)=>[x+.59*a+.807*d,y,z+.807*a-.59*d]
  base(x,1.611,z,.295,.23,.026,deepPlum,bronze)
  base(x,1.637,z,.268,.208,.024,plum,gold)
  const blob=(a,y,d,w,h,r,col,roll=0)=>{
   const [X,Y,Z]=local(a,y,d)
   const q=new T.Quaternion().setFromEuler(new T.Euler(0,.939,roll,'YXZ'))
   ctx.put('round',X,floor+Y,Z,w,h,r,col,q,0,0,true)
  }
  blob(0,1.842,0,.224,.29,.162,'#713068')
  // Gold V-collar tunic trim
  for(const s of [-1,1])rod(local(s*.15,1.98,.115),local(0,1.88,.168),.015,gold)
  // 11-vane multi-faceted iridescent crystal crest flaring behind her head
  for(let k=-5;k<=5;k++){
   const a=k*.363,r=.568+.054*cos(k*2.24)
   const vane=(b,l,d)=>local(sin(b)*l,2.219+cos(b)*l,d)
   const root=vane(a,.155,-.121),mid=vane(a,r*.56,-.092),tip=vane(a,r,-.098)
   const R=vane(a+.206,r*.78,-.144),L=vane(a-.206,r*.78,-.144)
   tri(root,L,mid,'#7866c9',opal[(k+6)%6],shine)
   tri(mid,L,tip,opal[(k+7)%6],opal[(k+6)%6],shine)
   tri(root,mid,R,'#584992',opal[(k+8)%6],'#c2b9ff')
   tri(mid,tip,R,shine,'#d6f8ff',opal[(k+7)%6])
  }
  // Sculpted pointed fairy/alien ears framing her cheeks
  for(const s of [-1,1]){
   tri(local(s*.26,2.20,.02),local(s*.49,2.27,-.04),local(s*.27,2.10,.02),'#b7b0f8','#d8d2ff','#9b90e8')
   tri(local(s*.28,2.19,.035),local(s*.43,2.245,-.01),local(s*.28,2.13,.035),'#e8a8d8','#ffc8e8','#b98be0')
  }
  blob(0,2.209,0,.34,.263,.233,'#c1bcff')
  blob(0,2.123,.047,.265,.187,.197,'#dddcff')
  for(const s of [-1,1]){
   blob(s*.152,2.207,.193,.104,.072,.038,'#51204d',s*.23)
   blob(s*.141,2.205,.226,.044,.055,.018,'#e68550',s*.23)
   blob(s*.135,2.214,.244,.024,.039,.011,plum,s*.23)
   blob(s*.147,2.242,.254,.013,.019,.008,shine)
   blob(s*.124,2.192,.252,.007,.009,.006,cream)
   blob(s*.158,1.799,.075,.075,.163,.081,gold,-s*.28)
   blob(s*.213,1.916,.111,.053,.153,.064,'#adaefa',s*.333)
   blob(s*.216,1.98,.116,.062,.024,.068,gold,s*.333)
   blob(s*.207,2.025,.118,.108,.058,.085,'#c3caff',s*.46)
   blob(s*.201,2.099,.181,.044,.02,.02,'#ffa3cb')
  }
  drop(...local(0,2.382,.202),.046,.078)
  tri(local(-.056,2.109,.249),local(.056,2.107,.249),local(.006,2.072,.248),plum,plum,berry)
  star((a,b,d)=>local(a,1.886+b,.164+d),.086,4,gold)
 }
}

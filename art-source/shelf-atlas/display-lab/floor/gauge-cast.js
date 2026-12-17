// Gaugewright, Gallery 9. A walking boiler with a pressure gauge for a
// mouth. The single cog is steering into a turn, so it reads from the front.
import {v,up,front,right,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI}=Math
const bronze=0x663022,copper=0xbd4722,flame=0xff9753,brass=0xc26d24,gold=0xffc750
const black=0x1a1322,iron=0x31293b,steel=0x796b71,silver=0xd1bcc0,umber=0x452131
const red=0xe62e15,maroon=0x8a1921,peach=0xff8b55,cream=0xffe6af
const axle=v(.726,0,.688).normalize()

export function gaugeCast(){
  const {loft,vertex,sweep,prism,finish}=sculpt()
  // Directional highlights on the spun metal follow the local section.
  function shine(q,N,c){
    const h=.62*N.y-.545*N.x+.56*N.z
    const glow=Math.max(0,h)**15+.63*Math.max(0,.35*N.y+.71*N.x+.61*N.z)**28
    return vertex(q,c,.68+.38*N.y-.19*N.x+.23*N.z+glow*.82,glow*.32)
  }
  function lathe(p,d,profile,n=10,axis=front,place=p=>p){
    const u=(Math.abs(d.dot(axis))>.99?right:axis).clone()
    u.addScaledVector(d,-u.dot(d)).normalize()
    const w=d.clone().cross(u)
    loft(profile.map(([h,r,c],i)=>{
      const center=p.clone().addScaledVector(d,h)
      if(!r)return [vertex(center,c)]
      const a=profile[i-1],b=profile[i+1]
      return ring(n,angle=>{
        const dir=u.clone().multiplyScalar(cos(angle)).addScaledVector(w,sin(angle))
        const N=dir.clone().multiplyScalar(b[0]-a[0]).addScaledVector(d,a[1]-b[1]).normalize()
        return shine(place(center.clone().addScaledVector(dir,r)),N,c)
      })
    }))
  }
  function shaft(a,b,r,c,n=6){
    const d=b.clone().sub(a).normalize()
    const u=(Math.abs(d.z)>.95?up:front).clone()
    u.addScaledVector(d,-u.dot(d)).normalize()
    const w=d.clone().cross(u)
    const end=p=>ring(n,angle=>{
      const dir=u.clone().multiplyScalar(cos(angle)).addScaledVector(w,sin(angle))
      return shine(p.clone().addScaledVector(dir,r),dir,c)
    })
    prism(end(a),end(b))
  }
  function rivet(p,d,r=7,c=gold){
    lathe(p,d,[[-8,0,bronze],[-3,r,bronze],[6,r*.8,c],[8,0,cream]],4)
  }

  // Riveted lower copper bowl, dark iron seam, flared top casting.
  const pot=v(0,517,-9)
  lathe(pot,up,[[-254,0,black],[-241,97,umber],[-211,148,bronze],[-157,200,copper],
    [-79,244,flame],[-69,247,bronze],[-65,255,black],[-57,257,gold],[-43,257,brass],
    [-38,253,bronze],[37,253,brass],[45,250,bronze],[51,251,gold],[116,227,brass],
    [174,185,gold],[213,139,brass],[227,0,brass]],18)
  for(const s of [-1,1]){
    for(const j of [1,2]){
      const d=v(j===1?.27*s:.59*s,-.81,j===1?.52:.27).normalize()
      rivet(pot.clone().addScaledVector(d,253),d,12)
    }
    for(const i of [3,5,7,9]){
      const angle=s*i*PI/11
      const d=v(sin(angle),0,cos(angle))
      rivet(pot.clone().addScaledVector(d,253).addScaledVector(up,-50),d,10)
    }
  }

  // Chimney with a hollow rim, tilted collar and punched vent holes.
  const stack=v(-.092,.996,-.025).normalize(),neck=v(0,705,-32)
  lathe(neck,stack,[[0,0,iron],[6,115,bronze],[31,115,brass],[39,107,gold],
    [46,81,black],[86,68,steel],[89,76,bronze],[104,75,gold],[111,66,black],
    [149,60,iron],[156,61,bronze],[217,72,copper],[221,85,bronze],[241,85,gold],
    [247,78,gold],[246,61,brass],[236,58,umber],[176,52,black],[174,0,black]],10)
  for(let i=0;i<8;i++){
    const a=i*2*PI/8,d=v(sin(a),.092*sin(a)+.025*cos(a),cos(a)).normalize()
    const p=neck.clone().addScaledVector(stack,187).addScaledVector(d,65)
    shaft(p.clone().addScaledVector(d,-6),p.clone().addScaledVector(d,5),13,black,6)
  }

  // The inset porcelain dial sits above a brass sill. Wedge-shaped
  // divisions give way to solid vermilion at the dangerous end.
  const dial=v(0,489,253)
  lathe(dial,front,[[-93,0,bronze],[-86,158,bronze],[-14,158,brass],[1,149,gold],
    [5,137,gold],[3,128,umber],[5,122,black],[9,119,cream],[9,0,cream]],20,right,q=>{if(q.y<489)q.y=489+.44*(q.y-489);return q})
  function mark(theta,start,end,a,b,c,t=11){
    const at=(r,delta,z)=>dial.clone().add(v(r*sin(theta+delta),r*cos(theta+delta),z))
    const row=(z,col)=>[vertex(at(start,-a,z),col),vertex(at(start,a,z),col),
      vertex(at(end,b,z),col),vertex(at(end,-b,z),col)]
    prism(row(7,c),row(t,c))
  }
  for(let i=-5;i<=5;i++){
    const major=i%2===0
    mark(i*.338,major?85:97,117,major?.043:.027,major?.03:.02,black)
  }
  for(let i=0;i<3;i++)mark(1.043+i*.216,79,118,.109,.109,red,12)
  // Needle and pivot.
  const angle=1.015
  mark(angle,8,106,.95,.021,black,19)
  shaft(v(-30,466,269),v(15,498,269),8,iron)
  lathe(v(0,489,264),front,[[0,0,black],[0,21,black],[12,20,iron],[16,14,steel],[16,0,iron]],9)
  shaft(v(-142,445,250),v(142,445,250),22,brass,6)
  for(const s of [-1,1]){
    // Bolt heads under the brow, seated in deep dark sockets.
    lathe(v(s*79,651,175),front,[[-49,0,umber],[-41,49,brass],[7,49,gold],[14,43,bronze],[18,41,black],
      [21,34,iron],[34,33,steel],[39,25,silver],[40,0,steel]],6)
    rivet(v(s*98,446,267),front,10)
    rivet(v(s*38,446,267),front,10)
    for(const k of [1,2,3]){
      const a=s*k*.53
      rivet(dial.clone().add(v(144*sin(a),144*cos(a),2)),front,9)
    }
  }

  // Three open, red, four-spoke stopcocks. Valve axes differ from the
  // arm axes, keeping the holes visible even beside the small carded toys.
  function valve(p,axis,r){
    const d=axis.normalize(),u=right.clone().addScaledVector(d,-d.x).normalize(),w=d.clone().cross(u)
    const spoke=a=>u.clone().multiplyScalar(cos(a)).addScaledVector(w,sin(a))
    const rim=(radius,depth,c)=>ring(9,a=>{
      const dir=spoke(a)
      return vertex(p.clone().addScaledVector(dir,r*radius).addScaledVector(d,r*depth),c,1+.25*dir.y-.2*dir.x)
    })
    loft([rim(1,-.13,maroon),rim(1,.078,red),rim(.93,.15,peach),rim(.73,.15,red),rim(.73,-.13,maroon)],true)
    for(const a of [.36,.36+PI/2])shaft(p.clone().addScaledVector(spoke(a),-r*.91),p.clone().addScaledVector(spoke(a),r*.91),r*.109,red,4)
    lathe(p,d,[[-34,0,bronze],[-28,22,bronze],[9,22,gold],[17,17,brass],[18,0,gold]],6)
  }
  const stem=v(-.295,.92,.275).normalize(),tap=v(-134,690,89)
  lathe(tap,stem,[[-42,0,iron],[-29,36,iron],[26,29,steel],[27,31,brass],[63,28,gold],[66,18,bronze],[114,16,copper],[115,0,bronze]],9)
  valve(tap.clone().addScaledVector(stem,117),stem,55)

  for(const s of [-1,1]){
    // Rounded iron sleeves, brass ferrules and articulated hose elbows.
    const path=[[172,591,0,0,iron],[194,591,0,76,iron],[241,592,0,67,steel],
      [247,593,0,71,bronze],[261,596,0,69,gold],[266,597,0,45,bronze],[301,594,7,44,copper],
      [318,587,17,50,brass],[331,579,29,49,gold],[335,573,37,38,black],[353,551,65,40,iron],
      [362,522,89,39,steel],[363,516,93,44,bronze],[364,501,104,44,gold],[364,495,108,35,black],
      [365,463,137,36,iron],[362,452,152,43,brass],[359,445,166,44,gold],[356,441,174,26,bronze],
      [354,438,191,19,copper],[353,437,200,0,bronze]]
    sweep(path.map(([x,y,z,r,c])=>[v(s*x,y,z),r,c]),7,up,shine)
    valve(v(s*351,433,211),v(.26*s,-.084,1),79)
    // Recirculation pipes link the dome to the bowl and vent stack.
    const pipe=[[161,417,134,0],[172,409,146,13],[187,407,161,17],[204,412,172,17],
      [211,429,174,17],[211,502,174,17],[207,524,170,17],[197,538,160,17],[175,545,142,0]]
    sweep(pipe.map(([x,y,z,r])=>[v(s*x,y,z),r,copper]),6,right,shine)
    shaft(v(s*211,450,174),v(s*211,466,174),22,brass)
    sweep([[s*137,644,-112,0],[s*157,676,-118,21],[s*157,721,-118,22],
      [s*151,742,-112,22],[s*132,757,-98,21],[s*84,757,-73,22],[s*41,757,-48,0]]
      .map(([x,y,z,r])=>[v(x,y,z),r,copper]),6,front,shine)
  }

  // A second pressure relief on the back. The recessed dark slots and
  // crown of flanges leave the pressure vessel readable from the rear.
  const back=v(0,0,-1)
  lathe(v(0,559,-251),back,[[-42,0,bronze],[-41,127,bronze],[12,127,brass],[21,118,gold],
    [21,101,bronze],[19,91,black],[19,0,black]],12)
  for(const h of [-67,-34,0,34,67]){
    const w=Math.sqrt(105**2-h**2)
    shaft(v(-w,559+h,-275),v(w,559+h,-275),8,brass,5)
  }
  for(const s of [-1,1]){
    for(const j of [0,1,2]){
      const a=s*(1.452+.165*j),d=v(sin(a),0,cos(a))
      const p=pot.clone().addScaledVector(d,247)
      shaft(p.clone().addScaledVector(up,-27),p.clone().addScaledVector(up,26),16,black,6)
    }
  }

  // One thick steering cog, supported on both sides by the fork.
  const hub=v(0,143,-13),forward=axle.clone().cross(up)
  const gear=(w,inner,outer,c)=>ring(40,(a,i)=>{
    const dir=up.clone().multiplyScalar(cos(a)).addScaledVector(forward,sin(a))
    const radius=i%4===0||i%4===3?outer:inner
    return vertex(hub.clone().addScaledVector(axle,w).addScaledVector(dir,radius),c,.79+.29*dir.y-.22*dir.x+(i%4===1?.64:i%4===2?-.39:0))
  })
  loft([gear(-44,119,148,bronze),gear(44,119,148,gold),gear(51,93,93,brass),
    gear(-44,93,93,bronze)],true)
  lathe(hub,axle,[[-48,0,iron],[-47,48,iron],[-39,74,black],[-36,99,steel],
    [36,99,steel],[39,74,black],[47,48,iron],[48,0,iron]],10,up)
  for(const s of [-1,1]){
    const d=axle.clone().multiplyScalar(s)
    const at=h=>hub.clone().addScaledVector(d,h)
    shaft(at(55),at(85).addScaledVector(up,178),33,iron,6)
    for(const h of [69,113])rivet(at(84+h*.17).addScaledVector(up,h),d,9)
    lathe(at(48),d,[[-10,0,black],[-10,48,iron],[29,48,steel],[32,33,bronze],[52,32,gold],[58,0,brass]],8,up)
  }
  return finish(.842,1,.551)
}

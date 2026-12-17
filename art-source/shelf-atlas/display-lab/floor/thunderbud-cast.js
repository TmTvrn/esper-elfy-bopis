// Thunderbud, Gallery 741. A thunderhead inside a turned-up cape.
// Branches of the lightning carry all seven balls of hail.
import {v,ring,sculpt,front} from './cast-loft.js'

const {cos,sin,PI,abs,max}=Math
const cloud=0xab98d9,mist=0xcbbfe7,storm=0x8074a3,shade=0x5a487e
const ink=0x24193f,flash=0xfff9ff,glow=0xdf8bff,arc=0xad4aff
const bronze=0x894629,copper=0xda905a,sheen=0xffca90,soot=0x302d39
const folds=0x544f5e,boot=0x53474b,blue=0x344887,cord=0x5771b2

export function thunderbudCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const light=({x,y,z})=>.74-.27*x+.39*y+.19*z
  const shine=n=>max(0,-.5*n.x+.58*n.y+.645*n.z)**18
  const metal=(p,n,c)=>vertex(p,c,light(n),.27*shine(n))
  function puff(x,y,z,w,h,d,c=cloud,m=7,n=3){
    loft([[vertex(v(x,y-h,z),c,.44)],
      ...Array.from({length:n},(_,i)=>ring(m,a=>{
        const b=PI*((i+1)/(n+1)-.5)
        const q=v(sin(a)*cos(b),sin(b),cos(a)*cos(b))
        const rim=c===cloud||c===storm||c===mist
        const edge=rim?max(0,-q.y+.12*q.z)**6:0
        return vertex(v(x+w*q.x,y+h*q.y,z+d*q.z),edge>.26?0xdca1ff:c,
          light(q)+.73*edge,.08*shine(q))
      })),[vertex(v(x,y+h,z),c,1.28)]])
  }

  // Anvil cap curling off to the left, with a hot violet underside.
  loft([[vertex(v(0,224,0),shade)],...[
    [244,0,0,184,156,shade],[365,0,-14,302,228,cloud],
    [492,-6,-4,294,234,cloud],[612,-9,-6,239,184,mist],
    [680,-54,-18,177,154,cloud],[748,-114,-21,120,126,storm],
    [798,-148,-26,121,111,glow],[845,-161,-46,188,131,storm],
    [907,-168,-65,164,121,cloud],[957,-98,-76,118,92,mist]
  ].map(([y,x,z,w,d,c],i)=>ring(13,(a,j)=>{
    const s=sin(a),t=cos(a),r=1+.067*sin(i*2+j*7)
    return vertex(v(x+r*w*s,y+(i>5?24*s:0),z+r*d*t),c,.89-.26*s+.12*t+.06*sin(6*j+i))
  })),[vertex(v(-26,1000,-92),mist)]])
  for(const row of [
    [-251,856,-47,108,67,85],[-231,882,-112,94,63,84,mist],[-154,906,34,105,62,75],
    [-21,962,-69,75,38,67,mist],[-212,741,-33,73,82,115,cloud],
    [-103,718,72,88,86,83,cloud],[26,630,-78,167,96,119],
    [156,603,16,131,107,114],[158,397,167,67,52,62,storm],[-177,403,159,65,68,61,storm],[-169,598,36,113,97,106],
    [-208,565,-112,94,106,73],[-33,621,-139,129,116,93,storm],
    [214,460,11,114,104,125],[-195,461,81,135,128,117],
    [142,522,-121,127,114,87],[-27,302,109,135,58,118,cloud],
    [126,317,70,121,69,119],[-132,315,70,124,63,115],
    [48,208,0,149,75,170,storm],[-75,207,12,134,68,155]
  ])puff(...row)
  puff(0,501,164,226,155,124,cloud,16,6)
  puff(0,389,180,128,63,105,cloud,10,3)

  // The mouth folds around the muzzle. The arc follows the saw teeth
  // from one corner to the other, just forward of its purple halo.
  const snout=(x,y)=>293-.00148*x*x-.00152*(y-493)**2
  const jaw=[[-132,399],[-96,449],[-71,435],[-39,468],[-14,450],
    [14,477],[43,447],[68,461],[94,433],[119,445],[132,402]]
  loft(jaw.map(([x,y],i)=>{
    if(!i||i===jaw.length-1)return [vertex(v(x,y,snout(x,y)+8),glow)]
    return [[-22,-26,shade],[27,-25,shade],[26,4,ink],[14,8,ink],
      [6,10,arc],[2,11,flash],[-2,11,flash],[-11,9,arc],[-17,6,shade]].map(
      ([h,t,c])=>vertex(v(x,y+h,snout(x,y+h)+t),c))
  }))

  // Ringed copper belt with a rolled edge.
  loft([[214,191,165,bronze],[220,220,204,copper],[227,222,206,bronze],
    [258,235,215,copper],[265,236,217,sheen],[267,202,187,bronze]].map(
    ([y,w,d,c])=>ring(20,a=>vertex(v(w*sin(a),y,d*cos(a)),c,
      .86-.18*sin(a)+.32*cos(3*a),.16*max(0,cos(3*a+1))**10))),true)

  // The hood lifts behind the crown. Three scallops flare away from
  // the back while the front gathers under a little copper toggle.
  loft(ring(32,a=>{
    const s=sin(a),t=cos(a),e=(1-t)/2,r=1+.05*e*cos(9*a),f=1-.9*max(0,t)**8
    const y=355-116*e+20*f*cos(9*a),h=96*f+346*e
    return [[.77,.97,soot],[.87,1,folds],[.94,.87,soot],[1.03,.48,folds],
      [1.06,.12,folds],[1.08,.04,0x9f886c],[1.08,0,soot],[.8,.13,0x292635]]
      .map(([k,l,c])=>{
        const d=k*r+.03*sin(5*a+l*2)
        return vertex(v(s*344*d,y+l*h,t*(287+27*e)*d),c,.85+.14*t-.19*s+.23*cos(9*a))
      })
  }),true)
  sweep([[v(-75,356,289),0,bronze],[v(-68,356,292),14,copper],
    [v(-39,356,303),13,copper],[v(4,356,308),12,bronze],
    [v(53,356,301),14,copper],[v(71,356,293),13,copper],[v(78,356,290),0,bronze]],8,front,metal)
  loft(ring(10,a=>ring(5,t=>{
    const d=26+11*cos(t)
    return vertex(v(13*sin(t),356+d*sin(a),307+d*cos(a)),cos(a)>.1?cord:blue,.87+.21*sin(a))
  })),true)
  for(const s of [-1,1]){
    puff(44*s,240,205,13,13,12,copper,6,2)
    puff(175*s,472,169,95,92,94,cloud,8,4)
    puff(111*s,601,126,91,82,106,mist)
    puff(40*s,633,175,79,73,88)
    puff(21*s,505,273,28,24,31,cloud,7,2)
    puff(18*s,498,301,6,7,5,shade,5,1)
    // Two inset lightning bolts, each under a heavy overhanging brow.
    const eye=(x,y,z)=>{
      const u=s*(73+x)
      return v(u,550+y+.29*x,snout(u,550+y+.29*x)+z)
    }
    loft([[vertex(eye(0,0,-44),shade)],...[
      [62,38,1,shade],[50,29,6,ink],[35,21,8,0x342245]
    ].map(([w,h,d,c])=>ring(10,a=>vertex(eye(s*cos(a)*w,sin(a)*h,d),c,.93-.26*sin(a)))),
    [vertex(eye(0,0,10),0x493760)]])
    loft([[vertex(eye(-9*s,-26,12),flash)],...[
      [-17,-4,3],[-2,3,10],[3,-3,10],[17,3,4]
    ].map(([h,x,r])=>ring(5,a=>vertex(eye(s*(x+r*sin(a)),h,11+5*cos(a)),flash))),
    [vertex(eye(8*s,26,10),flash)]])
    sweep([[v(s*6,547,276),0,shade],[v(s*25,568,271),24,cloud,19],
      [v(s*71,600,251),46,mist,33],[v(s*115,617,222),47,mist,36],
      [v(s*160,601,192),36,cloud],[v(s*199,561,153),0,shade]],9)

    // Winding arms end in a stack of knuckles and an opposed thumb.
    const high=s>0?25:0
    sweep([[v(s*219,417,32),0,storm],[v(s*263,459,59),49,cloud],
      [v(s*309,512,110),36,storm],[v(s*333,584,149),33,cloud],
      [v(s*347,637+high,162),43,cloud],[v(s*337,683+high,174),52,cloud],
      [v(s*304,714+high,204),0,mist]],8)
    for(let i=0;i<3;i++)puff(s*(310+10*i),693+high-23*i,207+7*i,
      36-3*i,24,30,i?cloud:mist,7,2)
    puff(s*299,644+high,175,24,31,25,storm,7,2)

    // Double-seamed copper toe, tailored boot and three violet wraps.
    const leg=(h,z=0)=>v(s*(181-.31*h),h,z)
    sweep([[leg(28),0,soot],...[[42,24,soot],[86,31,blue],[93,39,cord],[105,31,blue],
      [115,41,cord],[127,33,blue],[139,38,cord],[147,22,soot],[202,19,boot]]
      .map(([y,r,c])=>[leg(y),r,c]),[leg(231),0,soot]],8)
    loft([[vertex(v(s*174,0,31),soot)],...[
      [0,61,89,30,soot],[12,65,92,32,boot],[18,63,91,32,soot],
      [41,62,84,31,copper],[57,52,76,29,bronze],[75,43,54,8,boot],[94,35,38,-4,boot]
    ].map(([h,w,d,t,c],i)=>ring(10,a=>{
      const x=sin(a),z=cos(a),toe=z>.46&&i<5&&i>1
      return metal(v(s*(173-h*.12)+w*x+s*d*z*.16,h,t+d*z),v(x,h*.009,z).normalize(),
        toe?c:i===4&&z>.1?soot:i===0||i===2?soot:boot)
    })),[vertex(leg(104),soot)]])
  }

  // A tiny branching armature doubles as the lightning. Small facets
  // on the lower rim of every stone reflect the purple light below it.
  const ice=[[6,831,62],[108,897,91],[183,824,109],[215,937,75],
    [296,790,137],[338,882,113],[102,724,138]]
  const stroke=(pts,r=3)=>sweep(pts.map(([x,y,z],i)=>
    [v(x,y,z),i&&i<pts.length-1?r:0,i%2?flash:glow]),4)
  const link=(a,b,t)=>stroke([a.map((p,i)=>p*.93+b[i]*.07),a.map((p,i)=>p*.65+b[i]*.35+(i===2?t:0)),
    a.map((p,i)=>p*.35+b[i]*.65-(i===1?t:0)),b.map((p,i)=>p*.94+a[i]*.06)],4)
  for(const [a,b] of [[0,1],[1,3],[1,2],[2,4],[4,5],[2,6]])link(ice[a],ice[b],8)
  link([332,689,182],ice[4],9)
  stroke([[-133,833,35],[-146,787,94],[-163,760,103],[-146,749,110],
    [-161,726,147],[-134,713,156],[-123,690,163],[-97,669,159],[-99,628,122]],3)
  const fork=path=>loft(path.map(([x,y,z],i)=>i&&i<path.length-1?
    ring(5,a=>vertex(v(x+5*cos(a),y,z+4*sin(a)),i%2?flash:glow)):
    [vertex(v(x,y,z),glow)]))
  fork([[-169,830,-83],[-118,772,-162],[-64,727,-189],[-78,719,-194],
    [-25,685,-222],[-35,676,-222],[22,660,-201],[34,617,-165]])
  fork([[-54,709,-208],[-104,702,-200],[-126,679,-197],[-118,650,-147]])
  for(const [x,y,z] of ice){
    loft([[vertex(v(x,y-54,z),glow)],
      ...[[-39,38,0xc697fa],[-16,51,0x7369a6],[21,48,0xb1b6de],[42,31,0xebeaff]]
        .map(([h,r,c],i)=>ring(8,(a,j)=>{
          const u=sin(a+.22*i),t=cos(a+.22*i)
          const sparkle=(j===7&&i===2)||(j===3&&i===1)||(j===1&&i===3)
          return vertex(v(x+u*r,y+h,z+t*r),sparkle?flash:c,
            sparkle?1:1.46-.83*abs(t)+.25*cos(5*a+i))
        })),[vertex(v(x,y+53,z),flash)]])
  }
  return finish(.78955,1,.67472)
}

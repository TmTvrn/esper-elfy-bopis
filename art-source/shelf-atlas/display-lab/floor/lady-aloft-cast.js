// Lady Aloft, Gallery 655. A bob above a ruffled raincoat and a pair of
// high-stepping pumps. The pink wisp carries the head above the collar.
import {v,ring,sculpt,front,right,up} from './cast-loft.js'

const {sin,cos,max,sqrt}=Math
const ice=0x9fb8d4,slate=0x667599,indigo=0x3d395f,white=0xfffafa
const pearl=0xe3dfec,grey=0xb9b6d0,plum=0x461431,rose=0xf997d2
const iris=0xa070f1,lash=0x291930,pink=0xefacff,pale=0xffebff
const ochre=0xb76e0b,gold=0xfeb708,lemon=0xffda21,rim=0xffed95

export function ladyAloftCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const light=n=>.74-.19*n.x+.31*n.y+.21*n.z
  const shine=n=>max(0,-.47*n.x+.48*n.y+.74*n.z)**23
  const vinyl=(p,n,c)=>vertex(p,c,light(n),.46*shine(n))

  // Sculpt in the tilted head's coordinates. The painted features
  // follow the same changing radius as the cheeks and jaw.
  const head=(x,y,z)=>v(x,y,z).applyAxisAngle(up,.154).applyAxisAngle(front,.41).add(v(-66,900,34))
  const rings=[[-79,0,0,17],[-69,36,40,12],[-49,58,57,7],[-23,72,68,3],
    [9,77,73,0],[41,72,69,-1],[67,54,48,-4],[82,0,0,0]]
  loft(rings.map(([y,w,d,z])=>w?ring(16,a=>{
    const x=w*sin(a),t=cos(a)
    return vertex(head(x,y,z+d*t),y>38?slate:ice,.81-.21*sin(a)+.19*t+.003*y)
  }):[vertex(head(0,y,z),slate)]))
  const face=(x,y,d)=>{
    const i=rings.findIndex(r=>r[0]>y),a=rings[i-1],b=rings[i]
    const f=j=>a[j]+(b[j]-a[j])*(y-a[0])/(b[0]-a[0])
    return head(x,y,d+f(3)+f(2)*sqrt(max(.001,1-(x/f(1))**2)))
  }
  for(const s of [-1,1]){
    const eye=(x,y,d)=>face(x+s*31,9+.172*s*x+.84*y,d)
    loft([[vertex(eye(0,0,-24),slate)],
      ...[[27,19,2,slate],[24,15,4,indigo],[22,13,6,pearl]].map(([w,h,d,c])=>ring(12,t=>{
        const y=sin(t)
        return vertex(eye(w*cos(t),y*h,d),c,.92-.23*y)
      })),[vertex(eye(0,1,9),white)]])
    loft([[vertex(eye(0,1,1),indigo)],
      ...[[12,8,indigo],[10,9,iris],[6,10,iris],[5,11,lash]].map(([r,d,c],i)=>ring(8,t=>
        vertex(eye(r*cos(t)-2,r*sin(t)+1,d),c,i===1||i===2?1-.32*sin(t):1))),
      [vertex(eye(-2,1,12),lash)]])
    loft([[vertex(eye(-5,4,8),iris)],ring(5,t=>vertex(eye(-5+3*cos(t),4+3*sin(t),12),white)),
      [vertex(eye(-5,4,13),white)]])
    sweep([[eye(12*s,9,3),0,indigo],[eye(18*s,9,4),3,lash],
      [eye(25*s,7,3),2,lash],[eye(30*s,12,1),0,lash]],4)
    sweep([[eye(-19*s,15,0),0,slate],[eye(-8*s,22,3),3,indigo],
      [eye(8*s,24,3),3,indigo],[eye(21*s,17,0),0,slate]],5)
    for(let j=0;j<3;j++){
      const x=s*(15+5*j),y=-15-2*j
      loft([[vertex(eye(x,y,-7),slate)],ring(5,a=>vertex(eye(x+2*cos(a),y+2*sin(a),2),slate)),
        [vertex(eye(x,y,3),grey)]])
    }
  }

  // A small upturned nose, open smile, one bright row of teeth and
  // a warm crescent of the tongue visible just above the lip.
  loft([[vertex(face(0,-14,-9),slate)],ring(6,t=>vertex(face(8*cos(t),-7+9*sin(t),1),ice)),
    [vertex(face(1,-9,9),ice,1.29)]])
  loft(Array.from({length:11},(_,i)=>{
    const k=(i-5)/5,x=35*k,y=-32+10*k*k,f=sqrt(1-k*k)
    if(!f)return [vertex(face(x,y,5),plum)]
    return [[-20,-17,slate],[19,-14,slate],[16,4,plum],[11,7,lash],
      [8,8,white],[3,8,white],[2,7,plum],[-10,7,plum],[-15,9,rose],[-19,6,plum]]
      .map(([h,d,c])=>vertex(face(x,y+h*f,d),c))
  }))

  // Hollow bell of hair. The outside ribs meet the darker lining at
  // the cut edge. A few shorter pointed locks frame the eyes.
  const hair=(a,x,y,d)=>head(x*sin(a),y-3*cos(a),d*cos(a)-6)
  loft([[vertex(head(0,67,-7),grey)],...[
    [114,44,-53,98,grey],[142,47,-57,116,pearl],
    [119,60,-2,98,white],[90,73,51,77,pearl],[47,88,88,42,white]
  ].map(([w,h,y,d,c],i)=>ring(28,(a,j)=>{
    const open=max(0,Math.min(1,6*(cos(a)-.56)))
    const u=y+(h-y)*open,b=1+.04*sin(2.5*j)-.12*open
    return vertex(hair(a,w*b,u+(i<2?5*sin(7*j):0),d*b),c,.86+.15*cos(6*j+1)+.16*cos(11*j)-.18*sin(a))
  })),[vertex(head(-14,98,-11),white)]])
  for(const [x,y,w] of [[-61,29,17],[-32,31,17],[1,43,20],[31,29,21],[59,36,15]]){
    sweep([[head(x*.6-24,85,9),0,pearl],[head(x*.68-15,77,41),13,white,w],
      [head(x-5,62,64-.003*x*x),11,pearl,w],[head(x+11,y,89-.004*x*x),0,grey]],6,front)
  }
  for(const s of [-1,1]){
    for(const [a,x,z] of [[.812,148,108],[1.054,143,110],[1.312,151,117]]){
      const p=(y,k,d)=>hair(s*a,x*k,y,z*k+d)
      sweep([[p(80,.44,0),0,grey],[p(55,.68,8),12,white,18],
        [p(-10,.89,6),11,pearl,19],[p(-46,1,7),10,white,17],
        [p(-60,1.03,9),0,grey]],6)
    }
  }
  sweep([[v(45,743,-9),0,pink],[v(44,773,-3),7,pale],[v(38,797,7),6,pink],
    [v(7,809,19),5,pale],[v(-21,817,24),5,pink],[v(-39,841,18),6,pale],
    [v(-41,864,27),0,pink]],7)

  // Tapered bodice and deeply fluted peplum share one cut. The
  // front seam splits the lowest four pleats to show the trousers.
  const jacket=[
    [-54,492,118,76,ochre],[-54,504,128,90,lemon],[-54,524,105,75,lemon],
    [-51,587,55,48,gold],[-49,596,55,48,ochre],[-45,608,58,49,gold],
    [-34,642,76,67,gold],[-23,668,84,72,lemon],[-11,687,92,67,gold],
    [-2,706,94,51,gold],[17,724,60,43,lemon],[27,732,34,31,ochre]
  ]
  loft([[vertex(v(-54,528,-15),ochre)],...jacket.map(([x,y,w,d,c],i)=>
    ring(24,(a,j)=>{
      const p=i<3,s=sin(a),t=cos(a),split=p&&j===0,b=p?1+.18*cos(a*11):1
      const n=v(s,p?.63:.15,t).normalize()
      const h=y+(p?-8*s+5*sin(7*a):.027*s*y-16*s)
      const z=t*d*b-17+(i===7?5*(1-cos(5*a)):0)
      return vertex(v(x+w*b*s,h+(split?559+i*5-y:0),split?17+i*3:z),j===0?ochre:c,
        light(n)+.12*sin(j*2.2),.52*shine(n))
    })),[vertex(v(22,745,-16),gold)]])
  loft([
    [735,37,ochre],[767,70,gold],[772,76,rim],[758,79,lemon],[715,54,gold]
  ].map(([y,r,c])=>ring(24,a=>{
    const k=r*(1+.18*cos(a*10))
    return vertex(v(32+k*sin(a),y-22*cos(a)+10*sin(5*a),-14+.85*k*cos(a)),c,
      .92+.18*cos(a*8)-.14*sin(a))
  })).reverse(),true)
  sweep([[v(28,712,-13),0,iris],[v(36,750,-10),34,pink],
    [v(43,775,-6),29,pale],[v(44,779,-4),0,white]],10,front)

  // Two different arm gestures. A fan of splayed fingers almost
  // touches the fringe. The other glove rests on the peplum.
  sweep([[v(-36,708,-9),0,ochre],[v(-67,723,-7),36,gold],
    [v(-99,716,-2),27,gold],[v(-112,712,-1),31,lemon],[v(-119,709,1),26,gold],
    [v(-151,707,6),27,lemon],[v(-171,708,9),28,gold],[v(-184,709,12),26,gold],[v(-202,715,14),0,ochre]],9,front,vinyl)
  sweep([[v(-169,690,7),0,ochre],[v(-187,711,13),27,gold],
    [v(-195,727,16),30,gold],[v(-201,737,21),26,lemon],[v(-205,751,22),25,gold],
    [v(-215,787,27),27,rim],[v(-218,791,28),0,ochre]],9,front,vinyl)
  sweep([[v(25,697,-16),0,ochre],[v(65,688,-19),37,lemon],
    [v(107,664,-26),24,gold],[v(120,655,-27),28,lemon],[v(132,649,-29),24,gold],
    [v(160,629,-35),26,gold],[v(177,617,-39),26,gold],[v(196,614,-41),0,ochre]],9,front,vinyl)
  sweep([[v(192,622,-40),0,ochre],[v(171,610,-31),26,gold],[v(159,602,-23),24,gold],[v(148,595,-16),27,gold],
    [v(135,587,-9),23,lemon],[v(97,559,19),29,gold],[v(90,554,23),0,ochre]],9,front,vinyl)
  sweep([[v(-218,770,25),0,slate],[v(-217,789,27),16,ice],
    [v(-222,831,71),14,ice],[v(-219,847,92),17,pearl],[v(-211,856,105),0,grey]],7)
  sweep([[v(109,567,7),0,slate],[v(96,559,18),15,ice],
    [v(64,546,39),14,ice],[v(57,549,53),18,pearl],[v(43,553,65),0,grey]],7)
  for(const s of [-1,1]){
    const glove=(x,y,z)=>s<0?v(-216+x,842+y,94+z+.45*x):v(55-x,552+y*.82,53+z)
    sweep([[glove(-13,-9,0),0,grey],[glove(2,6,0),13,grey,17],
      [glove(22,22,3),13,s<0?grey:pearl,18],[glove(35,26,4),0,white]],8)
    for(let i=0;i<4;i++){
      const a=i*8
      sweep([[glove(11,26-a,4),0,grey],[glove(22,32-a,5),5,grey],
        [glove(47-i,52-a*1.36,8),5,pearl],[glove((i===1?79:71)-4*i,59-a*1.67,10),0,pearl]],5)
    }
    sweep([[glove(8,13,0),0,grey],[glove(26,15,14),6,pearl],
      [glove(42,16,12),5,pearl],[glove(46,8,10),0,white]],5)
  }

  // Glossy gathered sleeves, cuffs and a pair of pressed seams.
  for(const s of [-1,1]){
    const shoulder=(h,w,d)=>v(s*71+w,698-s*13+h,-12+d)
    loft([[vertex(shoulder(-30,0,0),ochre)],...[
      [-19,33,gold],[-9,38,ochre],[-2,43,lemon],[12,46,gold],[29,35,lemon],[38,24,gold]
    ].map(([y,r,c])=>ring(9,a=>{
      const n=v(sin(a),y/37,cos(a)).normalize()
      return vinyl(shoulder(y+4*sin(4*a),r*sin(a),r*cos(a)),n,c)
    })),[vertex(shoulder(46,0,0),lemon)]])
    const a=s*.63
    sweep([[v(-56+27*s,581,1),0,ochre],...jacket.slice(3,10).map(([x,y,w,d],i)=>
      [v(x+w*sin(a)*.984,y,-17+d*cos(a)+(i===4?9:0)),1.85,0xd38b10]),
      [v(14+24*s,718,-4),0,gold]],4)
  }

  // Turned cuffs and a narrow pale band at each wrist.
  sweep([[v(-206,760,22),0,ochre],[v(-210,776,23),27,gold],
    [v(-216,794,26),32,lemon],[v(-217,798,27),33,rim],[v(-218,803,28),0,ochre]],9,front,vinyl)
  sweep([[v(-221,822,58),0,grey],[v(-220,829,68),17,grey],
    [v(-218,837,79),19,white],[v(-218,841,88),0,grey]],8)
  sweep([[v(84,555,28),0,grey],[v(76,550,33),17,pearl],
    [v(67,549,40),19,white],[v(61,549,44),0,grey]],8)

  // White trousers with a gold side stripe, one straight leg behind
  // the bent knee. The cuff is cut square to the shin in each pose.
  const stripe=k=>(p,n,c,i,j)=>vinyl(p,n,j===k||j===(k+1)%14?lemon:c)
  sweep([[v(-66,539,-28),0,grey],[v(-86,492,-39),53,pearl],
    [v(-98,419,-46),52,grey],[v(-70,326,-28),39,pearl],[v(-53,288,-35),30,grey],
    [v(-26,236,-46),36,white],[v(-12,174,-42),32,pearl],
    [v(-11,168,-41),31,grey],[v(-10,166,-40),0,grey]],14,v(-1,0,0),stripe(13))
  sweep([[v(-36,541,-8),0,grey],[v(-22,482,4),69,white],
    [v(-39,431,34),62,pearl],[v(-79,357,83),44,pearl],
    [v(-88,319,104),38,pearl],[v(-87,302,109),33,pearl],[v(-84,286,111),20,grey],[v(-84,279,110),0,grey]],14,right,stripe(1))
  sweep([[v(-106,307,123),0,grey],[v(-81,312,100),31,grey],
    [v(-43,325,56),31,pearl],[v(8,351,1),36,white],
    [v(54,369,-42),35,pearl],[v(60,371,-49),34,grey],[v(65,371,-51),0,grey]],14,v(1,-1,0),stripe(12))

  // Leather slingbacks bridge the open instep of each pump.
  const toe=(x,y,z)=>v(x-20,y,z-8)
  const kick=(x,y,z)=>v(x,y,z).applyAxisAngle(up,.5).applyAxisAngle(front,1.08).add(v(197,360,-73))
  for(const at of [toe,kick]){
    const ankle=at(24,72,-35)
    const shin=at===toe?v(-14,196,-42):v(30,359,-25)
    sweep([[at(25,38,-21),0,slate],...[
      [0,21,ice],[.29,18,ice],[.31,22,gold],[.39,22,lemon],[.4,17,ice],[.93,21,ice]
    ].map(([u,r,c])=>[ankle.clone().lerp(shin,u),r,c]),[shin,0,slate]],8)
    loft([[vertex(at(0,0,3),ochre)],...[
      [0,0,20,18,3,ochre],[4,7,25,22,3,gold],[8,19,29,26,1,lemon],
      [15,28,22,22,-7,rim],[19,37,20,18,-14,ice],[21,57,22,22,-26,ice],
      [25,63,25,26,-35,ice],[30,72,27,24,-39,gold],[34,86,20,17,-42,lemon]
    ].map(([x,y,w,d,t,c])=>ring(9,a=>vinyl(at(x+w*sin(a),y,t+d*cos(a)),v(sin(a),.21,cos(a)),c))),
    [vertex(at(36,91,-42),gold)]])
    sweep([[at(19,13,-7),0,ochre],[at(28,19,-5),10,lemon],
      [at(39,34,-11),8,gold],[at(46,55,-24),8,gold],
      [at(49,76,-34),11,lemon],[at(37,84,-40),0,gold]],7,front,vinyl)
  }
  sweep([[toe(17,81,-32),0,lemon],[toe(41,78,-39),15,gold],
    [toe(48,55,-39),6,gold],[toe(55,29,-39),3,gold],[toe(55,21,-39),0,ochre]],6)
  sweep([[kick(16,79,-37),0,lemon],[kick(38,77,-38),15,lemon],
    [v(144,431,-131),6,gold],[v(173,447,-139),3,gold],[v(179,452,-142),0,ochre]],6)
  return finish(.46791,1,.33558)
}

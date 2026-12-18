// Comethorn, Gallery 263. Seven stars, six fingertips. At the lamp's
// viewing angle the crook in the hat echoes the hand at the hip.
import {v,ring,up,sculpt} from './cast-loft.js'

const {sin,cos,PI}=Math
const ink=0x0d0a1f,midnight=0x191533,indigo=0x262052,blue=0x373071
const silver=0xc6b3ba,pearl=0xffedda,smoke=0x8d8192
const gold=0xffd812,sun=0xfff74c,amber=0xf19600

export function comethornCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,628-y,z).applyAxisAngle(up,.538)
  const face=v(sin(.538),0,cos(.538))
  function thread(path,n=4){
    sweep(path.map(([x,y,z,r,c=indigo,w=r])=>[q(x,y,z),r,c,w]),n,face)
  }
  function star(x,y,z,r,a){
    loft([[vertex(q(x,y,z-r*.49),amber)],ring(10,(u,i)=>{
      const w=r*(i%2?.54:1)
      return vertex(q(x+w*cos(u+a),y-w*sin(u+a),z),i%2?gold:sun)
    }),[vertex(q(x,y,z+r*.48),sun)]])
  }
  function cross(x,y,z,w,h,c,slope){
    const d=z<0?-1:1
    loft([[vertex(q(x,y,z-27*d),smoke)],ring(8,(u,i)=>{
      const k=i%2?.43:1
      return vertex(q(x+d*w*k*cos(u),y-h*k*sin(u),z+h*k*slope*sin(u)),c)
    }),[vertex(q(x,y,z+13*d),c)]])
  }

  // The wide brim and head tilt together, leaving a dark little
  // crescent of shadow above the lamps in the eyes.
  function oval(x,y,z,w,d,c,h,n=10){
    return ring(n,a=>vertex(q(x+w*sin(a),y-h*sin(a),z+d*cos(a)),c,.78-.29*sin(a)+.19*cos(a)))
  }
  loft([[vertex(q(280,407,0),ink)],oval(283,385,0,66,68,midnight,20),
    oval(277,353,1,108,101,midnight,33),oval(272,291,0,115,105,ink,35),
    oval(266,260,-2,93,79,ink,28),[vertex(q(264,232,0),midnight)]])
  for(const s of [-1,1]){
    const x=s<0?249:337,y=s<0?325:296,z=s<0?103:89
    const w=s<0?39:30,d=s<0?.19:-.59
    const eye=(a,b,h)=>q(x+a*w,y+31*b-11*a,z+h+d*w*a)
    const outline=[[-1,-.49],[-1,0],[-.66,.8],[.02,1],[.73,.8],[1,.16],[1,-.48]]
    loft([[vertex(eye(0,0,-21),amber)],outline.map(([a,b])=>vertex(eye(a,b,0),gold)),
      [vertex(eye(0,.3,11),sun)]])
    const dx=s<0?.33:-.22
    loft([[vertex(eye(dx,-.18,-13),ink)],[[dx-.25,-.52],[dx-.22,-.13],[dx,.18],
      [dx+.21,-.17],[dx+.23,-.52]].map(([a,b])=>vertex(eye(a,b,12),ink)),
    [vertex(eye(dx,-.15,14),ink)]])
  }
  thread([[293,352,77,0,pearl],[308,358,99,4.2,silver],
    [326,349,95,4,silver],[338,336,64,0,pearl]],3)
  thread([[220,390,57,0,smoke],[214,380,75,6,silver],[220,369,85,7,silver],
    [233,366,93,7,silver],[244,374,92,5,silver],[233,380,91,0,pearl]],3)
  thread([[367,305,44,0,smoke],[370,316,55,4,silver],[363,331,66,5,silver],
    [352,329,75,4,pearl],[356,318,71,0,silver]],3)

  loft([[vertex(q(248,281,0),ink)],oval(245,291,-4,193,154,ink,58,12),
    oval(244,276,-4,198,158,indigo,59,12),oval(240,249,-3,162,142,indigo,53,12),
    oval(235,243,-5,157,138,silver,49,12),oval(232,234,-4,143,128,silver,45,12),
    oval(229,231,-4,137,122,indigo,40,12),
    oval(202,142,-7,74,77,blue,23,12),oval(156,45,-8,36,39,indigo,8,12),
    [vertex(q(127,17,-8),midnight)]])
  thread([[197,89,-6,0],[166,54,-5,38,blue],[144,34,-6,30,indigo],
    [128,32,-5,28,silver],[109,31,-4,24,silver],[94,34,-4,22,indigo],
    [63,56,3,19],[38,87,11,16,midnight],[34,120,19,14],[46,141,29,12,midnight],
    [77,145,39,9],[96,131,46,0]],6)
  star(90,135,48,46,PI*.46)
  cross(248,165,92,44,50,silver,-.45)
  cross(248,165,105,27,33,gold,-.45)
  cross(199,177,-101,41,46,silver,.47)
  cross(199,177,-113,24,31,gold,.47)
  for(const s of [-1,1])thread([[247+12*s,246-5*s,117,0,silver],
    [245+57*s,222-17*s,115,10,silver],[245+63*s,201-19*s,101,10,silver],
    [245+46*s,189-14*s,95,8,pearl],[245+34*s,199-10*s,106,7,silver],
    [245+43*s,212-12*s,107,0,smoke]],3)

  thread([[171,116,38,0,silver],[169,90,55,8,silver],[178,69,49,8,silver],
    [195,76,42,7,silver],[194,91,48,6,silver],[181,85,49,0,pearl]],3)

  // Short fluttering tabard and pinging little white collar.
  loft([[vertex(q(307,569,0),ink)],ring(12,(a,i)=>
    vertex(q(303+102*sin(a),i%2?628:557,100*cos(a)),i%2?silver:smoke)),
  ring(12,(a,i)=>vertex(q(303+103*sin(a),i%2?611:549,101*cos(a)),i%2?indigo:midnight)),
  oval(305,536,0,91,91,blue,1,12),oval(300,452,0,61,62,indigo,5,12),
  oval(291,410,0,53,49,indigo,10,12),[vertex(q(285,377,0),ink)]])
  loft([[vertex(q(293,444,0),ink)],ring(14,(a,i)=>
    vertex(q(292+84*sin(a),409+(i%2?39:7)-12*sin(a),81*cos(a)),i%2?pearl:smoke)),
  oval(288,395,0,51,47,silver,10,14),[vertex(q(285,381,0),silver)]])
  cross(308,514,89,28,43,silver,-.35)
  cross(308,514,102,17,29,gold,-.35)
  for(const s of [-1,1])thread([[306+s*9,456,50,0,silver],
    [306+s*23,484,67,8,silver],[306+s*52,495,65,9,silver],
    [306+s*65,517,57,9,silver],[306+s*51,529,76,8,silver],
    [306+s*44,517,78,0,pearl]],3)

  // Gesture first, then a separate star at each fingertip.
  thread([[309,441,-2,0],[352,425,1,22],[434,340,8,18],[475,246,21,34],
    [504,198,29,45],[507,172,33,35],[497,141,31,0]],6)
  thread([[482,225,11,0],[497,172,33,19],[536,86,44,17],[554,46,51,15],[565,27,58,0]],5)
  thread([[497,199,21,0],[523,160,43,21],[559,144,54,20],[591,147,62,0]],5)
  thread([[488,207,9,0],[527,199,41,25],[565,190,53,22],[603,197,70,0]],5)
  thread([[443,326,22,0,smoke],[454,288,42,8,silver],[470,257,51,9,silver],
    [487,260,57,7,silver],[481,276,59,6,silver],[470,277,55,0,pearl]],3)
  star(555,45,58,37,.125)
  star(580,145,65,25,.18)
  star(597,197,72,25,.21)
  thread([[269,420,-8,0],[221,422,0,16],[128,452,9,14],[118,468,16,16],
    [158,510,35,34],[176,524,49,38],[202,533,62,0]],5)
  thread([[127,445,12,0,pearl],[120,463,26,6,silver],[142,483,58,8,silver],
    [151,500,67,7,pearl],[135,504,60,5,silver],[130,490,46,0,silver]],3)
  for(let i=0;i<3;i++){
    const x=225-i*12,y=492+i*39,z=108-i*14
    thread([[151,509+11*i,15,0],[168,500+20*i,61-i*13,19],
      [193-7*i,y-9,95-i*13,18],[x+7,y+2,z,0]],5)
    star(x,y,z,20,.1+i*.26)
  }
  return finish(1,.94775,.64864)
}

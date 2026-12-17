// Quakebelly • Gallery 300. The laugh is a live fault. Follow the orange
// seam into the belly and out to four small grasping arms behind the fists.
import {v,ring} from './cast-loft.js'
import {mineral} from './mineral-cast.js'

const {PI,sin,cos,sqrt,abs}=Math
const iron=0x482238,red=0x894338,rust=0x713333,rose=0xd88563,clay=0xab5d49
const brass=0xcc8548,gold=0xf9bb59,bronze=0x834631
const ink=0x280e1c,molten=0xff5c0b,heat=0xffda44,butter=0xffefb0

export function quakebellyCast(){
  const {stone,facet,trail,vertex,loft,finish}=mineral()

  // The convex front and the seams share the same surface calculation.
  // The rougher back is a succession of staggered basalt plates.
  const face=(x,y,d)=>v(x,y,d+278*sqrt(Math.max(.018,1-(x/315)**2-((y-395)/307)**2)))
  const rows=[[0,-286,iron],[.38,-261,red],[.61,-229,iron],[.84,-167,red],
    [.95,-104,rust],[1,0,iron],[.957,78,rust],[.866,139,clay],[.73,190,red],
    [.55,232,rose],[.36,259,clay],[.17,274,red],[0,278,rust]]
  loft(rows.map(([r,z,c],i)=>r?ring(20,(a,j)=>{
    const t=a+sin(i*2.1)*.08
    const k=i>=5?r:r*(1+.048*sin(3.8*j+i*.61))
    const x=315*k*cos(t),y=395+307*k*sin(t)
    const shade=.84+.36*sin(t)*k-.26*cos(t)*k+.26*sin(j*2.83+i*4.22)
    return vertex(v(x,y,z),c,shade)
  }):[vertex(v(0,395,z),c)]))

  // Bend a relief around a line on the body. In section the two sides
  // have a shared undercut and a lip with its own highlight.
  function carve(points,profile){
    loft(points.map(([x,y,w],i)=>{
      if(!w)return [vertex(face(x,y,2),ink)]
      const [a,b]=points[i-1],[u,t]=points[i+1],length=Math.hypot(u-a,t-b)
      return profile.map(([q,d,c])=>vertex(face(x+q*w*(b-t)/length,y+q*w*(u-a)/length,d),c))
    }))
  }
  const lava=[[0,-26,rust],[1,1,red],[.52,6,molten],[-.07,8,heat],[-.5,6,molten],[-1,1,rust]]
  const grin=x=>365+55*(x/150)**2
  const grinWidth=x=>29*(1-(x/163)**2)
  carve(Array.from({length:17},(_,i)=>{
    const x=(i-8)*20
    return [x,grin(x),i===0||i===16?0:grinWidth(x)]
  }),[[0,-35,iron],[1.33,2,clay],[1.03,13,rose],[.83,10,iron],[.64,7,ink],
    [-.53,9,ink],[-.88,11,rust],[-1.08,12,molten],[-1.21,13,heat],[-1.59,2,red]])
  // The broad front teeth shrink to little chips at the corners.
  for(let i=-5;i<=5;i++){
    const x=22*i,w=11-abs(i)*.42,h=21-abs(i)*1.9,y=grin(x)+grinWidth(x)*.77
    const z=face(x,y,4).z
    stone(5,[[x,y-h,z,0,0,0xd48447],[x,y-h+3,z+6,w-1,10,0xf8b66b,.52,1.7*i],
      [x,y+1,z+4,w,11,butter,.5,1.4*i],[x,y+7,z-4,0,0,bronze]])
  }
  carve([[-13,346,0],[-14,318,18],[-1,280,15],[-26,255,12],[-21,228,9],
    [-53,186,12],[-39,146,6],[-65,112,0]],lava)
  carve([[-22,265,0],[-6,249,7],[18,236,5],[30,212,3],[56,199,0]],lava)
  for(const s of [-1,1]){
    const h=12*s
    carve([[-48,0,0],[-28,14,9],[0,20,12],[26,13,10],[51,-3,0]]
      .map(([x,y,w])=>[s*79+x,465+y+s*x*.09,w]),
      [[0,-20,iron],[1.55,1,rust],[1.11,9,rose],[.78,12,ink],[.19,10,ink],[-.21,9,heat],[-.4,9,molten],[-.81,9,iron],[-1.07,5,clay]])
    carve([[128,408,0],[166,422,15],[192,413,8],[210,430+h,5],[238,423+h,8],[273,458+h,0]]
      .map(([x,y,w])=>[s*x,y,w]),lava)
    carve([[103,386,0],[145,346+h,5],[154,314+h,4],[182,302,6],[197,262,0]]
      .map(([x,y,w])=>[s*x,y,w]),lava)
  }
  carve([[6,392,0],[16,434,5],[5,456,4],[38,512,7],[34,548,5],[70,574,0]],lava)

  carve([[-77,478,0],[-104,511,5],[-97,531,5],[-131,558,8],[-118,580,3],[-139,597,0]],lava)
  carve([[36,510,0],[79,530,5],[83,556,4],[127,570,0]],lava)

  for(const s of [-1,1]){
    const x=s*262,z=72+s*30
    // The knees bend out and back, leaving room below the hanging grin.
    facet(6,[[x,0,z,0,0,iron],[x,0,z,94,100,iron,.1],[x,55,z,102,93,red,.14],
      [x+16*s,103,z-24,70,78,rust,.21],[x+25*s,159,z-11,121,128,iron,-.14],
      [x+13*s,224,z+8,141,143,clay,.095],[x+6*s,286,z+4,115,94,0xb77d5b,.21,18*s],
      [x*.7,345,z-32,0,0,iron]])
    for(let i=-1;i<=1;i++){
      const u=x+55*i,v=z+85-i*i*18
      stone(5,[[u,0,v,0,0,ink],[u,0,v,34,62,iron,.52],[u,34,v-2,32,66,clay,.48],
        [u-i*11,59,v-20,31,39,rose,.17],[u,70,v-42,0,0,red]])
    }
    // The fist on the left is above the head. Its partner guards the ribs.
    const raised=s===-1,k=raised?848:512,u=s*(raised?361:403),d=raised?67:104
    const elbow=619
    if(raised)trail([[214*s,437,-38,0,iron],[274*s,459,-24,109,rust],[339*s,(elbow+459)/2,-9,93,clay],
      [399*s,elbow,4,81,red],[413*s,elbow+72,22,74,rose],[u+16*s,k-74,d,54,bronze],[u,k,d,0,iron]],9)
    else{
      trail([[196,449,-62,0,iron],[270,454,-38,98,rust],[348,373,-24,87,clay],
        [388,329,9,72,red],[411,284,26,0,iron]],8)
      trail([[316,317,-27,0,iron],[382,321,36,76,red],[419,380,64,72,rose],
        [410,447,87,56,clay],[390,500,98,0,iron]],8)
    }
    facet(5,[[u,k-106,d,0,0,iron],[u,k-69,d,83,80,rust,.2],
      [u,k+15,d,99,93,clay,.3,-21*s],[u-9*s,k+69,d,69,68,rose,.23,-14*s],
      [u-7*s,k+80,d,0,0,bronze]])
    for(const i of [-1,0,1]){
      const p=u+42*i
      stone(5,[[p,k-28,d+58,0,0,iron],[p,k-6,d+67,28,29,rust],
        [p,k+39,d+68,27,28,rose,.18,-8*s],[p,k+52,d+47,0,0,brass]])
    }
    trail([[u-54*s,k-46,d,0,iron],[u-83*s,k-23,d+25,31,clay],
      [u-72*s,k+9,d+53,28,rose],[u-50*s,k+10,d+68,0,red]],6)
  }

  // Bronze half-wheel and five square spokes over the raised ridge.
  const rim=(a,r,d)=>v(r*cos(a),744+r*sin(a),d-85)
  loft(ring(24,a=>ring(6,b=>vertex(rim(a,124+18*cos(b),-19*sin(b)),
    cos(b)>.29?gold:bronze,.76+.53*sin(a)-.21*cos(a)))),true)
  trail([[0,668,-85,0,iron],[0,722,-85,16,bronze],[0,862,-85,20,brass],[0,899,-85,0,gold]],5)
  for(let i=0;i<=4;i++){
    const t=PI*i/4
    loft([[96,0,bronze],[101,17,bronze],[131,18,brass],[i===2?192:170,25,gold],[i===2?202:180,0,brass]]
      .map(([r,w,c])=>w?ring(4,a=>{
        const b=a+.785
        return vertex(rim(t,r,w*sin(b)).addScaledVector(v(-sin(t),cos(t),0),w*cos(b)),c,.91+.31*sin(b))
      }):[vertex(rim(t,r,0),c)]))
  }
  for(const i of [-1,0,1]){
    const x=i*104
    trail([[x,574,142,0,rust],[x,606,212-29*i*i,17,brass],[x,672,128-29*i*i,21,gold],
      [x,702-i*i*17,44,20,bronze],[x,699-i*i*17,-49,20,bronze],[x,745,-82,16,brass],[x,767,-89,0,gold]],5)
  }

  // Four little branch arms curl into open pincers behind the wheel.
  for(const s of [-1,1])for(const high of [0,1]){
    const x=s*(high?216:349),y=(high?767:564)+s*24,z=high?-148:-127
    trail([[109*s,452+high*39,-93,0,iron],[164*s,506+high*62,-138,33,red],
      [high?x+37*s:x-81*s,y-67,z-25,25,rust],[x,y-25,z,17,rose],[x,y+21,z,0,red]],6)
    for(let i=-1;i<=1;i+=2)trail([[x+i*3,y-35,z,0,iron],[x+i*18,y-14,z,19,red],
      [x+i*39,y+8,z,13,clay],[x+i*36,y+36,z,11,rose],[x+i*18,y+40,z,0,brass]],5)
  }
  return finish(.97824,1,.57381)
}

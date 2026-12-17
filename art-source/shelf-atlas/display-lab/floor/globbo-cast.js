// Globbo Prime, Gallery 56. Cocked eye stalks, a chrome grin and thirteen
// golden points on one tilted axis. The tripod feet stay level on the ring.
import {v,up,front,ring,sculpt} from './cast-loft.js'

const {sin,cos,PI}=Math
const ink=0x100b1c,plum=0x510046,purple=0xac00c3,orchid=0xd100e7
const red=0xf51208,ruby=0x93001a,lemon=0xffd419,amber=0xd56702
const body=v(9,477,-10),north=v(.12,1,-.059).normalize()
const east=v(1,-.12,0).normalize(),face=east.clone().cross(north)

export function globboCast(){
  const {loft,vertex,sweep,finish}=sculpt()
  // A softbox and a pair of pin lights reflected in the violet lacquer.
  function lacquer(p,n,c){
    const beam=(x,y,z,k)=>Math.max(0,x*n.x+y*n.y+z*n.z)**k
    const key=beam(-.772,.467,.433,225)+beam(-.31,.52,.796,267)+beam(.71,.39,-.575,78)
    const spot=beam(-.732,.147,.665,285)+beam(.82,.05,.57,182)
    const shade=.71+.41*n.y+.09*n.z-.24*n.x
    const edge=Math.max(0,-n.y-.63)**2
    return vertex(p,c,shade+.7*edge,.016*Math.max(0,n.y)+2.1*key+1.8*spot)
  }
  function direction(a,b){
    return east.clone().multiplyScalar(sin(a)*cos(b)).addScaledVector(north,sin(b))
      .addScaledVector(face,cos(a)*cos(b))
  }
  const at=(n,r)=>body.clone().addScaledVector(n,r)
  loft(Array.from({length:18},(_,i)=>{
    if(!i||i===17)return [vertex(at(north,i?279:-279),i?orchid:plum)]
    return ring(32,a=>{
      const n=direction(a,PI*(i/17-.5))
      return lacquer(at(n,279),n,i>=10?orchid:i<=4?0x81008c:purple)
    })
  }))

  // The broad side of each spike has a warm core and a narrow white flare.
  for(let i=0;i<13;i++){
    const a=i*2*PI/13-.056,d=direction(a,-.292),u=direction(a+PI/2,0)
    const w=d.clone().cross(u)
    const row=r=>at(d,r).addScaledVector(north,Math.max(0,r-280)*.51)
    loft([[260,0,amber],[276,47,amber],[282,46,lemon],[340,5,lemon],[345,0,0xffeb82]]
      .map(([r,h,c])=>h?ring(10,t=>{
        const n=u.clone().multiplyScalar(cos(t)).addScaledVector(w,sin(t))
        const q=row(r).addScaledVector(n,h)
        return vertex(q,c,.89+.44*n.y-.16*n.x,.92*Math.max(0,.59*sin(t)-.81*cos(t))**17)
      }):[vertex(row(r),c)]))
  }
  // The narrow reflection on each stem continues down the red flared foot.
  function stem(a,b){
    const d=b.clone().sub(a)
    const eye=a.y>600
    const profile=eye?
      [[0,0,plum],[.17,43,plum],[.28,46,purple],[.316,42,orchid],[.365,39,purple],
        [.57,39,purple],[.63,39,plum],[1,0,plum]]:
      [[0,0,plum],[.08,34,plum],[.23,39,purple],[.72,39,purple],[.76,44,orchid],
        [.798,46,plum],[.846,45,purple],[1,0,plum]]
    sweep(profile
      .map(([t,r,c])=>[a.clone().addScaledVector(d,t),r,c]),12,front,shaft)
  }
  function shaft(p,n,c){
    const h=Math.max(0,-.50*n.x+.866*n.z)**62
    const r=Math.max(0,.76*n.x+.65*n.z)**26+.7*Math.max(0,-.8*n.x-.6*n.z)**24
    return vertex(p,c,.83+.24*n.z-.13*n.x+1.4*h,2.2*h+.22*r)
  }
  for(const [x,z] of [[-233,82],[197,201],[60,-206]]){
    const floor=v(x,0,z)
    stem(v(x,70,z),v(x*.57,291,z*.55))
    const rubber=[[0,0,ruby],[0,89,ruby],[7,99,ruby],[15,99,red],[107,45,red],
      [113,42,ruby],[117,0,ruby]]
    loft(rubber.map(([y,r,c])=>r?ring(16,t=>{
      const n=v(sin(t),0,cos(t))
      return shaft(floor.clone().addScaledVector(n,r).addScaledVector(up,y),n,c)
    }):[vertex(v(x,y,z),c)]))
  }

  for(const s of [-1,1]){
    const center=s<0?v(-119,889,51):v(228,825,67)
    stem(s<0?v(-49,677,9):v(104,643,24),center)
    // The eyes look towards the other champion. The pupils share the same
    // curvature as the whites, so a turn cannot separate them from the eye.
    const look=v(.195,-.058,1).normalize(),u=up.clone().cross(look).normalize()
    const w=look.clone().cross(u)
    const pearl=[[PI,0x9286b3],[2.65,0xd9cedd],[2.08,0xe1d6d4],[1.57,0xfbe8df],
      [1.11,0xffeee1],[.77,0xfff7e9],[.48,0xffedde],[.445,ink],[.25,0x171023],[0,ink]]
    loft(pearl.map(([t,c])=>t===0||t===PI?[vertex(center.clone().addScaledVector(look,101*cos(t)),c)]:
      ring(16,a=>{
        const n=look.clone().multiplyScalar(cos(t)).addScaledVector(u,sin(t)*cos(a)).addScaledVector(w,sin(t)*sin(a))
        return vertex(center.clone().addScaledVector(n,101),c,.83-.1*n.x+.25*n.z+.41*n.y)
      })))
    const dot=center.clone().addScaledVector(look,101).add(v(6,-4,0))
    sweep([[dot.clone().addScaledVector(look,-8),0,ink],[dot,10,0xfff9d3],
      [dot.clone().addScaledVector(look,3),0,0xffffff]],7)
    // The eyelids tip in opposite directions and shade the pupils.
    const pole=v(-s*.226,1,s<0?-.12:-.03).normalize(),axis=pole.clone().cross(front).normalize()
    const tangent=axis.clone().cross(pole)
    const lid=[[-7,0,ink],[-6,99,ink],[0,110,plum],[7,110,purple],[39,102,purple],
      [73,82,orchid],[95,50,purple],[108,0,purple]]
    loft(lid.map(([h,r,c])=>r?ring(18,t=>{
      const p=axis.clone().multiplyScalar(r*sin(t)).addScaledVector(tangent,r*cos(t)).addScaledVector(pole,h)
      return lacquer(center.clone().add(p),p.normalize(),c)
    }):[vertex(center.clone().addScaledVector(pole,h),c)]))
  }

  // Shaped black gums and seven individual chrome caps follow a smile on
  // the sphere. Each cap has an inset face and two rolled edges.
  const smile=(x,y,r)=>at(direction(.957*x,.326+.38*x*x+.027*x+(.204*y-.204)*(1-x*x)),r)
  function cap(left,right,gum){
    const n=gum?20:5
    const sections=Array.from({length:n+1},(_,i)=>{
      const x=left+(right-left)*i/n
      const chrome=[0x534758,0xa38f95,0xfff0ee,0x9f929f,0x766e84,0x47485c][i]
      const point=(y,r,c)=>vertex(smile(x,y,r),c)
      return gum?[point(-1.12,252,ink),point(-1.12,282,ink),point(0,285,ink),point(1.12,282,ink),point(1.12,252,ink)]:
        [point(-.82,273,ink),point(-.85,286,0x846259),point(-.76,291,0xffebcf),
          point(-.56,292,chrome),point(.28,292,chrome),point(.49,292,0xc1b8c7),point(.72,291,0x7d728c),
          point(.82,286,0x5a485c),point(.82,273,ink)]
    })
    const end=x=>[vertex(smile(x,0,gum?268:281),ink)]
    loft([end(right+.001),...sections.reverse(),end(left-.001)])
  }
  cap(-.997,.997,true)
  for(let i=-3;i<=3;i++)cap(.256*i-.123,.256*i+.123,false)
  return finish(.675155,1,.656124)
}

// Lane 01 leaves the belt on a reverse curve around the ramp column.
// These inlay joints line up with 20 cm steps around the moving cart's
// turn, ending in one straight run to the front cross aisle.
// Keep the floor kit independent of shopper-route.js (which imports
// checkout.js). The inlay test checks this entire line against the route.
const joints=[
  [.001,8.220],[.034,8.023],[.113,7.840],[.233,7.680],
  [.366,7.531],[.500,7.382],[.627,7.228],[.730,7.057],
  [.805,6.872],[.847,6.677],[.860,6.477],[.860,4.677]
]

export function expressInlay({box,put},lane){
  const ink='#21173f',gold='#ffbe49',paper='#fff4cc'
  const line=joints.map(([dx,z],i)=>{
    const [a,b]=joints[i-1]||joints[i],[c,d]=joints[i+1]||joints[i]
    const yaw=i?Math.atan2(a-c,d-b):Math.PI
    return {x:lane.x-dx,z,yaw,fx:Math.sin(yaw),fz:Math.cos(yaw)}
  })
  function disc(x,z,r,y,color){put('rod',x,y,z,2*r,.005,2*r,color)}
  function ribbon(offset,w,y,paint){
    let previous
    for(const {x,z,fx,fz} of line){
      const u=x+offset*fz,v=z-offset*fx
      if(previous){
        const [a,b]=previous
        box((u+a)/2,y,(v+b)/2,w,.005,Math.hypot(u-a,v-b),paint,0,Math.atan2(u-a,v-b))
        disc(u,v,w/2,y,paint)
      }
      previous=[u,v]
    }
  }
  // Curve the same coral edges used at the till around an ink-blue
  // ground. The paper chevrons are still bright in grayscale.
  ribbon(0,1.094,.013,ink)
  for(const s of [-1,1])ribbon(s*.537,.054,.022,lane.light)
  const end=line.at(-1)
  disc(end.x,end.z,.555,.026,lane.light)
  disc(end.x,end.z,.494,.032,ink)
  // Each paper fold points along the local tangent, including the
  // first two at the jog. The last one sits in a postal seal.
  const angle=.623,offset=(.366*Math.cos(angle)-.112*Math.sin(angle))/2
  for(const {x,z,yaw,fx,fz} of [line[3],line[7],line[10],{...end,z:5.65},end]){
    for(const s of [-1,1]){
      box(x+s*offset*fz,.042,z-s*offset*fx,.366,.006,.112,paper,0,yaw+s*angle)
      disc(x+s*.394*fz,z-s*.394*fx,.039,.039,gold)
    }
  }
}

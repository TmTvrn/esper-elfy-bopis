// Same five points as the three-panel sleeve, read in different orders.
// The first trail is easy to trace. The later two cross it.
export const flights=[
  {name:'The stream',order:[0,1,2,3,4]},
  {name:'The handle',order:[3,1,0,2,4]},
  {name:'The orbit',order:[2,0,3,4,1]}
]
export const notes=[0,7,4,12,9]
export function song(order,interval=.34){
  return order.map((k,i)=>[notes[k],interval*i,.61,.34,3050])
}
export function trace(round=0){
  const {order,name}=flights[round]
  let step=0
  return {
    name,order,
    get next(){return order[step]},
    get count(){return step},
    get complete(){return step===order.length},
    tap(key){
      if(step===order.length||key!==order[step])return false
      step++
      return true
    }
  }
}

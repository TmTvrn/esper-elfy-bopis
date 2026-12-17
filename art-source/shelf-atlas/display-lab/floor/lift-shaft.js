// The same landing coordinates define enclosure walls, balcony openings,
// the route planner's walkable areas, and the cabin’s travel axis.
export const shaft={x:6.35,z:7.42,left:5.30,right:7.40,front:6.30,back:8.54}
export const liftStop={name:'Lantern Lift',x:shaft.x,z:9.47,yaw:0,pitch:.175}
export const mouth={left:5.55,right:7.15}
export function liftWalls(solid,step){
  const {left,right,front,back}=shaft
  const block=(x,X,z,Z,y=0,Y=14.6)=>solid('Lantern Lift',x,X,z,Z,y,Y)
  for(const [a,b,c,d] of [[left,5.49,left,mouth.left],[7.21,right,mouth.right,right]]){
    block(a,b,front,back)
    block(c,d,8.42,back,0,step)
    block(c,d,6,6.42,step)
  }
  block(left,right,front,6.42,0,step)
  block(left,right,8.42,back,step)
}

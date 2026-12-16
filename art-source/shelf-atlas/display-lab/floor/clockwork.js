// Put the axle at the foot of the model. Its wheels are tangent to the
// inside rail and the smokestack always points toward the centre.
export function loopPose(mesh,{x,y,z,ry,motion},seconds){
  const angle=seconds*motion.speed
  const lateral=motion.radius*Math.sin(angle)
  mesh.position.set(x+lateral*Math.cos(ry),y-motion.radius*Math.cos(angle),z-lateral*Math.sin(ry))
  mesh.rotation.set(0,ry,angle,'YXZ')
}

// Put the axle at the foot of the model. Its wheels are tangent to the
// inside rail and the smokestack always points toward the centre.
export function loopPose(mesh,{x,y,z,ry,motion},seconds){
  if(motion.lift){
    // Cruise between levels, then ease to a brief stop for boarding.
    const phase=(seconds/motion.period+.25)%1
    const t=Math.min(1,Math.max(0,Math.min(phase,1-phase)*2.5-.125))
    mesh.position.set(x,y+motion.lift*t*t*(3-2*t),z)
    mesh.rotation.set(0,ry,0)
    return
  }
  const angle=seconds*motion.speed
  const lateral=motion.radius*Math.sin(angle)
  mesh.position.set(x+lateral*Math.cos(ry),y-motion.radius*Math.cos(angle),z-lateral*Math.sin(ry))
  mesh.rotation.set(0,ry,angle,'YXZ')
}

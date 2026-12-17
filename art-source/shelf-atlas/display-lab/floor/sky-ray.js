// The public name and the circuit are shared by the gallery cameras.
// Twill dives very slightly on entering the turn, then banks into it.
import { STEP } from './curve.js'
import { weaveTwill } from './twill.js'

export function skyRay(scene){
  const {mesh,pose}=weaveTwill()
  mesh.name='Abyss sky ray'
  mesh.userData.species='Twill'
  scene.add(mesh)
  function update(time){
    const t=2*Math.PI*(time%22)/22,angle=t-1.814
    const s=Math.sin(angle),c=Math.cos(angle)
    mesh.position.set(-37.87+2.16*c,STEP+3.778+.049*Math.sin(2*angle)+.043*Math.sin(5*t),
      42.26+1.25*s)
    mesh.rotation.set(.038*Math.cos(2*angle),Math.atan2(-2.16*s,1.25*c),
      .057+.027*Math.cos(2*angle),'YXZ')
    pose(t)
  }
  update(0)
  return update
}

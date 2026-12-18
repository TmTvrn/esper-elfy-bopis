// Seat only the four small samples, after vendor finishing and fallback
// selection. Their onstage counterparts keep the existing poses.
import {figures,grinsBank} from './grins-feature.js'
import {frames} from './grins-dies.js'
import {fit} from './grins-fit.js'
import {press} from './grins-press.js'

const editions=new Map(figures.filter(p=>Object.hasOwn(frames,p.key)).map(p=>[p.model,p]))

export function packGrins(scene,track,model,geometry,items){
  const p=editions.get(model)
  if(!p)return
  const {x,y,z,yaw}=grinsBank
  const item=items.find(o=>Math.abs(o.x-x+p.u)<.001&&Math.abs(o.y-y-p.bottom-p.base)<.001)
  if(!item)return
  const die=fit(p.key,geometry,1000*item.size,item.ry-yaw)
  item.z=z-p.front-die.shift*.001
  const root=press(p,die)
  root.position.set(x-p.u,y+p.bottom,z-p.front)
  root.rotation.y=yaw
  root.scale.setScalar(.001)
  scene.add(root)
  track(root,16)
  return die
}

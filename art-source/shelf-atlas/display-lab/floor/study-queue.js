import {Box3, Frustum, Matrix4, Vector3} from 'three'
import {hiddenByBuilding} from './visibility.js'

// Rank downloads only. The final art, culling and hit testing still use
// the actual GLB. Include every copy and allow room for a lifted pose.
function sample(p){
  const r=p.size*1.25+.2
  const box=new Box3().setFromCenterAndSize(
    new Vector3(p.x,p.y,p.z),new Vector3(2*r,2*r,2*r))
  return {p,box}
}

// A small bounded pool leaves room for stock photos and the rest of the
// shop. Finish the queue even if the camera never moves. Screenshots and
// inspection can keep awaiting a single promise for the complete store.
// A deep-linked `first` model always loads ahead of the camera's choice.
export async function studyQueue(groups,byModel,camera,install,paint,first){
  const queue=groups.map(ids=>({
    ids,places:ids.flatMap(id=>(byModel.get(id)??[]).map(sample)),rank:0,
    pinned:ids.includes(first)
  }))
  queue.sort((a,b)=>b.pinned-a.pinned)
  const eye=new Vector3(),frustum=new Frustum()
  const clip=new Matrix4(),last=new Matrix4()
  let positioned=false
  function priority({p,box}){
    const distance=box.distanceToPoint(eye)
    // Foreground first, largest apparent size first. Give small models
    // a metre beyond the 16 m draw limit, and allow moving props to cross
    // the frame. Behind the camera, prefer the next aisle over a far wall.
    const visible=(p.size>=.8||distance<=17)&&frustum.intersectsBox(box)&&!hiddenByBuilding(eye,box)
    return p.motion||visible?p.size/(distance+.1):-distance
  }
  function order(){
    const view=camera?.()
    if(!view)return
    view.updateWorldMatrix(true,false)
    clip.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
    if(positioned&&last.equals(clip))return
    positioned=true
    last.copy(clip)
    eye.setFromMatrixPosition(view.matrixWorld)
    frustum.setFromProjectionMatrix(clip)
    for(const job of queue)job.rank=job.pinned?Infinity:Math.max(...job.places.map(priority))
    queue.sort((a,b)=>b.rank-a.rank)
  }
  order()
  // One menu refresh when the opening view is complete, another at the
  // end. A walking visitor sees each new figure on the normal render loop.
  const opening=new Set(queue.filter(job=>job.rank>0))
  async function worker(){
    while(queue.length){
      order()
      const next=queue.shift()
      await install(next.ids)
      if(opening.delete(next)&&!opening.size&&queue.length)paint?.()
    }
  }
  await Promise.all(Array.from({length:Math.min(3,queue.length)},worker))
}

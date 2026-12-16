import { Box3, Frustum, Matrix4, Vector3 } from 'three'
import { hiddenByBuilding } from './visibility.js'

// Dynamic objects retain Three's per-mesh frustum test. Here we can also
// skip whole static batches before the renderer traverses their materials.
export function watchStore(scene,lab,query) {
  const batches=[], matrix=new Matrix4(), frustum=new Frustum(), eye=new Vector3()
  for(const m of scene.children)if(m.userData.cell){
    m.computeBoundingBox()
    m.computeBoundingSphere()
    batches.push({box:m.boundingBox,nodes:[m],near:m.geometry,far:m.userData.distant})
  }
  for(const b of lab.bays){
    const box=new Box3()
    for(const node of b.nodes)for(const mesh of node.children){
      const g=mesh.geometry
      if(!g.boundingBox)g.computeBoundingBox()
      box.union(g.boundingBox)
    }
    if(!box.isEmpty())batches.push({box,nodes:b.nodes})
  }

  let enabled=true, submitted=0, readout
  if(query.has('perf')){
    readout=document.createElement('output')
    readout.className='render-stats'
    document.body.append(readout)
    window.addEventListener('keydown',e=>{
      if(e.code!=='KeyY'||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
      enabled=!enabled
      lab.mergeDistant=enabled
      for(const bay of lab.bays)lab.setDetail(bay)
    })
    let last=-Infinity
    scene.onAfterRender=renderer=>{
      const now=performance.now()
      if(now-last<250)return
      last=now
      const {calls,triangles}=renderer.info.render
      readout.textContent='Y  Culling + LOD '+(enabled?'on':'off')+'   ·   '+submitted+'/'+batches.length+' batches   ·   '+calls+' draws   ·   '+triangles.toLocaleString('en-US')+' triangles'
    }
  }
  scene.onBeforeRender=(_renderer,_scene,camera)=>{
    if(!camera.layers.mask){submitted=0;return}
    const clip=enabled && camera.isPerspectiveCamera
    if(clip){
      matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      frustum.setFromProjectionMatrix(matrix)
      eye.setFromMatrixPosition(camera.matrixWorld)
    }
    submitted=0
    for(const {box,nodes,near,far,maxDistance} of batches){
      const visible=!clip || (frustum.intersectsBox(box) && !hiddenByBuilding(eye,box) &&
        (!maxDistance || box.distanceToPoint(eye)<=maxDistance))
      for(const node of nodes)node.visible=visible
      if(!visible)continue
      if(far)nodes[0].geometry=clip&&box.distanceToPoint(eye)>14?far:near
      submitted++
    }
  }
  // Each sculpture arrives separately, after the static shelves have loaded.
  return (obj,maxDistance)=>batches.push({box:new Box3().setFromObject(obj).expandByScalar(.2),nodes:[obj],maxDistance})
}

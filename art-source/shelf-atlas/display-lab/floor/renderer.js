import { Box3, Frustum, InstancedBufferAttribute, InstancedMesh, Matrix4, Vector3 } from 'three'
import { hiddenByBuilding, shelfScreens } from './visibility.js'

// The source cells are opaque, so we can sort matching matrix/color pairs
// once. Omit only tiny fasteners and dots, at most ~2 px across at 800p.
function sizeTiers(m){
  const matrix=new Matrix4(),indices=[]
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix)
    indices.push({i,size:matrix.getMaxScaleOnAxis()})
  }
  indices.sort((a,b)=>b.size-a.size)
  for(const a of [m.instanceMatrix,m.instanceColor]){
    const data=a.array.slice(),stride=a.itemSize
    indices.forEach(({i},j)=>a.array.set(data.subarray(i*stride,(i+1)*stride),j*stride))
  }
  return [0,.04,.075,.11].map(min=>indices.filter(p=>p.size>=min).length)
}

// Keep room-sized cells for culling, but draw the visible ones together.
// The hall's static instances are already world-space and vertex tinted.
// Only upload a new prefix when the visible set or detail level changes.
function hallDraws(scene,cells){
  const pools=new Map()
  for(const cell of cells){
    const source=cell.nodes[0]
    cell.sizes=sizeTiers(source)
    for(const geometry of [cell.near,cell.far]){
      if(!geometry)continue
      const key=geometry.id+'/'+source.material.id
      if(!pools.has(key))pools.set(key,{geometry,material:source.material,entries:[],capacity:0})
      const pool=pools.get(key)
      pool.capacity+=source.count
      pool.entries.push({cell,source,count:0})
    }
  }
  for(const pool of pools.values()){
    const m=pool.mesh=new InstancedMesh(pool.geometry,pool.material,pool.capacity)
    m.instanceColor=new InstancedBufferAttribute(new Float32Array(pool.capacity*3),3)
    m.frustumCulled=false
    m.count=0
    scene.add(m)
  }
  return enabled=>{
    for(const {mesh,entries} of pools.values()){
      mesh.visible=enabled&&mesh.count>0
      if(!enabled)continue
      let changed=false
      for(const e of entries){
        const count=e.cell.selected===mesh.geometry?e.cell.count:0
        if(count!==e.count){e.count=count;changed=true}
      }
      if(!changed)continue
      let n=0
      for(const {source,count} of entries){
        if(!count)continue
        mesh.instanceMatrix.array.set(source.instanceMatrix.array.subarray(0,count*16),n*16)
        mesh.instanceColor.array.set(source.instanceColor.array.subarray(0,count*3),n*3)
        n+=count
      }
      mesh.count=n
      mesh.visible=n>0
      if(n)for(const a of [mesh.instanceMatrix,mesh.instanceColor]){
        a.clearUpdateRanges()
        a.addUpdateRange(0,n*a.itemSize)
        a.needsUpdate=true
      }
    }
  }
}

// Dynamic objects retain Three's per-mesh frustum test. Here we can also
// skip whole static batches before the renderer traverses their materials.
export function watchStore(scene,lab,query,extras=[]) {
  const racks=shelfScreens(extras,scene.userData.opaqueBacks)
  const batches=[], matrix=new Matrix4(), frustum=new Frustum(), eye=new Vector3()
  for(const m of scene.children)if(m.userData.cell){
    m.computeBoundingBox()
    m.computeBoundingSphere()
    batches.push({box:m.boundingBox,nodes:[m],near:m.geometry,far:m.userData.distant})
  }
  const drawHall=hallDraws(scene,batches)
  for(const b of lab.bays){
    const box=new Box3()
    for(const node of b.nodes)for(const mesh of node.children){
      const g=mesh.geometry
      if(!g.boundingBox)g.computeBoundingBox()
      box.union(g.boundingBox)
    }
    if(!box.isEmpty())batches.push({box,nodes:b.nodes,detail:b.detail})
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
      racks.prepare(eye)
    }
    submitted=0
    for(const batch of batches){
      const {box,nodes,near,far,maxDistance,detail}=batch
      const visible=!clip || (frustum.intersectsBox(box) && (!near||frustum.intersectsSphere(nodes[0].boundingSphere)) && !hiddenByBuilding(eye,box) &&
        (!maxDistance || batch.rangeBox.distanceToPoint(eye)<=maxDistance) && !racks.hides(eye,box))
      if(near){
        nodes[0].visible=!clip
        const d=clip&&visible?box.distanceToPoint(eye):0
        batch.selected=!visible?null:far&&d>10?far:near
        batch.count=batch.sizes[d>30?3:d>20?2:d>12?1:0]
      }else for(const node of nodes)node.visible=visible
      if(!visible)continue
      if(detail?.length){
        const distant=clip&&box.distanceToPoint(eye)>14
        for(const {mesh,count} of detail){
          mesh.visible=!distant||count>0
          mesh.geometry.setDrawRange(0,distant?count:Infinity)
        }
      }
      submitted++
    }
    drawHall(clip)
  }
  // Each sculpture arrives separately, after the static shelves have loaded.
  return (obj,maxDistance,margin=.2)=>{
    const box=new Box3().setFromObject(obj)
    // The soft 20 cm cutoff applies to distance only. A miniature on the
    // far side of a shelf must not inherit that padding during occlusion.
    const rangeBox=maxDistance?box.clone().expandByScalar(.2):null
    batches.push({box:box.expandByScalar(margin),rangeBox,nodes:[obj],maxDistance})
  }
}

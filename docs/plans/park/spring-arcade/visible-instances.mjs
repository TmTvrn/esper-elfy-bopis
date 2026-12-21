// The kit builds a few very large batches (including toys on opposite sides of
// the building). Three normally submits every instance if any part is visible.
// Compact static opaque instances only for the duration of the render. Keep
// authored IDs, ray queries, full-scene bounds and inspection tools intact.
import {Frustum, Matrix4, Sphere, DynamicDrawUsage} from 'three'

function batch(mesh) {
 const {geometry,instanceMatrix,instanceColor,count}=mesh
 if(!geometry.boundingSphere)geometry.computeBoundingSphere()
 mesh.computeBoundingSphere()
 const transform=new Matrix4(),sphere=new Sphere(),bounds=new Float64Array(4*count)
 for(let i=0;i<count;i++){
   mesh.getMatrixAt(i,transform)
   sphere.copy(geometry.boundingSphere).applyMatrix4(transform)
   sphere.center.toArray(bounds,4*i)
   bounds[4*i+3]=sphere.radius+1e-5
 }
 // Each visible prefix is in original draw order. Upload only when that
 // prefix changes, so looking around a single fixture is cheap.
 const matrix=instanceMatrix.clone().setUsage(DynamicDrawUsage)
 const color=instanceColor.clone().setUsage(DynamicDrawUsage)
 const indices=new Uint32Array(count)
 let last=0
 function filter(frustum){
   let n=0,changed=false
   for(let i=0;i<count;i++){
     sphere.center.fromArray(bounds,4*i)
     sphere.radius=bounds[4*i+3]
     if(!frustum.intersectsSphere(sphere))continue
     if(indices[n]!==i||n>=last){
       indices[n]=i
       matrix.copyAt(n,instanceMatrix,i)
       color.copyAt(n,instanceColor,i)
       changed=true
     }
     n++
   }
   if(!n){mesh.visible=false;return}
   if(changed)for(const attribute of [matrix,color]){
     attribute.clearUpdateRanges()
     attribute.addUpdateRange(0,n*attribute.itemSize)
     attribute.needsUpdate=true
   }
   last=n
   mesh.instanceMatrix=matrix
   mesh.instanceColor=color
   mesh.count=n
 }
 function restore(){
   mesh.visible=true
   mesh.instanceMatrix=instanceMatrix
   mesh.instanceColor=instanceColor
   mesh.count=count
 }
 return {mesh,filter,restore}
}

export function visibleInstances(meshes){
 const batches=meshes.filter(m=>m.count>=32 && !m.material.transparent).map(batch)
 const active=[],projection=new Matrix4(),clip=new Matrix4(),frustum=new Frustum()
 return function draw(camera,render){
   projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   try{
     for(const b of batches){
       const m=b.mesh
       if(!m.visible||!m.parent.visible)continue
       clip.multiplyMatrices(projection,m.matrixWorld)
       frustum.setFromProjectionMatrix(clip)
       active.push(b)
       b.filter(frustum)
     }
     return render()
   }finally{
     for(const b of active)b.restore()
     active.length=0
   }
 }
}

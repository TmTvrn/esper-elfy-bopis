// The kit builds a few very large batches (including toys on opposite sides of
// the building). Three normally submits every instance if any part is visible.
// Compact static opaque instances only for the duration of the render. Keep
// authored IDs, ray queries, full-scene bounds and inspection tools intact.
import {Frustum, Matrix4, Sphere, DynamicDrawUsage,
 SphereGeometry, TorusGeometry, CylinderGeometry, IcosahedronGeometry} from 'three'

// Tiny enamel dots, wheels and trim repeat thousands of times. Choose a
// coarser kit primitive only if the largest visible one in its entire batch
// is small. This keeps the same shaders, order, colours and draw count.
const detail=new Map([
 ['seed',[[4,new SphereGeometry(1,8,6)],[12,new SphereGeometry(1,12,8)]]],
 ['band',[[10,new TorusGeometry(1,.034,4,16)],[32,new TorusGeometry(1,.034,5,28)]]],
 ['post',[[3,new CylinderGeometry(1,1,1,6)]]],
 ['round',[[2,new IcosahedronGeometry(1,0)]]]
])

function batch(mesh) {
 const {geometry,instanceMatrix,instanceColor,count}=mesh
 const levels=detail.get(mesh.name)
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
 function filter(frustum,slabs,clip,focal){
   let n=0,changed=false,radius=focal?0:Infinity
   const e=clip.elements,scale=levels?mesh.matrixWorld.getMaxScaleOnAxis():0
   const limit=levels?levels[levels.length-1][0]:0
   for(let i=0;i<count;i++){
     sphere.center.fromArray(bounds,4*i)
     sphere.radius=bounds[4*i+3]
     if(!frustum.intersectsSphere(sphere))continue
     if(slabs && slabs.blocked(sphere.applyMatrix4(mesh.matrixWorld)))continue
     if(radius<limit){
       const k=4*i,r=bounds[k+3]*scale
       const front=e[3]*bounds[k]+e[7]*bounds[k+1]+e[11]*bounds[k+2]+e[15]-r
       radius=front>0?Math.max(radius,focal*r/front):Infinity
     }
     if(indices[n]!==i||n>=last){
       indices[n]=i
       matrix.copyAt(n,instanceMatrix,i)
       color.copyAt(n,instanceColor,i)
       changed=true
     }
     n++
   }
   if(!n){mesh.visible=false;return}
   if(levels)for(const [threshold,coarse] of levels){
     if(radius<=threshold){mesh.geometry=coarse;break}
   }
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
   mesh.geometry=geometry
   mesh.instanceMatrix=instanceMatrix
   mesh.instanceColor=instanceColor
   mesh.count=count
 }
 return {mesh,filter,restore}
}

export function visibleInstances(meshes,scene){
 const slabs=scene && slabTest(scene)
 const batches=meshes.filter(m=>m.count>=32 && !m.material.transparent).map(batch)
 const active=[],projection=new Matrix4(),clip=new Matrix4(),frustum=new Frustum()
 return function draw(camera,render,height=720){
   projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   // Use a minimum reference height to preserve small-screen detail.
   const focal=camera.isPerspectiveCamera ? .5*Math.max(720,height)*camera.projectionMatrix.elements[5]:0
   try{
     slabs?.begin(camera)
     for(const b of batches){
       const m=b.mesh
       if(!m.visible||!m.parent.visible)continue
       clip.multiplyMatrices(projection,m.matrixWorld)
       frustum.setFromProjectionMatrix(clip)
       active.push(b)
       b.filter(frustum,slabs,clip,focal)
     }
     return render()
   }finally{
     slabs?.end()
     for(const b of active)b.restore()
     active.length=0
   }
 }
}

// Project the boundary of each solid rectangle away from the eye. Only skip
// objects whose entire sphere is behind one rectangle, never a union across a
// stair or the open Spring. Distances use WebGL world coordinates (north is -z).
function slabTest(scene){
 const slabs=[], active=[], leaves=[], hidden=[]
 const inside=new Frustum(),clip=new Matrix4(),inset=new Matrix4().makeScale(1.13,1.13,1)
 const sphere=new Sphere()
 scene.traverse(o=>{
   if(o.userData.slab){
     for(const [x,z,w,d] of o.userData.slab){
       if(w>.1 && d>.1)slabs.push({o,y:o.position.y+.18,left:x+.01,right:x+w-.01,south:-z-d+.01,north:-z-.01,area:w*d})
     }
   }else if(o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.children.length && o.frustumCulled && !o.morphTargetInfluences){
     leaves.push(o)
   }
 })
 slabs.sort((a,b)=>b.area-a.area)
 function blocked(s){
   const {x,y,z}=s.center,r=s.radius+.001
   // Preserve edge samples under multisample antialiasing. A tighter
   // inner frustum keeps even partially clipped props in the draw.
   for(let i=0;i<4;i++)if(inside.planes[i].distanceToPoint(s.center)<=r)return false
   for(let i=0;i<active.length;i++){
     const p=active[i],t=p.sign*(y-p.y)
     if(t<=r)continue
     if(x-p.left <= t*p.lo+r*p.ln || p.right-x <= t*p.hi+r*p.hn)continue
     if(z-p.south > t*p.so+r*p.sn && p.north-z > t*p.no+r*p.nn)return true
   }
   return false
 }
 function begin(camera){
   if(!camera.isPerspectiveCamera)return
   clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).premultiply(inset)
   inside.setFromProjectionMatrix(clip)
   const m=camera.matrixWorld.elements,x=m[12],y=m[13],z=m[14]
   // A slab inside the near-clip pyramid may be invisible. Reject it.
   const inv=camera.projectionMatrixInverse.elements
   const nearRadius=camera.near*Math.hypot(Math.abs(inv[0])+Math.abs(inv[12]),Math.abs(inv[5])+Math.abs(inv[13]),1)
   for(const p of slabs){
     const d=Math.abs(y-p.y)
     if(d<nearRadius+.4 || !p.o.visible || !p.o.parent.visible || !p.o.layers.test(camera.layers))continue
     p.sign=y<p.y?1:-1
     p.lo=(p.left-x)/d;p.hi=(x-p.right)/d
     p.so=(p.south-z)/d;p.no=(z-p.north)/d
     p.ln=Math.hypot(1,p.lo);p.hn=Math.hypot(1,p.hi)
     p.sn=Math.hypot(1,p.so);p.nn=Math.hypot(1,p.no)
     active.push(p)
   }
   if(!active.length)return
   for(const o of leaves){
     if(!o.visible||!o.parent?.visible)continue
     if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
     sphere.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld)
     if(blocked(sphere)){o.visible=false;hidden.push(o)}
   }
 }
 function end(){
   for(const o of hidden)o.visible=true
   active.length=hidden.length=0
 }
 return {blocked,begin,end}
}

// One feathered pool under the chassis, with a darker print under each
// tire. Keep the four contacts on the wheel centers as the cart turns.
import {
  BufferGeometry,DynamicDrawUsage,Float32BufferAttribute,InstancedMesh,
  Matrix4,MeshBasicMaterial
} from 'three'

function footprint(){
  const positions=[],colors=[],indices=[]
  function point(x,z,a){
    positions.push(x,.002,z)
    colors.push(1,1,1,a)
  }
  function pool(x,z,w,d,alpha,steps){
    const base=positions.length/3
    point(x,z,alpha)
    for(let i=0;i<steps;i++){
      const a=i*Math.PI*2/steps,u=w*Math.sin(a),v=d*Math.cos(a)
      point(x+u*.49,z+v*.49,alpha*.79)
      point(x+u,z+v,0)
      const p=base+1+2*i,q=base+1+2*((i+1)%steps)
      indices.push(base,p,q,p,p+1,q,p+1,q+1,q)
    }
  }
  pool(0,0,.38,.586,.37,16)
  for(const x of [-.26,.26])for(const z of [-.34,.34])pool(x,z,.098,.14,.58,8)
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,4))
  geometry.setIndex(indices)
  return geometry
}

const geometry=footprint()
const material=new MeshBasicMaterial({
  color:0x271643,vertexColors:true,transparent:true,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
})

export function cartShadows(root,carts){
  const shadows=new InstancedMesh(geometry,material,carts.length)
  shadows.name='Cart shadows'
  shadows.count=0
  // A moving fleet can span the entire site. Its bounds at the first
  // frame would cull shadows from the far end of a later trip.
  shadows.frustumCulled=false
  shadows.instanceMatrix.setUsage(DynamicDrawUsage)
  root.add(shadows)
  const matrix=new Matrix4()
  return ()=>{
    let n=0
    for(const cart of carts)if(cart.visible){
      matrix.compose(cart.position,cart.quaternion,cart.scale)
      shadows.setMatrixAt(n++,matrix)
    }
    shadows.count=n
    shadows.instanceMatrix.needsUpdate=true
  }
}

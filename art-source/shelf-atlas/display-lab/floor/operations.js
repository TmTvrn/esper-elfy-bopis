// Private SimReady study. All props in this pack face +Z with the base at y=0.
// See ../scenery/operations.md for the NVIDIA credits and replacement list.
import { InstancedMesh, MeshLambertMaterial, Object3D } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

export async function addOperations(scene, props, track) {
  const file = new URL('../scenery/operations.glb',import.meta.url)
  const pack = await new GLTFLoader().loadAsync(file.href)
  const stamp = new Object3D()
  for (const [id,items] of Map.groupBy(props,p=>p.id)) {
    const model = pack.scene.getObjectByName(id)
    if (!model?.isMesh) throw Error('Missing SimReady placeholder '+id)
    const geometry = toCreasedNormals(model.geometry,Math.PI/4)
    const material = new MeshLambertMaterial({map:model.material.map,vertexColors:true,emissive:0x080611})
    // Group the stock on a single fixture. A can on the snack endcap shouldn't
    // also unhide the vending machine on the opposite side of the shop.
    const cells = Map.groupBy(items,p=>Math.floor(p.x/8)+'/'+Math.floor(p.z/8))
    for (const cell of cells.values()) {
      const mesh = new InstancedMesh(geometry,material,cell.length)
      mesh.name = 'SimReady '+id
      let size = 0
      cell.forEach(({x,y,z,w,h,d,ry},i)=>{
        stamp.position.set(x,y,z)
        stamp.rotation.set(0,ry,0)
        stamp.scale.set(w,h,d)
        stamp.updateMatrix()
        mesh.setMatrixAt(i,stamp.matrix)
        size = Math.max(size,w,h,d)
      })
      mesh.matrixAutoUpdate=false
      scene.add(mesh)
      track(mesh,size<.5 ? 18 : size<1 ? 24 : 48)
    }
  }
}

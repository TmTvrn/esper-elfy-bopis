// node tools/mesh-audit.mjs                         # both Loop originals
// node tools/mesh-audit.mjs toy.glb                 # whole default scene
// node tools/mesh-audit.mjs pair.glb --node Mab --node Hushlurk
// Static meshes only. Read back actual vertex data, not accessor min/max.
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {Box3, LoadingManager, Vector3} from '../../../../archive/gray-store/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../archive/gray-store/node_modules/three/examples/jsm/loaders/GLTFLoader.js'

export function measure(root){
  root.updateWorldMatrix(true,true)
  const bounds=new Box3(), materials=new Set(), parts=[]
  let triangles=0,zeroArea=0,invalidIndices=0,nonfinitePositions=0
  root.traverse(mesh=>{
    if(!mesh.isMesh)return
    if(mesh.isInstancedMesh||mesh.isSkinnedMesh||mesh.morphTargetInfluences?.length)
      throw Error('Expected a static mesh at '+mesh.name)
    const {attributes,index}=mesh.geometry
    const position=attributes.position
    if(!position||position.itemSize!==3)throw Error('Missing VEC3 position at '+mesh.name)
    for(const m of [].concat(mesh.material))materials.add(m)
    const attributesReport={}
    for(const [name,a] of Object.entries(attributes)){
      let nonfinite=0,zeroVectors=0
      for(let i=0;i<a.count;i++){
        let zero=true,finite=true
        for(let j=0;j<a.itemSize;j++){
          const v=a.getComponent(i,j)
          if(!Number.isFinite(v))finite=false
          if(v!==0)zero=false
        }
        if(!finite)nonfinite++
        if(zero)zeroVectors++
      }
      // A zero UV or position can be legitimate. A zero normal cannot.
      attributesReport[name]={count:a.count,nonfinite,zeroVectors,countMismatch:a.count!==position.count}
    }
    const points=Array.from({length:position.count},(_,i)=>{
      const v=new Vector3().fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld)
      if(v.toArray().every(Number.isFinite))return v
      nonfinitePositions++
    })
    const count=index?.count??points.length
    const face=[],ab=new Vector3(),ac=new Vector3()
    for(let i=0;i<count;i++){
      const k=index?index.getX(i):i
      if(!Number.isInteger(k)||k<0||k>=points.length)invalidIndices++
      const v=points[k]
      if(v)bounds.expandByPoint(v)
      face[i%3]=v
      if(i%3!==2||!face.every(Boolean))continue
      const [a,b,c]=face
      if(ab.subVectors(b,a).cross(ac.subVectors(c,a)).lengthSq()===0)zeroArea++
    }
    triangles+=Math.floor(count/3)
    parts.push({mesh:mesh.name,triangles:Math.floor(count/3),trailingIndices:count%3,
      normals:!!attributes.normal,uv:!!attributes.uv,attributes:attributesReport})
  })
  if(!parts.length)throw Error('No triangle meshes under '+root.name)
  return {node:root.userData.name||root.name,triangles,materials:materials.size,zeroArea,invalidIndices,nonfinitePositions,
    bounds:bounds.isEmpty()?null:{min:bounds.min.toArray(),max:bounds.max.toArray()},
    floorOffset:bounds.isEmpty()?null:bounds.min.y,pivot:root.getWorldPosition(new Vector3()).toArray(),parts}
}

export async function audit(file,names=[]){
  const data=await readFile(file)
  if(data.toString('ascii',0,4)!=='glTF')throw Error('Expected GLB bytes, check Git LFS: '+file)
  const manager=new LoadingManager()
  manager.setURLModifier(()=>{throw Error('External resources are disabled')})
  const loader=new GLTFLoader(manager)
  loader.register(parser=>({
    name:'geometryAudit',
    beforeRoot(){
      // Skip texture decoding and shader setup while retaining material slots.
      if(parser.json.materials)parser.json.materials=parser.json.materials.map(()=>({}))
    }
  }))
  const {scene}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
  if(!names.length)return [measure(scene)]
  return names.map(name=>{
    const hits=[]
    scene.traverse(n=>{if([n.name,n.userData.name,n.userData.model].includes(name))hits.push(n)})
    if(hits.length!==1)throw Error('Expected one node for '+name+', found '+hits.length)
    return measure(hits[0])
  })
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2),file=args.shift()
  const names=[]
  while(args.length){
    if(args.shift()!=='--node'||!args.length)throw Error('Usage: mesh-audit.mjs [file.glb [--node NAME]...]')
    names.push(args.shift())
  }
  const results=file?await audit(file,names):await audit(new URL('../scenery/loop.glb',import.meta.url),['mab_milktooth','seam_stalker'])
  console.log(JSON.stringify(results,null,2))
}

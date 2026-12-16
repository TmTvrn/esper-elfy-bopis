// Each group of repeated carton logos or toy casts shares an instanced draw.
import { InstancedMesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { shardling } from './shardling.js'
import { sheets } from './brand-sheets.js'

export async function addCollectibles(scene,accents,track,paint){
  const stamp=new Object3D()
  function batch(name,geometry,material,items,aspect,maxDistance){
    if(!items.length)throw Error('Unused wall asset '+name)
    const mesh=new InstancedMesh(geometry,material,items.length)
    mesh.name=name
    items.forEach(({x,y,z,ry,w,h,size},i)=>{
      stamp.position.set(x,y,z)
      stamp.rotation.set(0,ry,0)
      if(size)stamp.scale.setScalar(size)
      else{
        const width=Math.min(w,aspect*h)
        stamp.scale.set(width,width/aspect,1)
      }
      stamp.updateMatrix()
      mesh.setMatrixAt(i,stamp.matrix)
    })
    mesh.matrixAutoUpdate=false
    scene.add(mesh)
    track(mesh,maxDistance)
  }
  const crystal=shardling()
  batch('shardling',crystal.geometry,crystal.material,accents.filter(p=>p.model==='shardling'))

  async function figures(){
    const file=new URL('../scenery/collectibles.glb?v=3',import.meta.url)
    const {scene:toys}=await new GLTFLoader().loadAsync(file.href)
    const vinyl=new MeshLambertMaterial({vertexColors:true,emissive:0x110e21})
    const painted=new MeshBasicMaterial({vertexColors:true})
    const clear=new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
    for(const toy of toys.children){
      const {model,baked,glass}=toy.userData
      const items=accents.filter(p=>p.model===model)
      if(!baked){
        const g=toy.geometry.toNonIndexed()
        g.computeVertexNormals()
        batch(model,g,vinyl,items)
        continue
      }
      // Keep the landmarks visible across the hall. The little loose casts
      // can disappear at distance without losing the silhouette of the display.
      for(const small of [false,true]){
        const group=items.filter(p=>(p.size<.8)===small)
        if(group.length)batch(toy.name,toy.geometry,glass?clear:painted,group,null,small?16:Infinity)
      }
    }
    paint?.()
  }
  async function sheet([id,regions]){
    const map=await new TextureLoader().loadAsync(new URL('../prints/'+id+'.webp',import.meta.url).href)
    map.colorSpace=SRGBColorSpace
    map.anisotropy=4
    const ink=new MeshBasicMaterial({map,alphaTest:.46,alphaToCoverage:true})
    const {width,height}=map.image
    for(const [name,[top,bottom]] of Object.entries(regions)){
      const plane=new PlaneGeometry(),uv=plane.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setY(i,1-(uv.getY(i)?top:bottom)/height)
      // A brand can span a wall and a distant island. Cull the two
      // fixtures separately while sharing their geometry and material.
      const signs=accents.filter(p=>p.logo===name)
      if(!signs.length)throw Error('Unused sign '+name)
      for(const group of Map.groupBy(signs,p=>p.display).values()){
        batch(name,plane,ink,group,width/(bottom-top))
      }
    }
    paint?.()
  }
  await Promise.all([figures(),...sheets.map(sheet)])
}

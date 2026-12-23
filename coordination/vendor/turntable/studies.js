import {LoadingManager} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createLights} from '../../../archive/gray-store/src/render/lights.js'
import {approved} from '../../../art-source/shelf-atlas/display-lab/floor/cabinet-casts.js'
import {finishCast} from '../../../art-source/shelf-atlas/display-lab/floor/cast-finish.js'

// Match the hall's warm key light and cool fill. The original packed
// figures already have their lighting baked into their vertex colors.
export function shopLights(environment){
  const lights=createLights(environment)
  lights.children[0].color.set('#fff1eb')
  lights.getObjectByName('Sun').color.set('#ffe1ac')
  lights.getObjectByName('Fill').color.set('#bcdcff')
  return lights
}

export function decode(base64){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(base64)
  const text=atob(base64),bytes=new Uint8Array(text.length)
  for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i)
  return bytes
}

// GLTFLoader uses blob URLs to decode embedded images. Keep file, HTTP
// and other external paths unavailable even when opened from a local file.
const manager=new LoadingManager().setURLModifier(url=>{
  if(!url.startsWith('blob:'))throw Error('Only embedded textures are supported')
  return url
})
const loader=new GLTFLoader(manager)

// AO, roughness and metalness can share both a texture and an ImageBitmap.
// Releasing the WebGL texture alone would leave the source bitmap alive.
export function release(root){
  const materials=new Set(),textures=new Set(),images=new Set()
  root.traverse(mesh=>{
    if(!mesh.isMesh)return
    mesh.geometry.dispose()
    materials.add(mesh.material)
  })
  for(const material of materials){
    for(const value of Object.values(material))if(value?.isTexture)textures.add(value)
    material.dispose()
  }
  for(const texture of textures){
    images.add(texture.image)
    texture.dispose()
  }
  for(const image of images)image?.close?.()
}

export async function readStudy({id,recast}){
  const bytes=decode(document.getElementById('model-'+id).textContent)
  const {scene}=await loader.parseAsync(bytes.buffer,'')
  try{
    const mesh=scene.getObjectByName(id)
    if(!mesh?.isMesh||mesh.userData.model!==id)throw Error('Unexpected cast for '+id)
    const {geometry,material}=mesh
    if(!material.map||!material.normalMap||!material.roughnessMap)throw Error('Missing textures for '+id)
    finishCast(id,approved[id],geometry,material)
    if(geometry.index.count!==3*recast.triangles||geometry.attributes.position.count!==recast.vertices){
      throw Error('The displayed mesh differs from the reviewed cast for '+id)
    }
    return mesh
  }catch(error){
    release(scene)
    throw error
  }
}

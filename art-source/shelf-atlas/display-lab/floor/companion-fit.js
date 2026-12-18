// A companion's parts have one pivot. Validate the whole replacement
// before exposing any of it to the floor, the reticle or the turntable.
import {Group} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {layeredCasts} from './companion-casts.js'

async function readTier(path,original){
  const {scene}=await new GLTFLoader().loadAsync(new URL('../'+path,import.meta.url).href)
  if(scene.children.length!==original.length)throw Error('Incomplete companion in '+path)
  return original.map(part=>{
    const node=scene.children.find(o=>o.name===part.name)
    const {model,glass}=part.userData
    if(!node?.isMesh || node.children.length || node.userData.model!==model ||
        !node.userData.baked || node.userData.glass!==glass || !node.matrix.equals(part.matrix)){
      throw Error('Unmatched part '+part.name+' in '+path)
    }
    const {index,attributes:{position,color}}=node.geometry
    if(!index?.count || index.count%3 || !position?.count || position.count!==color?.count ||
      position.itemSize!==3 || !position.normalized || !(position.array instanceof Int16Array) ||
      color.itemSize!==4 || !color.normalized || !(color.array instanceof Uint8Array)){
      throw Error('Invalid vertex data in '+path)
    }
    return node
  })
}

async function optionalTier(path,original){
  try{return await readTier(path,original)}
  catch(error){
    console.warn('Using packed companion for '+path,error)
    return original
  }
}

export async function mountCompanions({toys,byModel,installed,scene,batch,animate,track,inspection,painted,clear}){
  const mounted=new Set()
  async function mount([model,files]){
    const items=byModel.get(model)
    if(!items?.length)return
    // Retain only the matching geometry and roles for the lazy fallback,
    // without retaining the entire scenery pack through a mesh's parent.
    const original=toys.children.filter(o=>o.userData.model===model)
      .map(({name,userData,matrix,geometry})=>({name,userData,matrix,geometry}))
    if(!original.length)return
    original.sort((a,b)=>Number(a.userData.glass)-Number(b.userData.glass))
    const material=node=>node.userData.glass?clear:painted
    const parts=installed.includes(model)?await optionalTier(files.shelf,original):original
    if(parts!==original&&files.full)inspection?.detail?.(model,async()=>{
      const close=await optionalTier(files.full,original)
      return close.map(node=>[node.geometry,material(node)])
    })
    // The working train and its two souvenirs use the same edition.
    // Only stationary copies participate in picking and instancing.
    for(const p of items)if(p.motion){
      for(const node of parts)animate(model,p,node.geometry,material(node),node.userData.glass)
    }
    // One shared matrix buffer per display. The occlusion test sees the
    // outside of the complete toy even at a grazing angle behind a shelf.
    for(const display of Map.groupBy(items.filter(p=>!p.motion),p=>p.display??p.stop).values()){
      for(const [small,copies] of Map.groupBy(display,p=>p.size<.8)){
        const root=new Group()
        root.name=model+' display'
        for(const node of parts)batch(node.name,node.geometry,material(node),copies,null,null,root)
        scene.add(root)
        track(root,small?16:Infinity,.01)
      }
    }
    mounted.add(model)
  }
  await Promise.all(Object.entries(layeredCasts).map(mount))
  return mounted
}

// Each group of repeated carton logos or toy casts shares an instanced draw.
import { packGrins } from './grins-fitted.js'
import { liftDeck } from './rotors.js'
import { loopPose } from './clockwork.js'
import { Mesh, InstancedMesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { castGeometry } from './drippet.js'
import { shardling } from './shardling.js'
import { packs } from './cast-packs.js'
import { approved, cabinetCasts, cabinetPair, studyPath } from './cabinet-casts.js'
import { finishCast } from './cast-finish.js'
import { mountCompanions } from './companion-fit.js'
import { studyQueue } from './study-queue.js'
import { sheets } from './brand-sheets.js'

// The approved casts carry hundreds of opaque RGB maps. Keeping every
// ImageBitmap decoded occupies several GB even before a visitor reaches
// those aisles. Let the browser reclaim decoded pixels between uploads.
// Setting the parser's loader also covers the lossless EXT_texture_webp
// cache. GLTFLoader still handles sampler, orientation and color space,
// and waits for all images before exposing the mesh to the store.
function studyPrints(parser){
  return {
    name:'StudyPrints',
    beforeRoot(){
      parser.textureLoader=new TextureLoader(parser.options.manager)
    }
  }
}

// Mount everything that arrived, log each failure, then reject so that
// floorQA and the caller still see the loss. No automatic retry.
export function settle(label,results){
  const errors=results.filter(r=>r.status==='rejected').map(r=>r.reason)
  for(const error of errors)console.warn(label+' failed',error)
  if(errors.length>1)throw new AggregateError(errors,errors.length+' '+label+' loads failed')
  if(errors.length)throw errors[0]
}

// The returned promise settles once the whole store is installed. Its
// `ready` promise resolves as soon as the deep-linked `toy` is in place
// (or the store has settled), so the visit need not wait on every study.
export function addCollectibles(scene,accents,track,paint,moving,inspection,cast,camera,toy){
  let done
  const ready=new Promise(resolve=>{done=resolve})
  const all=collect(scene,accents,track,paint,moving,inspection,cast,camera,toy,done)
  all.then(done,done)
  return Object.assign(all,{ready})
}

async function collect(scene,accents,track,paint,moving,inspection,cast,camera,toy,ready){
  const originalCast=cast==='original'
  const installed=document.querySelector('meta[name="lab-toys"]')?.content.split(',')
  const companions=originalCast?[]:document.querySelector('meta[name="lab-companions"]')?.content.split(',')??[]
  const pair=cabinetPair(cast,document.querySelector('meta[name="lab-cabinet"]')?.content==='neon3',installed)
  const mounts=new Map()
  async function loadStudy(model){
    const file=pair[model]
    const url=new URL('../'+studyPath(file),import.meta.url)
    try{
      const loader=new GLTFLoader()
      if(approved[model]===file)loader.register(studyPrints)
      const {scene}=await loader.loadAsync(url.href)
      const study=scene.getObjectByName(model)
      if(!study?.isMesh)throw Error('No matching mesh in '+file)
      finishCast(model,file,study.geometry,study.material,cast)
      return study
    }catch(error){
      // A selective checkout can change after the server listed the files.
      // Keep both original parts. Explicit comparisons must fail visibly.
      if(cast)throw error
      console.warn('Using packed figure for '+model,error)
      return null
    }
  }
  const stamp=new Object3D()
  function batch(name,geometry,material,items,aspect,maxDistance,root){
    if(!items.length)throw Error('Unused wall asset '+name)
    const mesh=new InstancedMesh(geometry,material,items.length)
    mesh.name=name
    if(root?.children.length)mesh.instanceMatrix=root.children[0].instanceMatrix
    else items.forEach(({x,y,z,ry,w,h,size},i)=>{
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
    if(root)root.add(mesh)
    else{
      scene.add(mesh)
      track(mesh,maxDistance,items[0].model ? .01 : undefined)
    }
    if(items[0].model)inspection?.register(mesh,items[0].model,items)
  }
  // A brand or figure can span a wall and a distant island. Cull the
  // fixtures separately while sharing their geometry and material.
  function byDisplay(name,geometry,material,items,aspect,maxDistance){
    if(!items.length)throw Error('Unused display asset '+name)
    for(const group of Map.groupBy(items,p=>p.display??p.stop).values()){
      batch(name,geometry,material,group,aspect,maxDistance)
    }
  }
  function animate(model,p,geometry,material,glass){
    const mesh=new Mesh(geometry,material)
    mesh.scale.setScalar(p.size)
    mesh.name=model
    if(p.motion.lift&&!glass)liftDeck(mesh)
    const pose=time=>loopPose(mesh,p,time)
    pose(0)
    moving.push(pose)
    scene.add(mesh)
    track(mesh,undefined,p.motion.lift??(2*p.motion.radius+p.size))
  }
  const crystal=shardling()
  batch('shardling',crystal.geometry,crystal.material,accents.filter(p=>p.model==='shardling'))

  const byModel=Map.groupBy(accents.filter(p=>p.model),p=>p.model)
  async function figures(pack){
    const file=new URL('../scenery/'+pack+'.glb?v=10',import.meta.url)
    const {scene:toys}=await new GLTFLoader().loadAsync(file.href)
    const vinyl=new MeshLambertMaterial({vertexColors:true,emissive:0x110e21})
    const painted=new MeshBasicMaterial({vertexColors:true})
    const clear=new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
    const mounted=await mountCompanions({toys,byModel,installed:companions,scene,batch,animate,track,inspection,painted,clear})
    for(const toy of toys.children){
      const {model}=toy.userData
      if(mounted.has(model))continue
      // Resolve the replacement once for all packs, copies and shells.
      // Unrelated packed figures need not wait on a distant sculpture.
      if(pair&&Object.hasOwn(pair,model)){
        if(!mounts.has(model))mounts.set(model,[])
        mounts.get(model).push(study=>place(toy,study))
      }else place(toy)
    }
    function place(toy,study){
      const {model,baked,glass}=toy.userData
      if(study&&glass)return
      const geometry=study?.geometry??castGeometry(toy,originalCast)
      if(geometry===null)return
      const material=study?.material??(glass?clear:painted)
      const placements=byModel.get(model)??[]
      const items=placements.filter(p=>!p.motion)
      if(!glass)packGrins(scene,track,model,geometry,items)
      for(const p of placements)if(p.motion)animate(model,p,geometry,material,glass)
      if(!baked){
        const g=geometry.toNonIndexed()
        g.computeVertexNormals()
        batch(model,g,vinyl,items)
        return
      }
      // Keep the landmarks visible across the hall. The little loose casts
      // can disappear at distance without losing the silhouette of the display.
      for(const small of [false,true]){
        const group=items.filter(p=>(p.size<.8)===small)
        if(group.length)byDisplay(toy.name,geometry,material,group,null,small?16:Infinity)
      }
    }
    paint?.()
  }
  async function gallery(){
    const loaded=await Promise.allSettled(packs.map(figures))
    if(!mounts.has(toy))ready()
    if(mounts.size)await deferred()
    settle('Figure pack',loaded)
  }
  async function deferred(){
    const heroes=Object.keys(cabinetCasts.zero)
    const coupled=heroes.every(id=>mounts.has(id))
    const groups=[]
    for(const id of mounts.keys()){
      if(!coupled||!heroes.includes(id))groups.push([id])
      else if(id===heroes[0])groups.push(heroes)
    }
    await studyQueue(groups,byModel,camera,async ids=>{
      // Install both Cabinet heroes together, or use both packed parts
      // if a file disappeared between a server listing and the request.
      const parts=await Promise.all(ids.map(loadStudy))
      const complete=parts.every(Boolean)
      ids.forEach((id,i)=>{
        for(const place of mounts.get(id))place(complete?parts[i]:null)
        mounts.delete(id)
      })
      if(ids.includes(toy))ready()
    },paint,toy)
    paint?.()
  }
  async function sheet([id,regions]){
    const map=await new TextureLoader().loadAsync(new URL('../prints/'+id+'.webp',import.meta.url).href)
    map.colorSpace=SRGBColorSpace
    map.anisotropy=4
    const ink=new MeshBasicMaterial({map,alphaTest:.46,alphaToCoverage:true})
    const {width,height}=map.image
    for(const [name,[top,bottom]] of Object.entries(regions)){
      const copies=accents.filter(p=>p.logo===name)
      if(!copies.length)continue
      const plane=new PlaneGeometry(),uv=plane.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setY(i,1-(uv.getY(i)?top:bottom)/height)
      byDisplay(name,plane,ink,copies,width/(bottom-top))
    }
    paint?.()
  }
  const [shop,...prints]=await Promise.allSettled([gallery(),...sheets.map(sheet)])
  settle('Brand sheet',prints)
  if(shop.status==='rejected')throw shop.reason
}

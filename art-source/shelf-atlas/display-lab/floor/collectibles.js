// Each group of repeated carton logos or toy casts shares an instanced draw.
import { liftDeck } from './rotors.js'
import { loopPose } from './clockwork.js'
import { Mesh, InstancedMesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { castGeometry } from './drippet.js'
import { shardling } from './shardling.js'
import { packs } from './cast-packs.js'
import { batch5, cabinetCasts, cabinetPair, gallery, vendorSculpts, vendorSculpts2 } from './cabinet-casts.js'
import { finishSculpt } from './batch-five.js'
import { finishGallery } from './gallery-finish.js'
import { finishVendorSculpt } from './vendor-sculpt-finish.js'
import { finishVendorSculpt2 } from './vendor-sculpt-2-finish.js'
import { sheets } from './brand-sheets.js'

export async function addCollectibles(scene,accents,track,paint,moving,inspection,cast){
  const originalCast=cast==='original'
  const installed=document.querySelector('meta[name="lab-toys"]')?.content.split(',')
  const pair=cabinetPair(cast,document.querySelector('meta[name="lab-cabinet"]')?.content==='neon3',installed)
  const studies=new Map()
  async function loadStudy(model){
    const file=pair[model]
    const url=new URL('../studies/neon/'+file,import.meta.url)
    try{
      const {scene}=await new GLTFLoader().loadAsync(url.href)
      const study=scene.getObjectByName(model)
      if(!study?.isMesh)throw Error('No matching mesh in '+file)
      if(file===batch5[model]&&cast!=='batch5')finishSculpt(model,study.geometry,study.material)
      if(file===gallery[model]&&cast!=='gallery')finishGallery(model,study.geometry,study.material)
      if(file===vendorSculpts[model]&&cast!=='vendor')finishVendorSculpt(model,study.geometry,study.material)
      if(file===vendorSculpts2[model]&&cast!=='vendor2')finishVendorSculpt2(model,study.geometry,study.material)
      return study
    }catch(error){
      // A selective checkout can change after the server listed the files.
      // Keep both original parts. Explicit comparisons must fail visibly.
      if(cast)throw error
      console.warn('Using packed figure for '+model,error)
      return null
    }
  }
  // Keep the Cabinet pair matched even if a file disappears mid-load.
  const heroes=Object.keys(cabinetCasts.zero)
  if(!cast&&pair&&heroes.every(id=>Object.hasOwn(pair,id))){
    const both=Promise.all(heroes.map(loadStudy))
    heroes.forEach((id,i)=>studies.set(id,both.then(parts=>parts.every(Boolean)?parts[i]:null)))
  }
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
    track(mesh,maxDistance,items[0].model ? .01 : undefined)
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
  const crystal=shardling()
  batch('shardling',crystal.geometry,crystal.material,accents.filter(p=>p.model==='shardling'))

  const byModel=Map.groupBy(accents.filter(p=>p.model),p=>p.model)
  async function figures(pack){
    const file=new URL('../scenery/'+pack+'.glb?v=10',import.meta.url)
    const {scene:toys}=await new GLTFLoader().loadAsync(file.href)
    const vinyl=new MeshLambertMaterial({vertexColors:true,emissive:0x110e21})
    const painted=new MeshBasicMaterial({vertexColors:true})
    const clear=new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
    for(const toy of toys.children){
      const {model,baked,glass}=toy.userData
      // The body and its translucent shell carry the same model ID. Resolve
      // one replacement regardless of part order, before either drawing path.
      let study
      if(pair&&Object.hasOwn(pair,model)){
        if(!studies.has(model))studies.set(model,loadStudy(model))
        study=await studies.get(model)
        if(study&&glass)continue
      }
      const geometry=study?.geometry??castGeometry(toy,originalCast)
      const material=study?.material??(glass?clear:painted)
      const placements=byModel.get(model)??[]
      const items=placements.filter(p=>!p.motion)
      for(const p of placements)if(p.motion){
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
      if(!baked){
        const g=geometry.toNonIndexed()
        g.computeVertexNormals()
        batch(model,g,vinyl,items)
        continue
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
  await Promise.all([...packs.map(figures),...sheets.map(sheet)])
}

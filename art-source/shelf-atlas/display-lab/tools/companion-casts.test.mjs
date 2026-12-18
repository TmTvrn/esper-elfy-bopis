import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {tour} from '../floor/tour.js'
import {cartEye} from '../floor/shot-framing.js'
import {inspectionTarget,nearestExhibit} from '../floor/inspect.js'
import {companionCasts} from '../floor/companion-casts.js'

const hook=registerHooks({resolve(id,ctx,next){
  const file=id==='three'?'build/three.module.js':id==='three/addons/loaders/GLTFLoader.js'?'examples/jsm/loaders/GLTFLoader.js':null
  if(file)return {url:new URL('../../../../game/node_modules/three/'+file,import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {addCollectibles}=await import('../floor/collectibles.js')
const {createAim}=await import('../floor/figure-aim.js')
const {createPreview}=await import('../floor/figure-preview.js')
hook.deregister()

const quib='pilot_quib_3d',oracle='snowglobe_oracle_3d',soak='the_soak_3d'
const locations={
  [quib]:['front24','robotShop'],[oracle]:['icebox'],[soak]:['bath'],
  saint_rime_3d:['icebox'],eclipse_heart_3d:['starclock']
}
const models=Object.keys(companionCasts)
const read=path=>readFileSync(new URL('../'+path,import.meta.url))
const parse=data=>new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
const hash=data=>createHash('sha256').update(data).digest('hex')
const triangles=nodes=>nodes.reduce((n,o)=>n+o.geometry.index.count/3,0)
const {accents,extras}=buildFloor()
const packs=new Map(),casts=new Map()
for(const model of models){
  const files=companionCasts[model]
  const metrics=JSON.parse(read(files.shelf.replace(/shelf.glb$/,'metrics.json')))
  // Trill replaces only the little float inside an already repaired dome.
  // Follow that edition back to the archive and check both source tiers.
  if(metrics.sites)locations[model]=metrics.sites.filter(s=>s.pickable).map(s=>s.key)
  const originalRecord=model===soak?
    JSON.parse(read('studies/astra/local-sculpts/companions/the_soak_3d/metrics.json')):metrics
  const {pack}=originalRecord
  if(!packs.has(pack)){
    const data=read('scenery/'+pack+'.glb')
    const {scene}=await parse(data)
    packs.set(pack,{sha256:hash(data),nodes:scene.children.filter(o=>models.includes(o.userData.model))})
  }
  const original=packs.get(pack).nodes.filter(o=>o.userData.model===model)
  const cast={metrics,original}
  for(const tier of ['shelf','full']){
    const {scene}=await parse(read(files[tier]))
    cast[tier]=scene.children
  }
  casts.set(model,cast)
  test(model+' matches the recorded repair and keeps the pack’s roles and pivot',()=>{
    assert.equal(metrics.id,model)
    assert.equal(packs.get(pack).sha256,originalRecord.packSHA256)
    const {packedSource,archiveCleanup}=originalRecord
    assert.equal(triangles(original),(packedSource??originalRecord.original).triangles)
    if(packedSource){
      // A packed node may contain collapsed faces. Audit the difference
      // rather than equating the archived mesh to the original index buffer.
      assert.equal(packedSource.indices,triangles(original)*3)
      assert.equal(packedSource.vertices,original.reduce((sum,o)=>sum+o.geometry.attributes.position.count,0))
      const {collapsedRemoved,duplicateFacesRemoved}=archiveCleanup
      assert.equal(packedSource.triangles-collapsedRemoved-duplicateFacesRemoved,originalRecord.original.triangles)
    }
    for(const tier of ['shelf','full']){
      if(model===soak){
        assert.equal(metrics.variant,'Trill')
        assert.equal(originalRecord[tier].sha256,metrics[tier].source)
        const {inserted,removed}=metrics[tier]
        assert.equal(originalRecord[tier].triangles-removed+inserted,metrics[tier].triangles)
      }
      assert.equal(hash(read(files[tier])),metrics[tier].sha256)
      assert.equal(triangles(cast[tier]),metrics[tier].triangles)
      assert.deepEqual(cast[tier].map(o=>o.userData),original.map(o=>o.userData))
      for(const [i,node] of cast[tier].entries()){
        assert.ok(node.matrix.equals(original[i].matrix))
        const {position,color}=node.geometry.attributes
        assert.ok(position.normalized&&position.array instanceof Int16Array)
        assert.ok(color.normalized&&color.array instanceof Uint8Array)
        assert.equal(color.itemSize,4)
      }
    }
  })
}

test('Quib has original opaque vertices and pilot colors plus low-alpha air in both tiers',()=>{
  const {original,shelf,full}=casts.get(quib)
  const [pilot]=original
  for(const [body,shell] of [shelf,full]){
    const {attributes,index}=body.geometry
    assert.deepEqual(index.array,pilot.geometry.index.array)
    for(const k of ['position','color'])assert.deepEqual(attributes[k].array,pilot.geometry.attributes[k].array)
    const {color}=shell.geometry.attributes
    const air=Array.from({length:color.count},(_,i)=>color.getW(i)*255).filter(n=>n===55)
    assert.ok(air.length>=100)
  }
})

for(const model of [oracle,soak])test(model+' exposes the contents through the near wall',()=>{
  const {shelf,full}=casts.get(model)
  for(const tier of [shelf,full]){
    // The first surface of each part is the wall, ahead of snow and eyes.
    for(const node of tier){
      const g=node.geometry, {position}=g.attributes
      g.computeBoundingBox()
      const center=g.boundingBox.getCenter(new T.Vector3())
      const v=i=>new T.Vector3().fromBufferAttribute(position,g.index.getX(i))
      for(let i=0;i<120*3;i+=3){
        const face=new T.Triangle(v(i),v(i+1),v(i+2))
        const normal=face.getNormal(new T.Vector3())
        const outward=face.getMidpoint(new T.Vector3()).sub(center).normalize()
        assert.ok(normal.dot(outward)*(node.userData.glass?1:-1)>.3)
      }
    }
  }
})

function mockServer(t){
  const server={installed:models,requests:[]}
  globalThis.document={querySelector:key=>({content:key.includes('lab-companions')?server.installed.join(','):''})}
  t.after(()=>{delete globalThis.document})
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:1,height:1}))
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    const scene=new T.Scene()
    for(const [pack,{nodes}] of packs)if(url.includes('/'+pack+'.glb')){
      for(const node of nodes.toReversed())scene.add(node.clone())
    }
    for(const model of models)for(const [tier,file] of Object.entries(companionCasts[model])){
      if(!url.endsWith(file))continue
      server.requests.push(file)
      if(file===server.offline)throw Error('Removed card')
      for(const part of casts.get(model)[tier].toReversed())scene.add(part.clone())
      if(file===server.truncate)scene.children.pop()
      if(file===server.offset)scene.children[0].matrix.makeTranslation(0,.01,0)
    }
    return {scene}
  })
  return server
}

async function store(cast){
  const scene=new T.Scene(),aim=createAim(extras),details=new Map(),pickup=[],tracked=[]
  const inspection={
    register(mesh,model,items){
      if(!models.includes(model))return
      aim.register(mesh,model,items)
      pickup.push(mesh)
    },
    detail:(model,load)=>details.set(model,load)
  }
  const moving=[]
  await addCollectibles(scene,accents,node=>tracked.push(node),null,moving,inspection,cast)
  return {scene,aim,details,pickup,tracked,moving}
}

function checkMaterial(m,glass){
  assert.ok(m.isMeshBasicMaterial&&m.vertexColors)
  assert.equal(m.side,T.FrontSide)
  assert.equal(m.depthTest,true)
  assert.equal(m.depthWrite,!glass)
  assert.equal(m.transparent,glass)
  assert.equal(m.blending,T.NormalBlending)
}

test('all shelf casts retain shared placement transforms, exact aim and lazy hand geometry',async t=>{
  const server=mockServer(t)
  const {scene,aim,details,pickup,tracked}=await store()
  assert.deepEqual(server.requests.toSorted(),models.map(m=>companionCasts[m].shelf).sort())
  let total=0
  for(const model of models){
    const {shelf,full}=casts.get(model)
    const roots=scene.children.filter(o=>o.name===model+' display')
    assert.ok(roots.length)
    assert.equal(roots.reduce((n,root)=>n+root.children[0].count,0),accents.filter(p=>p.model===model&&!p.motion).length)
    for(const root of roots){
      assert.ok(tracked.includes(root))
      assert.equal(root.children.length,shelf.length)
      for(const [i,mesh] of root.children.entries()){
        assert.ok(pickup.includes(mesh))
        assert.equal(mesh.instanceMatrix,root.children[0].instanceMatrix)
        assert.equal(mesh.geometry,shelf[i].geometry)
        checkMaterial(mesh.material,shelf[i].userData.glass)
      }
    }
    total+=triangles(roots[0].children)
    for(const key of locations[model])for(const eye of [cartEye,PLAYER.eyeHeight]){
      const stop=tour.find(s=>s.key===key)
      const angle=aim.focus(stop,model,eye,(view,hit)=>{
        return nearestExhibit(inspectionTarget(extras,view,eye,true),hit)===hit
      })
      assert.ok(angle,model+' is reachable at '+key+' with eye height '+eye)
      const view={...stop,...angle}
      assert.equal(aim.hit(view,eye)?.model,model)
      for(const root of roots)root.visible=false
      assert.notEqual(aim.hit(view,eye)?.model,model)
      for(const root of roots)root.visible=true
    }
    const parts=await details.get(model)()
    assert.equal(parts.length,full.length)
    for(const [i,[geometry,material]] of parts.entries()){
      assert.equal(geometry,full[i].geometry)
      checkMaterial(material,full[i].userData.glass)
    }
  }
  assert.equal(total,models.reduce((n,id)=>n+casts.get(id).metrics.shelf.triangles,0))
  assert.equal(server.requests.length,2*models.length)
})

test('the running engine keeps its path and shares the two souvenirs’ shelf cast',async t=>{
  const id='ouroboros_engine_3d'
  mockServer(t)
  const [active,archive]=await Promise.all([store(),store('original')])
  const running=active.scene.getObjectByName(id),reference=archive.scene.getObjectByName(id)
  assert.equal(running.geometry,casts.get(id).shelf[0].geometry)
  assert.equal(reference.geometry,casts.get(id).original[0].geometry)
  assert.ok(active.tracked.includes(running))
  assert.ok(!active.pickup.includes(running))
  const souvenirs=active.scene.getObjectByName(id+' display').children[0]
  assert.equal(souvenirs.count,2)
  assert.equal(running.geometry,souvenirs.geometry)
  const start=running.position.clone()
  for(const time of [0,1,4,9]){
    for(const view of [active,archive])for(const update of view.moving)update(time)
    assert.ok(running.position.equals(reference.position))
    assert.ok(running.quaternion.equals(reference.quaternion))
  }
  assert.ok(running.position.distanceTo(start)>.1)
})

test('packed and sparse installs stay offline, a broken hand or shelf falls back as a unit',async t=>{
  const server=mockServer(t),files=companionCasts[quib]
  const warning=t.mock.method(console,'warn',()=>{})
  for(const mode of ['original',null]){
    if(!mode)server.installed=[]
    const {details,scene}=await store(mode)
    assert.equal(details.size,0)
    assert.equal(server.requests.length,0)
    for(const model of models){
      const root=scene.getObjectByName(model+' display')
      assert.equal(triangles(root.children),triangles(casts.get(model).original))
    }
  }
  server.installed=[quib]
  for(const fail of ['offline','truncate','offset']){
    for(const tier of ['shelf','full']){
      server[fail]=files[tier]
      const {scene,details}=await store()
      const {original,shelf}=casts.get(quib)
      const root=scene.getObjectByName(quib+' display')
      const expected=tier==='shelf'?original:shelf
      assert.equal(root.children.length,2)
      for(const [i,mesh] of root.children.entries())assert.equal(mesh.geometry,expected[i].geometry)
      if(tier==='shelf')assert.equal(details.size,0)
      else{
        const parts=await details.get(quib)()
        assert.equal(parts.length,2)
        for(const [i,[geometry]] of parts.entries())assert.equal(geometry,original[i].geometry)
      }
      delete server[fail]
    }
  }
  assert.equal(warning.mock.callCount(),6)
})

test('losing one liner preserves the other installed companions in the same pack',async t=>{
  const server=mockServer(t)
  server.truncate=companionCasts[oracle].shelf
  t.mock.method(console,'warn',()=>{})
  const {scene,details}=await store()
  assert.equal(details.size,models.length-1)
  for(const model of models){
    const root=scene.getObjectByName(model+' display')
    const expected=casts.get(model)[model===oracle?'original':'shelf']
    assert.equal(details.has(model),model!==oracle)
    for(const [i,mesh] of root.children.entries())assert.equal(mesh.geometry,expected[i].geometry)
  }
})

test('a delayed first pickup keeps its turn, then yields the canvas when dismissed',async()=>{
  const frames=[]
  const renderer={
    xr:{enabled:false},autoClear:true,info:{render:{}},
    getRenderTarget(){},getActiveCubeFace(){},getActiveMipmapLevel(){},getClearColor(){},getClearAlpha(){},
    setRenderTarget(){},setClearColor(){},clear(){},readRenderTargetPixels(){},
    render(scene){
      const figure=scene.children[0]
      frames.push([triangles(figure.children),figure.rotation.y])
    }
  }
  const canvas={getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}})}
  for(const leave of [false,true]){
    frames.length=0
    const preview=createPreview(renderer), {shelf,full}=casts.get(quib)
    const pending=Promise.withResolvers()
    let count=0
    for(const part of shelf)preview.register(part,quib)
    preview.detail(quib,()=>{count++;return pending.promise})
    assert.ok(preview.draw(canvas,quib))
    assert.ok(preview.draw(canvas,quib,1))
    if(leave)preview.dismiss()
    pending.resolve(full.map(p=>[p.geometry,p.material]))
    await pending.promise
    assert.equal(frames.length,leave?2:3)
    assert.equal(frames.at(-1)[0],triangles(leave?shelf:full))
    assert.equal(frames.at(-1)[1],frames[1][1])
    assert.ok(preview.draw(canvas,quib))
    assert.equal(frames.at(-1)[0],triangles(full))
    assert.equal(count,1)
  }
})

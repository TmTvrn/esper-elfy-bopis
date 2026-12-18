import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {approved,cabinetPair,localSculpts,studyPath} from '../floor/cabinet-casts.js'
import {cabinetWall} from '../floor/cabinet-wall.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {tour} from '../floor/tour.js'
import {study} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hook=registerHooks({resolve(id,ctx,next){
  const file=id==='three'?'build/three.module.js':id==='three/addons/loaders/GLTFLoader.js'?'examples/jsm/loaders/GLTFLoader.js':null
  if(file)return {url:new URL('../../../../game/node_modules/three/'+file,import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {addCollectibles}=await import('../floor/collectibles.js')
hook.deregister()

const matron='matron_clutch'
const hashes={
  matron_clutch:'2d6ac6ce5b21f8b2',dame_pitch:'a1bed7d11ac60cd5',granny_tatter:'38ea9c77dfd333ff',
  lank:'99c4ee8d3e342c3e',madam_lining:'929bb9f0359bac6b',murmur:'a43f578e62e7c91a',calla_stare:'68bc4a59ed94c0d1'
}
const {accents}=buildFloor()
const bytes=readFileSync(new URL('../scenery/loop.glb',import.meta.url))
const {scene:loop}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const packed=id=>loop.children.filter(o=>o.userData.model===id)
const vertices=g=>Array.from({length:g.attributes.position.count},(_,i)=>new T.Vector3().fromBufferAttribute(g.attributes.position,i))

test('local comparison keeps the Neon pair and their other neighbors installed',()=>{
  assert.deepEqual(Object.keys(localSculpts).sort(),Object.keys(hashes).sort())
  for(const id in hashes){
    assert.equal(studyPath(approved[id]),'studies/astra/local-sculpts/'+id+'/'+id+'.glb')
    assert.deepEqual(cabinetPair(null,false,[id]),{[id]:approved[id]})
  }
  const neighbors=['mab_milktooth','seam_stalker','stitchmirth']
  const kept=Object.fromEntries(neighbors.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('local',false,neighbors),{...kept,...localSculpts})
})

// The raw vertices sort by coordinate. Use glTF face order to aim through
// individual pupils, the pearl pin and all four knuckles above the shoulder.
function details(id,g,ranges){
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial()),target=new T.Vector3()
  const p=accents.find(a=>a.model===id),stop=tour.find(t=>t.key==='cabinet')
  const points=vertices(g)
  for(const h of [0,cartEye,PLAYER.eyeHeight]){
    if(!h)mesh.rotation.set(.105,-.31,0)
    else{
      mesh.rotation.set(0,p.ry,0)
      mesh.scale.setScalar(p.size)
      mesh.position.set(p.x,p.y,p.z)
    }
    mesh.updateMatrixWorld()
    for(const [first,end] of ranges){
      const box=new T.Box3()
      for(let j=first*3;j<end*3;j++)box.expandByPoint(points[g.index.getX(j)])
      const center=box.getCenter(target).applyMatrix4(mesh.matrixWorld)
      const eye=h?new T.Vector3(stop.x,stop.y+h,stop.z):center.clone().add(new T.Vector3(0,0,2))
      const [hit]=new T.Raycaster(eye,center.sub(eye).normalize()).intersectObject(mesh,false)
      assert.ok(hit?.faceIndex>=first&&hit.faceIndex<end,id+' detail '+first+' hidden at '+(h||'pickup'))
    }
  }
}

function carton(id){
  const skip=()=>{}
  let pose,front
  cabinetWall.build({put:skip,box:skip,ball:skip,label:skip,art:skip,
    logo(key,x,y,z,w,h){if(key==='cabinet')front={x,z:z-.026,header:y-h/2}},
    figure(model,x,y,z,size,yaw){
      if(id===model)pose={size,offset:x-front.x,depth:z-front.z,yaw,opening:front.header-y}
    }
  })
  return pose
}

for(const id of Object.keys(hashes))test(id+' stands on the rim with clear shoulders, skirts and fingertips',async t=>{
  const {g,m,source}=study('local',id,hashes[id])
  assert.deepEqual(Array.from(g.index.array),source.indices)
  assert.equal(m.transparent,false)
  const {enamel}=g.attributes
  assert.equal(enamel.count,source.pos.length)
  for(let j=0;j<g.index.count;j+=3){
    const tag=enamel.getX(g.index.getX(j))
    for(let k=1;k<3;k++)assert.equal(enamel.getX(g.index.getX(j+k)),tag)
  }
  const raw=source.pos.map(v=>new T.Vector3(...v)),fitted=vertices(g)
  // The floating knitter has a single stitch on the rim and both slippers
  // aloft. Keep the standard minimum for the other figures.
  const mount=id==='granny_tatter'?{minimumAnchors:1}:{}
  for(const points of [raw,fitted])await checkMounts(id,'loop',{points,indices:source.indices,includeGlass:true},mount)
  const {size,offset,depth,yaw,opening}=carton(id)
  const pose=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3().setScalar(size)).setPosition(offset,0,depth)
  for(const [edition,points] of [['packed',packed(id).flatMap(o=>vertices(o.geometry))],['Astra',raw],['installed',fitted]]){
    const box=new T.Box3().setFromPoints(points.map(v=>v.clone().applyMatrix4(pose)))
    const gap=-box.max.z
    t.diagnostic(edition+' window clearance '+(gap*1000).toFixed(1)+' mm')
    assert.ok(gap>.025&&box.min.z>-.56)
    assert.ok(box.max.x<.245&&box.min.x>-.245)
    if(['lank','murmur','calla_stare'].includes(id)){
      // Looking down into a lower carton, the top of a head can clear
      // the lid in 3D but still disappear behind the printed header.
      const p=accents.find(a=>a.model===id),stop=tour.find(t=>t.key==='cabinet')
      const distance=p.z+depth-.026-stop.z
      for(const h of [cartEye,PLAYER.eyeHeight]){
        const height=stop.y+h-p.y
        for(const v of points){
          const q=v.clone().applyMatrix4(pose)
          const y=height+(q.y-height)*distance/(distance+.026-q.z)
          assert.ok(y<opening-.01,id+' '+edition+' crown hidden behind carton header')
        }
      }
    }
  }
  // Require a clear band of background between the upturned hand
  // and each of the floating pieces, along the local slope of the hand.
  function airGap([start,end],[first,last],slope){
    const view=new T.Euler(.105,-.31,0)
    const axis=new T.Vector3(Math.sin(slope),Math.cos(slope),0)
    const project=(a,b)=>Array.from(g.index.array.subarray(3*a,3*b),i=>fitted[i].clone().applyEuler(view).dot(axis))
    assert.ok(Math.min(...project(start,end))-Math.max(...project(first,last))>.01)
  }
  if(id==='lank'){
    assert.equal(g.index.count,5912*3)
    const ribs=Array.from({length:5},(_,i)=>[2328+30*i,2358+30*i])
    const pores=Array.from({length:3},(_,i)=>[4592+24*i,4616+24*i])
    details(id,g,[[4116,4152],[4444,4480],...pores,[4664,4694],[4694,4704],...ribs,
      [3170,3270],[5384,5912],[1420,1520],[2044,2144]])
    airGap([5384,5912],[3170,3648],-.25)
  }
  if(id==='madam_lining'){
    assert.equal(g.index.count,8814*3)
    // The twelfth lining stone hangs from the opposite glove.
    const eyes=[2644,2884,3124,3364,3744,3984,4224,4464,4704,4944,5184].map(i=>[i,i+100])
    const fingers=Array.from({length:4},(_,i)=>[5456+30*i,5486+30*i])
    details(id,g,[[7616,7760],[7918,8062],...fingers,[3484,3516],...eyes,[6308,6328],[6458,6558]])
  }
  if(id==='murmur'){
    assert.equal(g.index.count,3*(2518+110*6))
    const fingers=Array.from({length:4},(_,i)=>[2238+70*i,2308+70*i])
    const grains=[2536,2566,2626,2674,2764,2866,2926,2956,3070,3166].map(i=>[i,i+6])
    details(id,g,[[1798,1834],[1882,1918],[2058,2168],...fingers,...grains,[146,234],[470,558]])
    for(const points of [raw,fitted]){
      assert.ok(g.index.array.subarray(146*3,210*3).some(i=>Math.abs(points[i].y)<1e-6))
      assert.ok(g.index.array.subarray(470*3,534*3).every(i=>points[i].y>.05))
    }
  }
  if(id==='calla_stare'){
    assert.equal(g.index.count,5272*3)
    const glints=Array.from({length:5},(_,i)=>[596+78*i,612+78*i])
    const fingers=Array.from({length:4},(_,i)=>[2368+20*i,2388+20*i])
    const face=Array.from({length:8},(_,i)=>[3750+124*i,3814+124*i])
    details(id,g,[...face,[4742,4806],[4806,4870],...glints,[2024,2048],...fingers,
      [4870,4934],[4994,5058],[5118,5182]])
    for(const [start,slope] of [[4870,.4],[4994,.15],[5118,.7]])airGap([start,start+124],[2640,2844],slope)
  }
  if(id===matron){
    assert.equal(size,.475)
    assert.equal(g.index.count,11046*3)
    assert.equal(packed(id).reduce((sum,o)=>sum+o.geometry.index.count,0),11212*3)
    for(let sole=660;sole<1248;sole+=112){
      const underside=g.index.array.subarray(sole*3,(sole+28)*3)
      assert.ok(underside.some(i=>Math.abs(fitted[i].y)<1e-6))
    }
    details(id,g,[[3694,3730],[4148,4184],[7440,7482],[7680,7704],[9840,9864],
      [2100,2136],[10212,10236],[10266,10290],[10320,10344],[10374,10398]])
    // Measure the gap between fingertips perpendicular to the diagonal
    // in the pickup frame. Include the amber wrist and the open palm.
    const view=new T.Matrix4().makeRotationFromEuler(new T.Euler(.105,-.31,0))
    const axis=new T.Vector3(.8,-.6,0)
    function extent(first,end){
      return Array.from(g.index.array.subarray(first*3,end*3),i=>fitted[i].clone().applyMatrix4(view).dot(axis))
    }
    const reach=Math.max(...extent(1892,1956),...extent(2100,2244))
    const amber=Math.min(...extent(10140,10398))
    assert.ok(amber-reach>.03,'reaching arm hides the amber hand')
  }
  if(id==='dame_pitch'){
    assert.equal(Math.round(size*1000),481)
    assert.equal(g.index.count,10370*3)
    const fingers=[]
    for(let first=7560;first<7824;first+=60)fingers.push([first,first+24])
    for(const palm of [7824,8302,8828,9354,9880]){
      fingers.push([palm,palm+72])
      for(const j of [102,152,202,276,326])fingers.push([palm+j,palm+j+20])
    }
    const threads=Array.from({length:6},(_,i)=>[3014+24*i,3038+24*i])
    details(id,g,[[2352,2368],[2620,2636],[2680,2760],[5290,5362],...threads,...fingers])
  }
  if(id==='granny_tatter'){
    assert.equal(size,.475)
    assert.equal(g.index.count,5782*3)
    const pins=Array.from({length:5},(_,i)=>[3070+40*i,3094+40*i])
    const lace=Array.from({length:10},(_,i)=>[5366+32*i,5398+32*i])
    details(id,g,[[3614,3630],[4060,4076],[4242,4258],...pins,...lace])
    for(const points of [raw,fitted]){
      const stitch=g.index.array.subarray(5654*3,5686*3)
      assert.ok(stitch.some(i=>Math.abs(points[i].y)<1e-6))
      const shoes=[...g.index.array.subarray(1204*3,1318*3),...g.index.array.subarray(1592*3,1706*3)]
      assert.ok(shoes.every(i=>points[i].y*size>.013))
    }
  }
})

test('Matron drops the entire packed glass node on shelf and pickup and restores it if the study goes missing',async t=>{
  let installed=true,missing=false,reverse=false
  const pair=packed(matron)
  assert.deepEqual(pair.map(o=>o.name).sort(),[matron,matron+'_shell'])
  globalThis.document={querySelector:key=>({content:installed&&key.includes('lab-toys')?matron:''})}
  t.after(()=>{delete globalThis.document})
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:1,height:1}))
  const file=studyPath(approved[matron]),data=readFileSync(new URL('../'+file,import.meta.url))
  const loader=new GLTFLoader().register(()=>({name:'geometryOnly',loadTexture:async()=>null}))
  let calls=0
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    if(url.includes('/studies/')){
      calls++
      assert.ok(url.endsWith(file))
      if(missing)throw Error('Uninstalled during loading')
      return loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
    }
    const scene=new T.Scene()
    if(url.includes('/loop.glb'))for(const node of reverse?pair.toReversed():pair)scene.add(node.clone())
    return {scene}
  })
  async function check(cast,replaced,fetches){
    calls=0
    const scene=new T.Scene(),pickup=[]
    await addCollectibles(scene,accents,()=>{},null,[],{register(mesh,id){if(id===matron)pickup.push(mesh)}},cast)
    assert.equal(calls,fetches)
    const visible=scene.children.filter(o=>o.name.startsWith(matron))
    assert.deepEqual(visible,pickup)
    assert.equal(visible.length,replaced?1:2)
    const body=visible.find(m=>m.name===matron)
    assert.equal(body.material.transparent,false)
    assert.equal(!!body.material.isMeshStandardMaterial,replaced)
    if(replaced)assert.equal(body.material.vertexColors,cast!=='local')
    else assert.ok(visible.find(o=>o.name.endsWith('_shell')).material.transparent)
  }
  await check(null,true,1)
  reverse=true
  await check('local',true,1)
  await check('original',false,0)
  installed=false
  await check(null,false,0)
  installed=true
  missing=true
  const warning=t.mock.method(console,'warn',()=>{})
  await check(null,false,1)
  assert.equal(warning.mock.callCount(),1)
  await assert.rejects(check('local',false,1),/Uninstalled during loading/)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {cabinetWall} from '../floor/cabinet-wall.js'
import {approved,cabinetCasts,vendors} from '../floor/cabinet-casts.js'
import {cartEye} from '../floor/shot-framing.js'
import {buildFloor} from '../floor/plan.js'
import {tour} from '../floor/tour.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import feature,{figures,grinsBank} from '../floor/grins-feature.js'
import milktooth,{mab} from '../floor/milktooth-feature.js'
import {batchMesh} from './batch-mesh.mjs'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,BufferGeometry,DoubleSide,Float32BufferAttribute,Group,InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,PerspectiveCamera,Raycaster,Vector3}=await import('three')
const {finishCast}=await import('../floor/cast-finish.js')
const {default:grins}=await import('../floor/grins-live.js')
const {opening,pocket}=await import('../floor/grins-carton.js')
const {createAim}=await import('../floor/figure-aim.js')
const {castGeometry}=await import('../floor/drippet.js')
hooks.deregister()

const plan=buildFloor()
const bytes=readFileSync(new URL('../scenery/loop.glb',import.meta.url))
const {scene:loop}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')

function setup(){
  const scene=new Group(),banks=[],cart=basket()
  const shop={register(bank,items,show){
    banks.push(bank)
    for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  grins({scene,shop,track(){}})
  return {scene,banks,cart,get:key=>scene.getObjectByName(key)}
}

const skip=()=>{}
const poses=new Map()
cabinetWall.build({put:skip,box:skip,logo:skip,art:skip,label:skip,ball:skip,
  figure(model,u,y,z,size,yaw){
    if(y<1.8&&u>.53)poses.set(model,{u,y,z,size,yaw})
  }
})

test('six sample fronts keep their poses, upper prints and 1520 mm cap',()=>{
  const {get}=setup(),{x,y,z}=grinsBank
  const bounds=new Box3().setFromObject(get('Split Grins • Box office'))
  assert(bounds.min.x>=x-2.566&&bounds.max.x<=x-.533)
  assert(bounds.min.z>=z-cabinetWall.depth&&bounds.max.z<z-.76)
  assert(bounds.min.y>y&&bounds.max.y<=y+1.694)
  assert.equal(poses.size,6)
  assert.equal(figures.length,6)
  for(const p of figures){
    const original=poses.get(p.model)
    assert.equal(p.u,original.u)
    assert(Math.abs(p.front-original.z-.193)<1e-6)
    assert.equal(original.y,p.bottom+p.base)
  }
  const centre=figures.find(p=>p.key==='mab')
  assert.equal(mab.x,x-centre.u)
  assert(Math.abs(mab.z-z+centre.front)<1e-6)
  assert.equal(milktooth.prints.length,5)
  assert.equal(feature.prints,undefined)
  assert.equal(feature.build,undefined)
  const stop=feature.stop
  for(const s of plan.world.solids)if(s.maxY>y&&s.minY<y+PLAYER.height)
    assert(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
})

test('the new faces are die-cut with a continuous sightline and a real sill',()=>{
  const {get}=setup()
  const dies=get('Split Grins • window dies'),mesh=new Mesh(dies.geometry,dies.material)
  for(const item of figures){
    if(item.key==='mab')continue
    const {width,top}=opening(item)
    function blocked(x,y){
      const from=new Vector3(item.u*1000+x,item.bottom*1000+y,item.front*1000+74)
      return new Raycaster(from,new Vector3(0,0,-1),0,74).intersectObject(mesh).length>0
    }
    for(const s of [-1,1]){
      assert(!blocked((width/2-1)*s,305),item.key)
      assert(blocked((width/2+1)*s,305),item.key)
    }
    assert(!blocked(0,top-1),item.key)
    assert(blocked(0,top+1),item.key)
    assert(blocked(0,72),item.key)
  }
})

// Load the same indexed data as the renderer without decoding four images
// per figure. Keep the issued study as well as the fitted in-store pose.
const mounted=new Map()
for(const {model} of figures){
  const file=approved[model]
  if(!file)continue
  const bytes=readFileSync(new URL('../studies/neon/'+file,import.meta.url))
  const raw=batchMesh(bytes,model,{emissive:!cabinetCasts.zero[model]})
  const geometry=new BufferGeometry().setIndex(raw.indices)
  geometry.setAttribute('position',new Float32BufferAttribute(raw.pos.flat(),3))
  geometry.setAttribute('normal',new Float32BufferAttribute(raw.normals.flat(),3))
  geometry.setAttribute('uv',new Float32BufferAttribute(raw.uv.flat(),2))
  const material=new MeshStandardMaterial(raw.doubleSided?{side:DoubleSide}:{})
  finishCast(model,file,geometry,material)
  mounted.set(model,{raw,geometry,material})
}

test('the original, raw Neon and fitted editions clear the surrounds',t=>{
  function check(p,edition,points){
    const {size,yaw,y}=poses.get(p.model)
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const {width,top,bottom}=opening(p)
    const card=pocket(p)
    let clear=Infinity,front=-Infinity,back=Infinity
    for(const [x,h,z] of points){
      const u=Math.abs(1000*size*(c*x+s*z)),v=1000*(size*(c*z-s*x)-.193)
      const height=1000*(y-p.bottom+size*h)
      const shoulder=width/2-u,overhead=top-height,foot=height-bottom
      assert(u<Math.abs(card.x)-5,p.key+' touches the portrait')
      // Include the 15 mm diagonal corners of the steel rule, measured
      // perpendicular to each blade rather than along a coordinate axis.
      clear=Math.min(clear,shoulder,foot,overhead,(shoulder+Math.min(overhead,foot)-15)/Math.SQRT2)
      front=Math.max(v,front)
      back=Math.min(back,v)
    }
    assert(clear>=5,p.key+' '+edition+' '+clear)
    assert(back>(p.key==='mab'?-392:-470)+10)
    if(p.key==='mab')assert(front<=-68-48)
    if(p.key==='hushlurk')assert(front>-68)
    if(p.model==='apron_ghoul'&&edition==='installed'){
      assert(clear>=11.99)
      assert(front<=-29)
    }
    if(p.model==='frill_gulper'&&edition==='installed'){
      assert(clear>=11)
      assert(front<=-14.5)
    }
    if(p.model==='ribcage_brute'&&edition==='installed'){
      assert(clear>=27.99)
      assert(front<=-37.9)
    }
    if(p.model==='maw_maiden'&&edition==='installed'){
      assert(clear>=7.99)
      assert(front<=-33)
    }
    t.diagnostic(p.name+' '+edition+' • window '+clear.toFixed(1)+' mm clear, front '+front.toFixed(1)+' mm')
  }
  for(const p of figures){
    const toy=loop.children.find(o=>o.userData.model===p.model)
    const original=castGeometry(toy,true)
    for(const g of new Set([original,castGeometry(toy)])){
      const a=g.attributes.position
      check(p,g===original?'original':'recast',Array.from({length:a.count},(_,i)=>[a.getX(i),a.getY(i),a.getZ(i)]))
    }
    const file=cabinetCasts.neon3[p.model]
    if(file){
      const b=readFileSync(new URL('../studies/neon/'+file,import.meta.url))
      const {pos}=batchMesh(b,p.model,{emissive:false})
      check(p,'neon3',pos)
    }
    const study=mounted.get(p.model)
    if(study){
      for(const [query,models] of Object.entries(vendors)){
        if(Object.hasOwn(models,p.model))check(p,query,study.raw.pos)
      }
      const a=study.geometry.attributes.position
      check(p,'installed',Array.from({length:a.count},(_,i)=>[a.getX(i),a.getY(i),a.getZ(i)]))
    }
  }
})

test('a drawer buys a set and the sample above still gets inspection at either height',()=>{
  const {banks}=setup(),{stop}=feature,{x,z,front}=grinsBank
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).id,'grins-mab_milktooth')
  const aim=(u,h,v,eye)=>{
    const dx=x-u-stop.x,dz=z-v-stop.z
    return {...stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(h-eye,Math.hypot(dx,dz))}
  }
  for(const p of figures){
    const player=aim(p.u,p.h,front,PLAYER.eyeHeight)
    const pitch=shelfPitch(banks,player,PLAYER.eyeHeight,cartEye)
    assert.equal(shopTarget(banks,player,PLAYER.eyeHeight).id,p.id)
    assert.equal(shopTarget(banks,{...player,pitch},cartEye).id,p.id)
    assert.equal(shopTarget(banks,{...player,y:0},PLAYER.eyeHeight),undefined)
    const pose=poses.get(p.model)
    for(const eye of [PLAYER.eyeHeight,cartEye])
      assert.equal(shopTarget(banks,aim(pose.u,pose.y+pose.size/2,pose.z,eye),eye),undefined,p.name)
  }
})

test('on every set the portrait and its printed opening stay exactly square',()=>{
  const {get}=setup()
  for(const p of figures){
    const card=get(p.id)
    const {position,uv}=card.geometry.attributes
    assert.equal(position.getX(1)-position.getX(0),position.getY(2)-position.getY(1))
    const w=(uv.getX(1)-uv.getX(0))*2048,h=(uv.getY(2)-uv.getY(1))*224*figures.length
    assert(Math.abs(w-h)<.001,p.key)
    const back=new Matrix4(),front=new Matrix4()
    card.getMatrixAt(0,back)
    card.getMatrixAt(1,front)
    assert.equal(front.elements[14]-back.elements[14],position.getZ(0)-position.getZ(4))
  }
})

test('each box takes one card and one tooth. An undo restores exactly that edition',()=>{
  const {get,cart}=setup(),lights=get('Box office • lit teeth')
  assert.equal(lights.count,18)
  for(const p of figures){
    const cards=get(p.id)
    for(let i=3;i>0;i--){
      assert.equal(cards.count,i)
      assert(cart.take(p.id))
      assert.equal(lights.count,18-cart.size)
    }
    assert(!cart.take(p.id))
    assert.equal(cart.undo().id,p.id)
    assert.equal(cards.count,1)
    assert(cart.take(p.id))
  }
  assert.equal(lights.count,0)
  const receipt=cart.pay()
  assert.equal(receipt.total,432)
  assert.equal(receipt.lines.length,6)
  cart.restock()
  assert.equal(lights.count,18)
  for(const p of figures)assert.equal(get(p.id).count,3)
})


for(const edition of ['packed','installed'])test('the shelf pickup ray reaches each '+edition+' figure above its drawer',()=>{
  const aim=createAim(plan.extras)
  const customer={...tour.find(v=>v.key==='cabinet'),...feature.stop,name:cabinetWall.name}
  for(const p of figures){
    const toy=loop.children.find(o=>o.userData.model===p.model)
    const model=edition==='installed'&&mounted.get(p.model)
    const mesh=new InstancedMesh(model?model.geometry:castGeometry(toy),model?model.material:undefined,1)
    const item=plan.accents.find(a=>a.model===p.model&&a.size<.7)
    const matrix=new Matrix4().makeRotationY(item.ry)
    matrix.scale(new Vector3().setScalar(item.size)).setPosition(item.x,item.y,item.z)
    mesh.setMatrixAt(0,matrix)
    aim.register(mesh,p.model,[item])
  }
  for(const eye of [cartEye,PLAYER.eyeHeight])for(const p of figures){
    const angle=aim.focus(customer,p.model,eye)
    assert(angle,p.name)
    const view={...customer,...angle}
    assert.equal(aim.hit(view,eye).model,p.model)
    assert.equal(shopTarget([grinsBank],view,eye),undefined,p.name)
  }
})

test('both fixed views include the six plates and their full card rails',()=>{
  const {from,to}=feature.view
  for(const drop of [0,from[1]-grinsBank.y-cartEye]){
    const camera=new PerspectiveCamera(75,4/3,.1,500)
    camera.position.set(from[0],from[1]-drop,from[2])
    camera.lookAt(to[0],to[1]-drop,to[2])
    camera.updateMatrixWorld()
    for(const p of figures)for(const edge of [-1,1]){
      for(const [h,z] of [[p.h-.07,1.517],[p.bottom+.108,p.front+.063],
        [p.bottom+(p.upper ? .75 : .67),p.front+.046]]){
        const point=new Vector3(grinsBank.x-p.u+edge*.324,grinsBank.y+h,grinsBank.z-z).project(camera)
        assert(Math.abs(point.x)<.99&&Math.abs(point.y)<.99,p.key)
      }
    }
  }
})

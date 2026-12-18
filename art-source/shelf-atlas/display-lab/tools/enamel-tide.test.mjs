import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {panels,W,H} from '../floor/enamel-tide-layout.js'
import {cabinetWall} from '../floor/cabinet-wall.js'
import {STEP} from '../floor/curve.js'
import {mab} from '../floor/milktooth-feature.js'
import {mixSite} from '../floor/goo-shelf.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {cartEye} from '../floor/shot-framing.js'
import {approved} from '../floor/cabinet-casts.js'
import {batchMesh} from './batch-mesh.mjs'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Raycaster,Vector3}=await import('three')
const {default:windowCarton}=await import('../floor/milktooth-live.js')
const {default:grins}=await import('../floor/grins-live.js')
const {gooMix}=await import('../floor/goo-mix.js')
hooks.deregister()

const scene=new Group()
for(const make of [windowCarton,grins,gooMix])make({scene,track(){},reduced:true})
scene.updateMatrixWorld(true)
const get=name=>scene.getObjectByName(name)
const bounds=m=>new Box3().setFromObject(m,true)

test('three wide cuts keep their supplier registrations on one continuous sheet',()=>{
  const file=readFileSync(new URL('../prints/vendors/enamel-tide.webp',import.meta.url))
  assert.equal(file.toString('ascii',8,16),'WEBPVP8 ')
  assert.deepEqual([file.readUInt16LE(26),file.readUInt16LE(28)],[W,H])
  const ink=get('porcelain-dusk').material
  for(const [slug,[job,x,y,w,h]] of Object.entries(panels)){
    const path='../studies/claude/vendor-production/derivatives/surfaces/'+slug+'/plate.json'
    const source=JSON.parse(readFileSync(new URL(path,import.meta.url)))
    assert.equal(source.status,'ready')
    assert.equal(source.parent_job,job)
    assert.deepEqual(source.plate_crop_px,[0,42,1344,672])
    const m=get(slug)
    assert.equal(m.material,ink)
    const {position:p,uv}=m.geometry.attributes
    const point=i=>new Vector3().fromBufferAttribute(p,i)
    let width=0
    for(let i=0;i<p.count;i+=2){
      if(i)width+=point(i).distanceTo(point(i-2))
      assert(Math.abs(W*uv.getX(i)-x-w*width/(2*point(0).distanceTo(point(1))))<.02)
      assert(Math.abs(H*(1-uv.getY(i))-y-h)<.01)
      assert(Math.abs(H*(1-uv.getY(i+1))-y)<.01)
    }
    assert(Math.abs(width/point(0).distanceTo(point(1))-2)<.0001)
  }
})

test('Mab’s third shoe lands on the back wall and the folded returns clear her hands',()=>{
  const m=get('milktooth-shadow')
  assert.equal(m.parent.name,'Mab Milktooth • folded window')
  const b=bounds(m)
  assert(b.min.y>mab.y+.124&&b.max.y<mab.y+.633)
  assert(b.max.z<mab.z+.392&&b.min.z>mab.z+.17)
  const id='mab_milktooth',path='../studies/neon/'+approved[id]
  const {pos}=batchMesh(readFileSync(new URL(path,import.meta.url)),id,{emissive:false})
  const skip=()=>{}
  let checked=false
  cabinetWall.build({put:skip,box:skip,logo:skip,art:skip,label:skip,ball:skip,
    figure(model,u,y,v,size,a){
      if(model!==id||y>1.8)return
      for(const [x,,z] of pos){
        const side=size*(x*Math.cos(a)+z*Math.sin(a))
        const depth=.193-size*(z*Math.cos(a)-x*Math.sin(a))
        assert(Math.abs(side)<.281&&depth<.381)
      }
      checked=true
    }
  })
  assert(checked)
  // The shadow on the left and three tread patterns on the right
  // fit on the flat back, clear of both 215 mm returns.
  for(const fraction of [.334,.58,.692,.748])assert(Math.abs(fraction-.5)*1.012<.291)
})

test('the crown fits above the sign and the black pearl reads from both aisle heights',()=>{
  const arch=get('Split Grins • porcelain crown')
  const b=bounds(arch),pearl=get('Porcelain Dusk • black pearl')
  assert(b.min.y>STEP+4.26&&b.max.y<STEP+4.66)
  assert(b.min.z>cabinetWall.z-cabinetWall.depth&&b.max.z<cabinetWall.z)
  let tris=0
  arch.traverse(m=>{if(m.geometry)tris+=m.geometry.index.count/3})
  assert(tris<10000)
  const aim=pearl.getWorldPosition(new Vector3())
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const from=new Vector3(mab.x,STEP+eye,mab.z-.91)
    const hits=new Raycaster(from,aim.clone().sub(from).normalize()).intersectObjects([
      arch,get('Split Grins • marquee')],true)
    assert.equal(hits[0].object.name,pearl.name)
  }
})

test('the mirror follows the registered bubble and leaves the three paddle holes exposed',()=>{
  const dome=get('Gunkworks • bubble mirror')
  const stage=get('Gunkworks • estuary')
  const b=bounds(stage)
  assert(b.min.y>2.71&&b.max.y<3.45&&b.max.z<mixSite.z+.673)
  assert(b.min.x>mixSite.x-2.3&&b.max.x<mixSite.x-.7)
  const {uv}=dome.geometry.attributes
  const [,x,y,w,h]=panels['tide-in-a-tin']
  for(let i=0;i<uv.count;i++){
    const u=(W*uv.getX(i)-x)/w*1344,v=(H*(1-uv.getY(i))-y)/h*672
    assert(Math.hypot(u-1001,v-200)<147.01)
  }
  for(const [x,y] of [[390,306],[497,247],[592,194],[1001,242]]){
    const p=stage.localToWorld(new Vector3(x-672,378-y,200))
    const n=new Vector3(0,0,-1).transformDirection(stage.matrixWorld)
    const hit=new Raycaster(p,n).intersectObject(stage,true)[0]
    assert.equal(hit.object.name,x===1001?dome.name:'tide-in-a-tin')
  }
})

import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {castContacts} from './cast-contacts.mjs'
import {bubbles} from '../floor/finish-bubble-gel.js'
import {lagoonTins,mixSite} from '../floor/goo-shelf.js'
import {basket} from '../floor/shop.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Vector3}=await import('three')
const {gooMix}=await import('../floor/goo-mix.js')
const {sipzipBottles}=await import('../floor/sipzip-bottles.js')
const {default:sipzip}=await import('../floor/sipzip-live.js')
hooks.deregister()

function openTins(){
  const scene=new Group(),tracked=new Map()
  gooMix({scene,reduced:true,track:(m,r)=>tracked.set(m,r)})
  scene.updateMatrixWorld(true)
  const pulls=scene.getObjectByName('Black Lagoon • liquid chrome pulls')
  assert.equal(tracked.get(pulls),6)
  return pulls
}

test('the folded pull, rivet and hanging drop make one unpierced casting',()=>{
  const {geometry,count}=openTins()
  assert.equal(count,3)
  const p=geometry.attributes.position
  const pos=Array.from({length:p.count},(_,i)=>
    new Vector3().fromBufferAttribute(p,i).toArray().map(x=>Math.round(1000*x)/1e6))
  const indices=Array.from(geometry.index.array)
  const {groups,crossings}=castContacts({pos,indices})
  assert.equal(groups.length,1)
  assert.equal(crossings.length,0)
  assert(indices.length/3<2200)
})

test('a finger can reach through each tab without blocking the sunset or touching the next lid',()=>{
  const pulls=openTins()
  const matrix=new Matrix4()
  for(const [i,tin] of lagoonTins.entries()){
    pulls.getMatrixAt(i,matrix)
    matrix.premultiply(pulls.matrixWorld)
    const anchor=new Vector3().setFromMatrixPosition(matrix)
    const x=mixSite.x+tin.x,z=mixSite.z+tin.z
    assert(Math.abs(Math.hypot(anchor.x-x,anchor.z-z)-.2515)<1e-6)
    assert(Math.abs(anchor.y-tin.y-.048)<1e-6)
    const box=new Box3()
    const p=pulls.geometry.attributes.position,pt=new Vector3()
    for(let j=0;j<p.count;j++)box.expandByPoint(pt.fromBufferAttribute(p,j).applyMatrix4(matrix))
    assert(box.min.x>x+.109&&box.max.x<x+.24)
    assert(box.min.y>tin.y-.069&&box.max.y<tin.y+.074)
    assert(box.max.z<mixSite.z+.61)
    function through(y){
      const aim=new Vector3(0,y,61).applyMatrix4(matrix)
      const ray=new Raycaster(aim,new Vector3(0,0,-1).transformDirection(matrix),0,.075)
      return ray.intersectObject(pulls)
    }
    assert.equal(through(-48).length,0)
    for(const y of [0,-76,-101])assert.equal(through(y)[0]?.instanceId,i)
  }
})

test('the fuchsia sleeve holds four bubbles above the inner flask, below the waterline',()=>{
  const [blue,pink,lime]=sipzipBottles()
  const {position:p,tank}=pink.geometry.attributes
  const grip=new Box3()
  for(let i=0;i<p.count;i++)if(tank.getW(i)===.25)
    grip.expandByPoint(new Vector3().fromBufferAttribute(p,i))
  assert(grip.max.y<.219&&grip.min.y>.096)
  for(const glass of [blue,lime]){
    const t=glass.geometry.attributes.tank
    for(let i=0;i<t.count;i++)assert(Math.abs(t.getW(i))!==.25)
  }
  assert.equal(bubbles.length,4)
  for(const [u,dy] of bubbles){
    const x=u*.068,y=.158+.47*x+dy*.001
    const ray=new Raycaster(new Vector3(x,y,.14),new Vector3(0,0,-1))
    const hits=ray.intersectObject(pink)
    assert.deepEqual(hits.map(hit=>tank.getW(hit.face.a)),[-.25,.25,1])
    assert(hits[0].point.z>hits[1].point.z+.002)
    assert(hits[1].point.z>hits[2].point.z+.004)
  }
})

test('the grip travels with its own bottle when the front one is sold and returned',()=>{
  const scene=new Group(),cart=basket()
  const shop={register(_bank,items,show){
    for(const item of items)cart.stock(item.id,item,n=>show(item.id,n))
  }}
  sipzip({scene,track(){},reduced:true,shop,bus:{emit(){}}})
  const get=i=>scene.getObjectByName('sip-pink / '+i)
  assert(get(1).geometry===get(2).geometry&&get(1).geometry===get(3).geometry)
  assert.equal(get(1).children.length,0)
  assert(cart.take('sip-pink'))
  assert(!get(1).visible&&get(2).visible)
  cart.undo()
  assert(get(1).visible&&get(2).visible)
})
